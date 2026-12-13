<template>
  <div class="login-page">
    <el-card class="login-card">
      <template #header>
        <div class="card-header">登录</div>
      </template>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="login-form">
        <el-form-item label="账号：" prop="account">
          <el-input
              v-model="form.account"
              :prefix-icon="User"
              placeholder="请输入账号"
              clearable
              size="large"
          />
        </el-form-item>
        <el-form-item label="密码：" prop="password">
          <el-input
              v-model="form.password"
              :prefix-icon="Lock"
              placeholder="请输入密码"
              clearable
              show-password
              size="large"
          />
        </el-form-item>
        <el-form-item label="验证码（忽略大小写）：" prop="code">
          <div class="code-row">
            <el-input
                v-model="form.code"
                :prefix-icon="EditPen"
                placeholder="请输入验证码"
                clearable
                size="large"/>
            <img class="code-img" :src="captchaSrc" @click="refreshCaptcha" title="看不清？点击刷新" alt="验证码">
          </div>
        </el-form-item>

        <el-form-item>
          <el-button style="width: 100%"
                     type="primary"
                     size="large"
                     :loading="loading"
                     @click="handleLogin">登录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="footer-links">
        <el-link :underline="'never'" @click="router.push('/register')">
          没有账号？去注册
        </el-link>
        <el-divider direction="vertical"/>
        <!-- 账号被封禁时从这里发起申诉 -->
        <el-link :underline="'never'" type="warning" @click="openAppeal">
          账号被封禁？发起申诉
        </el-link>
      </div>
    </el-card>

    <!-- 申诉弹窗 -->
    <el-dialog v-model="appealVisible" title="账号申诉" width="480px" :close-on-click-modal="false"
               @closed="resetAppeal">
      <el-alert
          type="info"
          :closable="false"
          show-icon
          title="申诉提交后由管理员审核，处理结果会通过留言反馈，请如实填写。"
          class="appeal-tip"
      />
      <el-form ref="appealFormRef" :model="appealForm" :rules="appealRules" label-position="top">
        <el-form-item label="申诉账号" prop="account">
          <el-input v-model="appealForm.account" placeholder="请输入被封禁的账号" clearable/>
        </el-form-item>
        <el-form-item label="联系方式（可选）" prop="contact">
          <el-input v-model="appealForm.contact" placeholder="手机号 / 邮箱，便于管理员联系你" clearable/>
        </el-form-item>
        <el-form-item label="申诉内容" prop="content">
          <el-input
              v-model="appealForm.content"
              type="textarea"
              :rows="5"
              maxlength="300"
              show-word-limit
              placeholder="请说明账号被封禁的情况，例如：封禁时间、原因、你的解释等"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="appealVisible = false">取消</el-button>
        <el-button type="primary" :loading="appealSubmitting" @click="submitAppeal">提交申诉</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {EditPen, Lock, User} from "@element-plus/icons-vue";
import {onMounted, reactive, ref} from "vue";
import {useRoute, useRouter} from "vue-router";
import axios from "axios";
import {ElMessage} from "element-plus";
import {useUserStore} from "@/stores/user.js";
import {AppealApi} from "@/api/request.js";
import {USE_MOCK} from "@/api/config.js";

const router = useRouter();
const route = useRoute();
const loading = ref(false)
const form = reactive({
  account: "",
  password: "",
  code: ''
});

const formRef = ref(null)
const captchaSrc = ref("")
const userStore = useUserStore()

const rules = {
  account: [{required: true, message: "账号不能为空", trigger: 'blur'}],
  password: [{required: true, message: "密码不能为空", trigger: 'blur'}],
  code: [{required: true, message: "验证码不能为空", trigger: 'blur'}]
}

/** 本地 Mock 模式下生成一张假的验证码图片（真实验证码仍由后端提供） */
function mockCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="40">
<rect width="110" height="40" fill="#f2f6fc"/>
<text x="55" y="27" fill="#409eff" font-size="22" font-family="monospace" letter-spacing="4" text-anchor="middle">${code}</text>
</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\n/g, ''))
}

function refreshCaptcha() {
  // if (USE_MOCK) {
  //   captchaSrc.value = mockCaptcha()
  //   return
  // }
  // 点击验证码，请求地址中的时间戳就改变，即可向后端请求一次
  captchaSrc.value = `http://localhost:8080/api/auth/captcha?t=${Date.now()}`
}

async function handleLogin() {
  if (!form.account || !form.password || !form.code) {
    ElMessage.error({message: "请输入必填项", showClose: true})
    return
  }
  loading.value = true
  try {
    await userStore.login(form)
    // 登录成功：带着原本要去的地址跳转，没有就去首页
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.replace(redirect)
  } catch (error) {
    console.log(error)
    // 账号被封禁时，直接打开申诉弹窗并带上账号
    if (error?.code === 403 || /封禁/.test(error?.message || error?.msg || '')) {
      openAppeal()
    }
  } finally {
    loading.value = false
  }
}

/* ---------------- 申诉 ---------------- */
const appealVisible = ref(false)
const appealSubmitting = ref(false)
const appealFormRef = ref(null)
const appealForm = reactive({
  account: '',
  contact: '',
  content: ''
})

const appealRules = {
  account: [{required: true, message: '请输入申诉账号', trigger: 'blur'}],
  content: [
    {required: true, message: '请填写申诉内容', trigger: 'blur'},
    {min: 10, message: '申诉内容至少 10 个字，便于管理员核实', trigger: 'blur'}
  ]
}

function openAppeal() {
  appealForm.account = appealForm.account || form.account || ''
  appealVisible.value = true
}

function resetAppeal() {
  appealForm.contact = ''
  appealForm.content = ''
  appealFormRef.value?.clearValidate()
}

async function submitAppeal() {
  if (!appealFormRef.value) return
  try {
    await appealFormRef.value.validate()
  } catch (e) {
    return
  }
  appealSubmitting.value = true
  try {
    const res = await AppealApi.submit({
      account: appealForm.account,
      contact: appealForm.contact,
      content: appealForm.content
    })
    if (res.code !== 200) {
      ElMessage.error({message: res.message || '提交失败', showClose: true})
      return
    }
    ElMessage.success({message: res.message || '申诉已提交', showClose: true})
    appealVisible.value = false
  } catch (err) {
    // 错误提示已由拦截器统一处理
  } finally {
    appealSubmitting.value = false
  }
}

onMounted(() => {
  axios.defaults.withCredentials = true
  refreshCaptcha()
})
</script>

<style scoped>
.login-page {
  width: 100%;
  height: 95vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
}

.login-card {
  width: 520px;
  padding: 20px 10px;
  border-radius: 12px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.card-header {
  font-size: 20px;
  font-weight: 600;
  text-align: center;
}

.login-form {
  margin-bottom: 20px;
}

.footer-links {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.code-row {
  display: flex;
  flex: 1;
  gap: 12px;
  align-items: center;
}

.code-img {
  height: 40px;
  border-radius: 6px;
  cursor: pointer;
  object-fit: fill;
}

.appeal-tip {
  margin-bottom: 16px;
}
</style>
