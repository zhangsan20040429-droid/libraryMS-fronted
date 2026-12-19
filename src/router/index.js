import {createRouter, createWebHistory} from 'vue-router'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import BasicLayout from '@/layout/BasicLayout.vue'
import {useUserStore} from '@/stores/user.js'

const routes = [
    {
        path: '/login',
        name: 'login',
        component: Login,
        meta: {public: true, title: '登录'}
    },
    {
        path: '/register',
        name: 'register',
        component: Register,
        meta: {public: true, title: '注册'}
    },
    {
        // 登录后的主框架：顶部导航 + 左侧菜单 + 右侧内容区
        path: '/',
        component: BasicLayout,
        redirect: '/books',
        children: [
            {
                path: 'books',
                name: 'books',
                component: () => import('@/views/user/BookList.vue'),
                meta: {title: '借阅图书'}
            },
            {
                path: 'book/:id',
                name: 'bookDetail',
                component: () => import('@/views/user/BookDetail.vue'),
                meta: {title: '图书详情'}
            },
            {
                path: 'my-borrows',
                name: 'myBorrows',
                component: () => import('@/views/user/MyBorrows.vue'),
                meta: {title: '管理我的借阅'}
            },{
                path: 'my-collection',
                name: 'myCollection',
                component: () => import('@/views/user/MyCollection.vue'),
                meta: {title: '我的收藏'}
            },
            {
                path: 'profile',
                name: 'profile',
                component: () => import('@/views/user/Profile.vue'),
                meta: {title: '我的信息'}
            },
            // -------- 管理员 --------
            {
                path: 'admin/books',
                name: 'adminBooks',
                component: () => import('@/views/admin/BookManage.vue'),
                meta: {title: '图书管理', role: 'ADMIN'}
            },
            {
                path: 'admin/users',
                name: 'adminUsers',
                component: () => import('@/views/admin/UserManage.vue'),
                meta: {title: '用户管理', role: 'ADMIN'}
            },
            {
                path: 'admin/tickets',
                name: 'adminTickets',
                component: () => import('@/views/admin/TicketManage.vue'),
                meta: {title: '申诉 / 举报处理', role: 'ADMIN'}
            }
        ]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes
})

/** 全局前置守卫：未登录跳登录页；非管理员访问管理员页面时退回借阅图书 */
router.beforeEach(to => {
    const userStore = useUserStore()

    document.title = to.meta.title ? `${to.meta.title} - 图书管理系统` : '图书管理系统'

    if (to.meta.public) {
        // 已登录还去登录/注册页，直接回首页
        if (userStore.isLogin && (to.path === '/login' || to.path === '/register')) {
            return {path: '/'}
        }
        return true
    }

    if (!userStore.isLogin) {
        return {path: '/login', query: {redirect: to.fullPath}}
    }

    if (to.meta.role && userStore.role !== to.meta.role) {
        return {path: '/books'}
    }

    return true
})

export default router
