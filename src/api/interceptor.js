import request from "axios";
import {ElMessage} from "element-plus";

export const service = request.create({
    baseURL: "http://localhost:8080/api",
    withCredentials: true,
    timeout: 10000
})

service.interceptors.request.use(
    config => {
        // const token = localStorage.getItem("token")
        // if (token) {
        //     config.headers.Authorization = token
        // }
        return config
    },
    err => Promise.reject(err)
)

service.interceptors.response.use(
    res => {
        const code = res.data.code;
        const data = res.data;

        console.log(data)
        if (code !== 200) {
            if (code === 401) {
                ElMessage.error({message: data.message || "无权限访问", showClose: true})
            } else if (code === 404) {
                ElMessage.error({message: data.message || "请求的资源不存在", showClose: true})
            } else if (code === 405) {
                ElMessage.error({message: data.message || "请求方法不允许", showClose: true})
            } else {
                ElMessage.error({message: data.message || "服务器错误", showClose: true})
            }
            return Promise.reject(data)
        }
        return data
    },
    error => {
        const code = error.response.data?.status

        console.log(error)
        if (code === 401){
            ElMessage.error({message:"无权限访问", showClose: true})
        }else if(code === 404){
            ElMessage.error({message: "请求的资源不存在", showClose: true})
        }else if(code === 405){
            ElMessage.error({message: "请求方法不允许", showClose: true})
        }else {
            ElMessage.error({message: "服务器异常", showClose: true})
        }

        return Promise.reject(error)
    }
)

export default service