<template>
  <div class="profile-page">
    <el-card shadow="never" class="card">
      <template #header>
        <span class="card-title">基本信息</span>
      </template>

      <div class="profile-body">
        <!-- 头像预览 -->
        <div class="avatar-box">
          <el-avatar :size="96" :src="form.avatar">
            <el-icon :size="36">
              <UserFilled/>
            </el-icon>
          </el-avatar>
          <span class="avatar-tip">头像预览</span>
        </div>

        <el-form ref="formRef" :model="form" :rules="rules" label-width="90px" class="profile-form">
          <el-form-item label="账号">
            <el-input :model-value="form.account" disabled/>
          </el-form-item>
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="form.nickname" placeholder="请输入昵称" maxlength="20" show-word-limit clearable/>
          </el-form-item>
          <el-form-item label="头像链接" prop="avatar">
            <el-input v-model="form.avatar" placeholder="请输入头像图片地址，左侧实时预览" clearable/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="saving" @click="handleSave">保存修改</el-button>
            <el-button @click="resetForm">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-card shadow="never" class="card">
      <template #header>
        <span class="card-title">账号安全</span>
      </template>
      <div class="security-row">
        <div class="security-text">
          <div class="security-label">登录密码</div>
          <div class="security-desc">定期修改密码可以提高账号安全性</div>
        </div>
        <el-button :icon="Lock" @click="openPasswordDialog">修改密码</el-button>
      </div>
    </el-card>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="pwdVisible" title="修改密码" width="460px" :close-on-click-modal="false"
               @closed="resetPwdForm">
      <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="90px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="pwdForm.oldPassword" show-password placeholder="请输入原密码" clearable/>
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="pwdForm.newPassword" show-password placeholder="请输入新密码（至少6位）" clearable/>
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="pwdForm.confirmPassword" show-password placeholder="请再次输入新密码" clearable/>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pwdVisible = false">取消</el-button>
        <el-button type="primary" :loading="pwdSaving" @click="submitPassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {Lock, UserFilled} from '@element-plus/icons-vue'
import {useUserStore} from '@/stores/user.js'
import {UserApi} from '@/api/request.js'

const userStore = useUserStore()

const formRef = ref(null)
const saving = ref(false)
const form = reactive({
  account: '',
  nickname: '',
  avatar: ''
})
const origin = reactive({nickname: '', avatar: ''})

const rules = {
  nickname: [
    {required: true, message: '昵称不能为空', trigger: 'blur'},
    {min: 1, max: 20, message: '昵称长度为 1-20 个字符', trigger: 'blur'}
  ]
}

function fillForm(info) {
  form.account = info?.account || ''
  form.nickname = info?.nickname || ''
  form.avatar = info?.avatar || ''
  origin.nickname = form.nickname
  origin.avatar = form.avatar
}

function resetForm() {
  form.nickname = origin.nickname
  form.avatar = origin.avatar
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  saving.value = true
  try {
    // 修改昵称、头像：成功后 store 里的用户信息会同步更新，顶部昵称/头像立即变化
    await userStore.updateProfile({
      nickname: form.nickname,
      avatar: form.avatar
    })
    origin.nickname = form.nickname
    origin.avatar = form.avatar
  } catch (err) {
    // 错误提示已由拦截器统一处理
  } finally {
    saving.value = false
  }
}

/* ---------------- 修改密码 ---------------- */
const pwdVisible = ref(false)
const pwdSaving = ref(false)
const pwdFormRef = ref(null)
const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirm = (rule, value, callback) => {
  if (!value) return callback(new Error('请再次输入新密码'))
  if (value !== pwdForm.newPassword) return callback(new Error('两次输入的新密码不一致'))
  callback()
}

const pwdRules = {
  oldPassword: [{required: true, message: '请输入原密码', trigger: 'blur'}],
  newPassword: [
    {required: true, message: '请输入新密码', trigger: 'blur'},
    {min: 6, message: '密码长度不能小于6位', trigger: 'blur'},
    {pattern: /^\S*$/, message: '密码不能包含空格', trigger: 'blur'}
  ],
  confirmPassword: [{required: true, validator: validateConfirm, trigger: 'blur'}]
}

function openPasswordDialog() {
  pwdVisible.value = true
}

function resetPwdForm() {
  pwdForm.oldPassword = ''
  pwdForm.newPassword = ''
  pwdForm.confirmPassword = ''
  pwdFormRef.value?.clearValidate()
}

async function submitPassword() {
  if (!pwdFormRef.value) return
  try {
    await pwdFormRef.value.validate()
  } catch (e) {
    return
  }
  pwdSaving.value = true
  try {
    // 原密码由后端校验：错误时后端返回非 200，拦截器会提示
    await userStore.updatePassword({
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword
    })
    pwdVisible.value = false
  } catch (err) {
    // ignore
  } finally {
    pwdSaving.value = false
  }
}

onMounted(async () => {
  fillForm(userStore.userInfo)
  // 页面刷新后同步一次最新资料
  try {
    const res = await UserApi.profile()
    if (res.data) {
      userStore.setUserInfo({...userStore.userInfo, ...res.data})
      fillForm(userStore.userInfo)
    }
  } catch (e) {
    // ignore
  }
})
</script>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 760px;
}

.card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.profile-body {
  display: flex;
  gap: 32px;
  padding: 8px 4px;
}

.avatar-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding-top: 8px;
}

.avatar-tip {
  font-size: 12px;
  color: #909399;
}

.profile-form {
  flex: 1;
  min-width: 0;
}

.security-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.security-label {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
}

.security-desc {
  font-size: 12px;
  color: #909399;
}
</style>
