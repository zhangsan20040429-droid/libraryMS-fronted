import {computed, ref} from 'vue'
import {defineStore} from 'pinia'
import {UserApi} from '@/api/request.js'
import {ElMessage} from 'element-plus'

const TOKEN_KEY = 'token'
const USER_KEY = 'userInfo'

const readUser = () => {
    try {
        const str = localStorage.getItem(USER_KEY)
        console.log('原始字符串：', str)
        const raw = JSON.parse(str || 'null')
        console.log('parse 后的对象：', raw, 'raw.userId =', raw.userId)
        return raw
    } catch (e) {
        console.error('解析失败', e)
        return null
    }
}


export const useUserStore = defineStore('user', () => {

    /* ---------------- state ---------------- */
    // token 先暂存在 localStorage（刷新页面不会丢），退出登录时清除
    const token = ref(localStorage.getItem(TOKEN_KEY) || '')
    // 当前登录用户信息（昵称、头像、角色等）
    const userInfo = ref(readUser())

    /* ---------------- getters ---------------- */
    const isLogin = computed(() => !!token.value)
    const userId = computed(() => userInfo.value?.userId)
    const nickname = computed(() => userInfo.value?.nickname || userInfo.value?.account || '未命名用户')
    const avatar = computed(() => userInfo.value?.avatar || '')
    const role = computed(() => String(userInfo.value?.role || 'USER').toUpperCase())
    const isAdmin = computed(() => role.value === 'ADMIN')

    /* ---------------- actions ---------------- */
    function setToken(value) {
        token.value = value || ''
        if (value) {
            localStorage.setItem(TOKEN_KEY, value)
        } else {
            localStorage.removeItem(TOKEN_KEY)
        }
    }

    function setUserInfo(info) {
        userInfo.value = info || null
        if (info) {
            localStorage.setItem(USER_KEY, JSON.stringify(info))
        } else {
            localStorage.removeItem(USER_KEY)
        }
    }

    /**
     * 登录
     * 后端返回结构：{ code: 200, message, data: { token: 'xxx', user: {...} } }
     * 如果后端字段名不一样（比如 accessToken / userInfo），改下面两行取值即可
     */
    async function login(form) {
        try {
            const res = await UserApi.login({
                account: form.account,
                password: form.password,
                code: form.code
            })

            const payload = res.data || {}
            console.log(payload)
            const newToken = payload.token || payload.accessToken || res.token
            // if (!newToken) {
            //     throw new Error('登录成功但响应中没有 token，请检查后端返回格式')
            // }

            // 1. 先把 token 存到 localStorage
            setToken(newToken)

            // 2. 再保存用户信息（没有就再查一次当前用户）
            const user = payload.user || payload.userInfo || payload
            if (user && (user.id || user.nickname || user.account)) {
                setUserInfo(user)
            } else {
                await fetchProfile()
            }

            ElMessage.success({message: res.message || '登录成功', showClose: true})
            return res
        }catch (err){
            return Promise.reject(err)
        }

    }

    /** 拉取当前登录用户信息（页面刷新后可以再同步一次） */
    async function fetchProfile() {
        const res = await UserApi.profile(userId.value)

        setUserInfo(res.data || {})
        return userInfo.value
    }

    /** 修改昵称 / 头像 */
    async function updateProfile(data) {
        try {
            console.log(data)
            const res = await UserApi.updateProfile(data)

            setUserInfo({...(userInfo.value || {}), ...(res.data || data)})
            ElMessage.success({message: res.message || '修改成功', showClose: true})
            return res
        }catch (err){
            console.log(err)
            return Promise.reject(err)
        }
    }

    /** 修改密码（原密码由后端校验） */
    async function updatePassword(id,data) {
        const res = await UserApi.updatePassword(id,data)
        ElMessage.success({message: res.message || '密码修改成功', showClose: true})
        return res
    }

    /** 退出登录：清掉 localStorage 里的 token 和用户信息 */
    function logout() {
        setToken('')
        setUserInfo(null)
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
    }

    return {
        token,
        userInfo,
        isLogin,
        userId,
        nickname,
        avatar,
        role,
        isAdmin,
        setToken,
        setUserInfo,
        login,
        fetchProfile,
        updateProfile,
        updatePassword,
        logout
    }
})
