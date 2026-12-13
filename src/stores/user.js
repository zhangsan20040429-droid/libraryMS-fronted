import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {UserApi} from "@/api/request.js";
import {ElMessage} from "element-plus";

export const useUserStore = defineStore('counter', () => {

  async function login(data){
    let res;
    try {
      res = await UserApi.login({
        account:data.account,
        password:data.password,
        code:data.code
      });
      ElMessage.success({message: res.data?.message || "登录成功", showClose: true})
    }catch (err){
      res = err
    }

  }

  return { login }
})
