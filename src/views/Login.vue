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
      <div class="register-link">
        <el-link :underline="'never'" @click="router.push('/register')">
          没有账号？去注册
        </el-link>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import {EditPen, Lock, User} from "@element-plus/icons-vue";
import {onMounted, reactive, ref} from "vue";
import {useRouter} from "vue-router";
import axios from "axios";
import {ElMessage} from "element-plus";
import {useUserStore} from "@/stores/user.js";

const router = useRouter();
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
function refreshCaptcha() {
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
    // router.push('/')
  } catch (error) {
    console.log(error)
  } finally {
    loading.value = false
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

.register-link {
  text-align: center;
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

</style>
