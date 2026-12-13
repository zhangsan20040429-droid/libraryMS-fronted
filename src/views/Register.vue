<template>
  <div class="register-page">
    <el-card class="register-card">
      <template #header>
        <div class="card-header">注册</div>
        <el-divider/>
        <div style="text-align: center">
          <el-avatar :size="48" :src="form.avatar">
            <Avatar/>
          </el-avatar>
        </div>

      </template>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="register-form">
        <el-form-item label="账号：" prop="account">
          <el-input v-model="form.account"
                    :prefix-icon="User"
                    size="large"
                    placeholder="请输入账号"
                    clearable/>
        </el-form-item>
        <el-form-item label="密码：" prop="password">
          <el-input v-model="form.password"
                    :prefix-icon="Lock"
                    size="large"
                    placeholder="请输入密码（至少6位）"
                    clearable
                    show-password/>
        </el-form-item>
        <el-form-item label="昵称：" prop="nickname">
          <el-input v-model="form.nickname"
                    :prefix-icon="Edit"
                    size="large"
                    placeholder="（可选）请输入昵称"
                    clearable/>
        </el-form-item>
        <el-form-item label="头像链接：" prop="avatar">
          <el-input v-model="form.avatar"
                    :prefix-icon="Avatar"
                    size="large"
                    placeholder="（可选）头像URL，上方可预览"
                    clearable/>
        </el-form-item>

        <el-form-item>
          <el-button style="width: 100%" type="primary" size="large" @click="handleRegister">注册</el-button>
        </el-form-item>
      </el-form>
      <div class="login-link">
        <el-link :underline="'never'" @click="router.push('/')">已有账号？去登录</el-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import {useRouter} from "vue-router";
import {reactive, ref} from "vue";
import {Avatar, Edit, Lock, User} from "@element-plus/icons-vue";
import {ElMessage} from "element-plus";
import {UserApi} from "@/api/request.js";

const router = useRouter();
const form = reactive({
  account: '',
  password: '',
  nickname: '',
  avatar: ''
})

const loading = ref(false)

const rules = {
  account: [{required: true, message: '账号不能为空', trigger: "blur"}],
  password: [{required: true, message: '密码不能为空', trigger: "blur"},
    {min: 6, message: "密码长度不能小于6"},
    {pattern:/^\S*$/,message: "密码不能包含空格",trigger: "blur"}],
}

const handleRegister = async () => {
  if (!form.account || !form.password) {
    ElMessage.error({message: "请输入必选项！", showClose: true})
    return
  }

  try {
    loading.value = true
    const res = await UserApi.register({
      account: form.account,
      password: form.password,
      nickname: form.nickname,
      avatar: form.avatar
    })
    ElMessage.success({message: res.message || "注册成功", showClose: true})
    form.account = ""
    form.password = ""
    form.nickname = ""
    form.avatar = ""

  } catch (err) {
    console.log(err)
  } finally {
    loading.value = false
  }
}

</script>

<style scoped>
.register-page {
  width: 100%;
  height: 95vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
}

.register-card {
  width: 520px;
  padding: 20px 10px;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.card-header {
  font-size: 20px;
  font-weight: 600;
  text-align: center;
}

.register-form {
  margin-bottom: 20px;
}

.login-link {
  text-align: center;
}
</style>
