import service from '@/api/interceptor.js'
import { USE_MOCK } from '@/api/config.js'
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
    login: data => (USE_MOCK ? mock.login(data) : service.post('/auth/login', data)),
    register: data => (USE_MOCK ? mock.register(data) : service.post('/auth/register', data)),
    logout: () => (USE_MOCK ? Promise.resolve({ code: 200 }) : service.post('/auth/logout')),
    // 获取当前登录用户信息
    profile: () => (USE_MOCK ? mock.getProfile() : service.get('/user/profile')),
    // 修改昵称、头像
    updateProfile: data => (USE_MOCK ? mock.updateProfile(data) : service.put('/user/profile', data)),
    // 修改密码（后端校验原密码）
    updatePassword: data => (USE_MOCK ? mock.updatePassword(data) : service.put('/user/password', data))
}

// ---------------- 图书 ----------------
export const BookApi = {
    // 分页 + 搜索：{ page, size, keyword, field: all|name|author|category }
    page: params => (USE_MOCK ? mock.bookPage(params) : service.get('/books/page', { params })),
    detail: id => (USE_MOCK ? mock.bookDetail({ id }) : service.get(`/books/${id}`)),
    // 新增 / 修改（管理员）：带 id 表示修改
    save: data => (USE_MOCK ? mock.bookSave(data) : data.id ? service.put(`/books/${data.id}`, data) : service.post('/books', data)),
    remove: id => (USE_MOCK ? mock.bookDelete({ id }) : service.delete(`/books/${id}`))
}

// ---------------- 借阅 ----------------
export const BorrowApi = {
    // 借书
    borrow: bookId => (USE_MOCK ? mock.borrowBook({ bookId }) : service.post('/borrows', { bookId })),
    // 我的借阅：{ page, size, status: unreturned|all }
    mine: params => (USE_MOCK ? mock.myBorrowPage(params) : service.get('/borrows/mine', { params })),
    // 还书
    returnBook: id => (USE_MOCK ? mock.returnBook({ id }) : service.put(`/borrows/${id}/return`))
}

// ---------------- 评论 ----------------
export const CommentApi = {
    page: bookId => (USE_MOCK ? mock.commentPage({ bookId }) : service.get('/comments', { params: { bookId } })),
    create: data => (USE_MOCK ? mock.commentCreate(data) : service.post('/comments', data)),
    remove: id => (USE_MOCK ? mock.commentDelete({ id }) : service.delete(`/comments/${id}`))
}

// ---------------- 举报 / 申诉 ----------------
export const ReportApi = {
    // targetType: BOOK | COMMENT
    submit: data => (USE_MOCK ? mock.reportSubmit(data) : service.post('/reports', data))
}

export const AppealApi = {
    // 登录页的封禁申诉（不需要登录）
    submit: data => (USE_MOCK ? mock.appealSubmit(data) : service.post('/appeals', data))
}

// ---------------- 管理员 ----------------
export const AdminUserApi = {
    page: params => (USE_MOCK ? mock.userPage(params) : service.get('/admin/users/page', { params })),
    // status: 正常 | 封禁
    setStatus: data => (USE_MOCK ? mock.userSetStatus(data) : service.put(`/admin/users/${data.id}/status`, data))
}

export const AdminTicketApi = {
    // type: APPEAL | REPORT
    page: params => (USE_MOCK ? mock.ticketPage(params) : service.get('/admin/tickets/page', { params })),
    // result: 已通过 | 已驳回
    handle: data => (USE_MOCK ? mock.ticketHandle(data) : service.put(`/admin/tickets/${data.id}`, data))
}
