import service from '@/api/interceptor.js'
import {USE_MOCK} from '@/api/config.js'
import * as mock from '@/api/mock.js'

/**
 * 所有接口统一收口到这里。
 * USE_MOCK 为 true 时走本地假数据，为 false 时走真实后端。
 * 真实接口路径如果和后端不一致，改这里对应的 url 就行，页面不用动。
 *
 * 约定：接口返回体为 { code: 200, message: 'xx', data: ... }
 *      interceptor 已经做了一层处理，这里直接拿到上面这个对象。
 */

// ---------------- 用户 / 认证 ----------------
export const UserApi = {
    // 登录：成功后后端返回 { token, user }
    login: data => service.post('/auth/login', data),
    register: data => (USE_MOCK ? mock.register(data) : service.post('/auth/register', data)),
    logout: () => (USE_MOCK ? Promise.resolve({code: 200}) : service.post('/auth/logout')),
    // 获取当前登录用户信息
    profile: (id) => service.get(`/user/${id}`),
    // 修改昵称、头像
    updateProfile: (data) => service.patch(`/user/profile`, data),
    // 修改密码（后端校验原密码）
    updatePassword: (id, data) => service.patch(`/user/${id}/password`, data)
}

// ---------------- 图书 ----------------
export const BookApi = {
    // 分页 + 搜索：{ page, size, keyword, category: all|name|author|category }
    page: params => service.get('/books/page', {params}),
    category: () => service.get('/books/category'),
    detail: id => service.get(`/books/${id}`)
}

// ---------------- 借阅 ----------------
export const BorrowApi = {
    // 借书
    borrow: (bookId, userId) => service.put('/borrows', {bookId, userId}),
    // 我的借阅：{ page, size, status: unreturned|all }
    mine: (params) => service.post('/borrows/mine', params),
    // 还书
    returnBook: id => service.patch(`/borrows/${id}/return`),
    getStatus: (bookId, userId) => service.get('/borrows/status', {
        params: {
            userId: userId, bookId: bookId
        }
    })
}

// ---------------- 评论 ----------------
export const CommentApi = {
    page: bookId => service.get('/comments', {params: {bookId: bookId}}),
    create: data => service.post('/comments', data),
    remove: (id) => service.delete(`/comments/${id}`)
}

// ---------------- 举报 / 申诉 ----------------
export const ReportApi = {
    // targetType: BOOK | COMMENT
    submit: data => service.put('/user/reports', data)
}


export const AppealApi = {
    // 登录页的封禁申诉（不需要登录）
    submit: data => service.put('/user/appeals', data)
}


// ---------------- 收藏 ----------------
export const CollectionApi = {
    // 收藏
    collect: data => service.put('/collections', data),
// 取消收藏
    cancel: data => service.delete('/collections', data),
// 获取当前用户的收藏列表
    getCollections: params => service.get('collections',{params}),
// 是否已收藏
    isCollected: data => service.get('/collections/status', {params: {
        bookId:data.bookId,userId:data.userId
        }})


    // delete: id => service.delete(`/user/collections/${id}`)
}

// ---------------- 管理员 ----------------
export const AdminUserApi = {
    page: params => service.get('/admin/users/page', {params}),
    // status: 正常 | 封禁
    setStatus: data => service.patch('/admin/users/status', data)
}

export const AdminReportApi = {
    // type: APPEAL | REPORT 获取举报列表
    page: params => service.get('/admin/reports/page', {params}),
    // result: 已通过 | 已驳回
    handle: data => service.patch('/admin/reports', data)
}

export const AdminAppealApi = {
    // 获取申诉列表
    page: (params) => service.get('/admin/appeals/page', {params}),
    // 处理申诉
    handle: data => service.patch('/admin/appeals', data)
}

export const AdminBookApi = {
    // 新增 / 修改（管理员）：带 id 表示修改
    addBook: data => service.put('/admin/books', data),
    updateBook: data => service.patch('/admin/books', data),
    remove: id => service.delete(`/admin/books/${id}`)
}
