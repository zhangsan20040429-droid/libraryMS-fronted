/**
 * 本地 Mock 数据（仅用于后端未联调时预览页面）
 * 数据都放在内存里，刷新页面就回到初始状态。
 * 关闭方式：把 src/api/config.js 里的 USE_MOCK 改成 false。
 */

const DELAY = 200

const ok = (data, message = '操作成功') =>
    new Promise(resolve => setTimeout(() => resolve({ code: 200, message, data }), DELAY))

const fail = (message = '操作失败') =>
    new Promise(resolve => setTimeout(() => resolve({ code: 500, message, data: null }), DELAY))

const escapeXml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const COVER_COLORS = ['#5b8ff9', '#61c0bf', '#f6bd16', '#7262fd', '#78d3f8', '#9661bc', '#f6903d', '#5d7092']

/** 用 svg 生成一张不需要联网的“书封” */
const makeCover = (text, color) => {
    const label = escapeXml(String(text).slice(0, 6))
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320">
<rect width="240" height="320" fill="${color}"/>
<rect x="16" y="16" width="208" height="288" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>
<text x="120" y="150" fill="#ffffff" font-size="26" font-family="Microsoft YaHei,sans-serif" text-anchor="middle">${label}</text>
<text x="120" y="196" fill="rgba(255,255,255,.85)" font-size="13" font-family="Microsoft YaHei,sans-serif" text-anchor="middle">LIBRARY</text>
</svg>`
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/\n/g, ''))
}

// [书名, 作者, 出版社, 类别, 可借数量]
const BOOK_SEED = [
    ['活着', '余华', '作家出版社', '文学', 5],
    ['围城', '钱锺书', '人民文学出版社', '文学', 3],
    ['平凡的世界', '路遥', '北京十月文艺出版社', '文学', 4],
    ['百年孤独', '加西亚·马尔克斯', '南海出版公司', '文学', 2],
    ['挪威的森林', '村上春树', '上海译文出版社', '文学', 2],
    ['追风筝的人', '卡勒德·胡赛尼', '上海人民出版社', '文学', 3],
    ['白夜行', '东野圭吾', '南海出版公司', '文学', 4],
    ['解忧杂货店', '东野圭吾', '南海出版公司', '文学', 5],
    ['小王子', '圣埃克苏佩里', '人民文学出版社', '文学', 6],
    ['局外人', '阿尔贝·加缪', '译林出版社', '文学', 2],
    ['无声告白', '伍绮诗', '江苏凤凰文艺出版社', '文学', 1],
    ['三体', '刘慈欣', '重庆出版社', '科幻', 6],
    ['三体Ⅱ·黑暗森林', '刘慈欣', '重庆出版社', '科幻', 4],
    ['三体Ⅲ·死神永生', '刘慈欣', '重庆出版社', '科幻', 3],
    ['银河帝国：基地', '艾萨克·阿西莫夫', '江苏凤凰文艺出版社', '科幻', 2],
    ['沙丘', '弗兰克·赫伯特', '江苏凤凰文艺出版社', '科幻', 2],
    ['深入理解计算机系统', '兰德尔·布莱恩特', '机械工业出版社', '计算机', 3],
    ['JavaScript高级程序设计', '马特·弗里斯比', '人民邮电出版社', '计算机', 4],
    ['算法导论', '托马斯·科尔曼', '机械工业出版社', '计算机', 2],
    ['代码整洁之道', '罗伯特·马丁', '人民邮电出版社', '计算机', 3],
    ['重构：改善既有代码的设计', '马丁·福勒', '人民邮电出版社', '计算机', 2],
    ['计算机网络：自顶向下方法', '詹姆斯·库罗斯', '机械工业出版社', '计算机', 3],
    ['操作系统概念', '亚伯拉罕·西尔伯查茨', '机械工业出版社', '计算机', 2],
    ['数据库系统概论', '王珊', '高等教育出版社', '计算机', 5],
    ['数据结构与算法分析', '马克·艾伦·韦斯', '机械工业出版社', '计算机', 3],
    ['编译原理', '阿尔弗雷德·阿霍', '机械工业出版社', '计算机', 1],
    ['软件工程：实践者的研究方法', '罗杰·普雷斯曼', '机械工业出版社', '计算机', 2],
    ['人工智能：一种现代的方法', '斯图尔特·罗素', '人民邮电出版社', '计算机', 2],
    ['深度学习', '伊恩·古德费洛', '人民邮电出版社', '计算机', 1],
    ['统计学习方法', '李航', '清华大学出版社', '计算机', 3],
    ['设计模式', '埃里希·伽玛', '机械工业出版社', '计算机', 2],
    ['Vue.js设计与实现', '霍春阳', '人民邮电出版社', '计算机', 4],
    ['图解HTTP', '上野宣', '人民邮电出版社', '计算机', 3],
    ['万历十五年', '黄仁宇', '中华书局', '历史', 3],
    ['明朝那些事儿', '当年明月', '浙江人民出版社', '历史', 4],
    ['人类简史', '尤瓦尔·赫拉利', '中信出版社', '历史', 3],
    ['枪炮、病菌与钢铁', '贾雷德·戴蒙德', '中信出版社', '历史', 2],
    ['中国历代政治得失', '钱穆', '生活·读书·新知三联书店', '历史', 2],
    ['时间简史', '史蒂芬·霍金', '湖南科学技术出版社', '科普', 3],
    ['未来简史', '尤瓦尔·赫拉利', '中信出版社', '科普', 2],
    ['万物简史', '比尔·布莱森', '接力出版社', '科普', 2],
    ['国富论', '亚当·斯密', '商务印书馆', '经管', 2],
    ['资本论', '卡尔·马克思', '人民出版社', '经管', 1],
    ['原则', '瑞·达利欧', '中信出版社', '经管', 3],
    ['乌合之众', '古斯塔夫·勒庞', '中央编译出版社', '心理', 3],
    ['亲密关系', '罗兰·米勒', '人民邮电出版社', '心理', 2],
    ['自控力', '凯利·麦格尼格尔', '文化发展出版社', '心理', 3],
    ['非暴力沟通', '马歇尔·卢森堡', '华夏出版社', '心理', 2],
    ['高等数学（上册）', '同济大学数学系', '高等教育出版社', '教材', 8],
    ['线性代数', '同济大学数学系', '高等教育出版社', '教材', 7],
    ['概率论与数理统计', '盛骤', '高等教育出版社', '教材', 6],
    ['大学英语综合教程', '李荫华', '上海外语教育出版社', '教材', 6]
]

const DESC_MAP = {
    文学: '以克制的笔触写出了普通人的生存处境与精神世界，人物鲜明、叙事流畅，被读者称为值得反复阅读的当代经典。',
    科幻: '在宏大的宇宙尺度上展开想象，同时把技术设定与人性抉择紧密咬合，是近年最受欢迎的类型作品之一。',
    计算机: '系统梳理了该方向的核心概念与实践方法，配有大量示例与练习，既可以作为高校教材，也适合工程人员查漏补缺。',
    历史: '以扎实的史料为基础，用通俗的叙述方式还原历史现场，读来既有信息量又不失趣味，适合作为入门读物。',
    科普: '把复杂的科学问题讲得清楚又好读，作者善于用日常类比解释抽象概念，适合对世界保持好奇心的读者。',
    经管: '从基础理论出发，结合大量案例讨论现实中的经济与管理问题，逻辑清晰，适合作为系统性学习的起点。',
    心理: '结合心理学研究成果与真实案例，帮助读者理解自己与他人的行为模式，实用性强，读起来并不枯燥。',
    教材: '高等学校通用教材，章节编排循序渐进，例题与习题配套完整，适合课程学习与考试复习使用。'
}

const buildDesc = (name, category) =>
    `《${name}》是${category}类图书中口碑较好的作品。${DESC_MAP[category] || ''} 馆藏版本为最新修订版，装帧完好、印刷清晰，欢迎借阅。`

// ================== 图书 ==================
let bookIdSeq = BOOK_SEED.length + 1
const books = BOOK_SEED.map(([name, author, publisher, category, stock], i) => ({
    id: i + 1,
    name,
    author,
    publisher,
    category,
    stock,
    cover: makeCover(name, COVER_COLORS[i % COVER_COLORS.length]),
    description: buildDesc(name, category)
}))

// ================== 当前登录用户 ==================
const profile = {
    id: 1,
    account: 'demo',
    nickname: '小明',
    avatar: '',
    role: 'USER',
    status: '正常',
    createTime: '2026-09-01 10:00:00'
}

const adminProfile = {
    id: 2,
    account: 'admin',
    nickname: '超级管理员',
    avatar: '',
    role: 'ADMIN',
    status: '正常',
    createTime: '2026-08-20 09:00:00'
}

// ================== 借阅记录 ==================
// [bookId, 借阅时间, 应还时间, 是否已还, 归还时间]
const BORROW_SEED = [
    [1, '2026-12-08 09:12:00', '2027-01-08', false, null],
    [12, '2026-12-05 15:30:00', '2027-01-05', false, null],
    [17, '2026-11-28 10:05:00', '2026-12-28', false, null],
    [24, '2026-11-20 14:22:00', '2026-12-20', false, null],
    [45, '2026-11-15 16:40:00', '2026-12-15', false, null],
    [3, '2026-10-12 09:30:00', '2026-11-12', true, '2026-11-08 10:12:00'],
    [19, '2026-09-25 11:20:00', '2026-10-25', true, '2026-10-20 09:40:00'],
    [36, '2026-09-10 14:00:00', '2026-10-10', true, '2026-10-05 15:10:00'],
    [7, '2026-08-18 10:15:00', '2026-09-18', true, '2026-09-15 10:05:00'],
    [49, '2026-08-02 09:00:00', '2026-09-02', true, '2026-08-30 14:20:00']
]

let borrowIdSeq = BORROW_SEED.length + 1
const borrows = BORROW_SEED.map(([bookId, borrowTime, dueTime, returned, returnTime], i) => ({
    id: i + 1,
    userId: 1,
    bookId,
    borrowTime,
    dueTime,
    returned,
    returnTime
}))

// ================== 评论 ==================
let commentIdSeq = 1
const buildComment = (bookId, userId, nickname, createTime, content) => ({
    id: commentIdSeq++,
    bookId,
    userId,
    nickname,
    avatar: '',
    createTime,
    content
})

const comments = [
    buildComment(1, 1, '小明', '2026-12-10 21:32:00', '第一次读的时候只觉得苦，第二次读才明白“活着”本身就是力量。'),
    buildComment(1, 5, '书虫阿伟', '2026-12-09 19:08:00', '文字很朴素，但每一段都能压得人喘不过气，值得一读。'),
    buildComment(1, 7, '林间有风', '2026-12-02 10:15:00', '图书馆这版排版不错，纸张也舒服。'),
    buildComment(12, 1, '小明', '2026-12-07 23:11:00', '黑暗森林那一章看得头皮发麻，宇宙社会学设定太狠了。'),
    buildComment(12, 3, '陈小北', '2026-12-06 12:40:00', '科幻迷必读，建议按顺序看三部曲。'),
    buildComment(17, 9, '代码不打烊', '2026-12-04 09:05:00', '第五章讲存储器层次的部分很清楚，配合实验课效果更好。'),
    buildComment(24, 2, '管理员', '2026-11-30 15:20:00', '教材类图书借期和普通图书一致，请注意归还时间。'),
    buildComment(45, 6, '夜航星', '2026-11-22 20:00:00', '案例很多，读起来比想象中轻松。'),
    buildComment(3, 4, '王小满', '2026-10-08 18:30:00', '少平那段真的哭死，平凡的人也可以有自己的世界。')
]

// ================== 用户（管理员用户管理） ==================
const users = [
    { id: 1, account: 'demo', nickname: '小明', avatar: '', role: 'USER', status: '正常', createTime: '2026-09-01 10:00:00' },
    { id: 2, account: 'admin', nickname: '超级管理员', avatar: '', role: 'ADMIN', status: '正常', createTime: '2026-08-20 09:00:00' },
    { id: 3, account: 'chenxb', nickname: '陈小北', avatar: '', role: 'USER', status: '正常', createTime: '2026-09-05 14:20:00' },
    { id: 4, account: 'wangxm', nickname: '王小满', avatar: '', role: 'USER', status: '正常', createTime: '2026-09-11 09:40:00' },
    { id: 5, account: 'bookworm', nickname: '书虫阿伟', avatar: '', role: 'USER', status: '正常', createTime: '2026-09-18 16:05:00' },
    { id: 6, account: 'nightstar', nickname: '夜航星', avatar: '', role: 'USER', status: '封禁', createTime: '2026-09-22 11:30:00' },
    { id: 7, account: 'windwood', nickname: '林间有风', avatar: '', role: 'USER', status: '正常', createTime: '2026-10-02 08:55:00' },
    { id: 8, account: 'zhangsan', nickname: '张三', avatar: '', role: 'USER', status: '封禁', createTime: '2026-10-09 13:10:00' },
    { id: 9, account: 'coder24', nickname: '代码不打烊', avatar: '', role: 'USER', status: '正常', createTime: '2026-10-15 19:25:00' },
    { id: 10, account: 'lisi', nickname: '李四', avatar: '', role: 'USER', status: '正常', createTime: '2026-11-01 10:45:00' },
    { id: 11, account: 'zhaoliu', nickname: '赵六', avatar: '', role: 'USER', status: '正常', createTime: '2026-11-12 15:35:00' },
    { id: 12, account: 'sunqi', nickname: '孙七', avatar: '', role: 'USER', status: '正常', createTime: '2026-11-28 09:15:00' }
]

// ================== 申诉 / 举报 ==================
let ticketIdSeq = 1
const tickets = [
    {
        id: ticketIdSeq++, type: 'APPEAL', account: 'zhangsan', nickname: '张三',
        targetName: '账号：zhangsan', content: '我的账号因为异地登录被判定异常而封禁，实际是我本人在学校机房登录，希望核实后解封。',
        createTime: '2026-12-12 09:20:00', status: '待处理', result: '', remark: ''
    },
    {
        id: ticketIdSeq++, type: 'APPEAL', account: 'nightstar', nickname: '夜航星',
        targetName: '账号：nightstar', content: '上个月因为忘记还书逾期被自动封禁，书已经归还并缴纳了滞纳金，申请恢复借阅权限。',
        createTime: '2026-12-11 17:05:00', status: '待处理', result: '', remark: ''
    },
    {
        id: ticketIdSeq++, type: 'APPEAL', account: 'lisi', nickname: '李四',
        targetName: '账号：lisi', content: '账号无法登录，提示已被封禁，但我没有违规操作，请帮忙查看。',
        createTime: '2026-12-09 10:40:00', status: '已通过', result: '已通过', remark: '核实为系统误判，已解封。'
    },
    {
        id: ticketIdSeq++, type: 'REPORT', account: 'chenxb', nickname: '陈小北',
        targetName: '图书：三体', content: '该书的简介和封面信息与馆藏实物不一致，建议更新书目信息。',
        createTime: '2026-12-13 14:12:00', status: '待处理', result: '', remark: ''
    },
    {
        id: ticketIdSeq++, type: 'REPORT', account: 'wangxm', nickname: '王小满',
        targetName: '评论：书虫阿伟 的评论', content: '这条评论包含与图书无关的广告链接，希望删除。',
        createTime: '2026-12-12 20:30:00', status: '待处理', result: '', remark: ''
    },
    {
        id: ticketIdSeq++, type: 'REPORT', account: 'coder24', nickname: '代码不打烊',
        targetName: '评论：夜航星 的评论', content: '评论内容存在人身攻击，影响阅读体验。',
        createTime: '2026-12-10 11:18:00', status: '已驳回', result: '已驳回', remark: '内容未构成违规，已保留。'
    }
]

// ================== 工具 ==================
const paginate = (list, page = 1, size = 20) => {
    const p = Number(page) || 1
    const s = Number(size) || 20
    const start = (p - 1) * s
    return {
        records: list.slice(start, start + s),
        total: list.length,
        page: p,
        size: s
    }
}

const now = () => {
    const d = new Date()
    const pad = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const withBook = borrow => {
    const book = books.find(b => b.id === borrow.bookId) || {}
    return {
        ...borrow,
        bookName: book.name || '（图书已下架）',
        author: book.author || '',
        publisher: book.publisher || '',
        category: book.category || '',
        cover: book.cover || ''
    }
}

// ================== 认证 / 个人信息 ==================
export function login({ account, password }) {
    if (!account) return fail('请输入账号')
    if (!password) return fail('请输入密码')
    const isAdmin = String(account).toLowerCase() === 'admin'
    const user = isAdmin
        ? { ...adminProfile }
        : { ...profile, account: String(account), nickname: String(account) === 'demo' ? profile.nickname : String(account) }
    // 后端返回 { token, user }，token 后面会被存到 localStorage
    return ok({ token: 'mock-token-' + Date.now(), user }, '登录成功')
}

export function register() {
    return ok(null, '注册成功')
}

export function getProfile() {
    return ok({ ...profile })
}

export function updateProfile(data) {
    Object.assign(profile, data)
    const target = users.find(u => u.id === profile.id)
    if (target) Object.assign(target, data)
    return ok({ ...profile }, '修改成功')
}

export function updatePassword({ oldPassword }) {
    if (!oldPassword) return fail('原密码不能为空')
    return ok(null, '密码修改成功')
}

// ================== 图书 ==================
export function bookPage({ page = 1, size = 20, keyword = '', field = 'all' } = {}) {
    const kw = String(keyword || '').trim().toLowerCase()
    let list = books
    if (kw) {
        list = books.filter(b => {
            if (field === 'name') return b.name.toLowerCase().includes(kw)
            if (field === 'author') return b.author.toLowerCase().includes(kw)
            if (field === 'category') return b.category.toLowerCase().includes(kw)
            return (
                b.name.toLowerCase().includes(kw) ||
                b.author.toLowerCase().includes(kw) ||
                b.category.toLowerCase().includes(kw)
            )
        })
    }
    return ok(paginate(list, page, size))
}

export function bookDetail({ id }) {
    const book = books.find(b => b.id === Number(id))
    if (!book) return fail('图书不存在')
    return ok({ ...book })
}

export function bookSave(data) {
    if (!data.name) return fail('图书名称不能为空')
    if (data.id) {
        const book = books.find(b => b.id === Number(data.id))
        if (!book) return fail('图书不存在')
        Object.assign(book, {
            name: data.name,
            cover: data.cover || book.cover,
            publisher: data.publisher || '',
            author: data.author || '',
            category: data.category || '',
            description: data.description || '',
            stock: Number(data.stock) || 0
        })
        return ok({ ...book }, '修改成功')
    }
    const book = {
        id: bookIdSeq++,
        name: data.name,
        cover: data.cover || makeCover(data.name, COVER_COLORS[bookIdSeq % COVER_COLORS.length]),
        publisher: data.publisher || '',
        author: data.author || '',
        category: data.category || '其他',
        description: data.description || '',
        stock: Number(data.stock) || 0
    }
    books.unshift(book)
    return ok({ ...book }, '新增成功')
}

export function bookDelete({ id }) {
    const index = books.findIndex(b => b.id === Number(id))
    if (index === -1) return fail('图书不存在')
    books.splice(index, 1)
    return ok(null, '删除成功')
}

// ================== 借阅 ==================
export function borrowBook({ bookId }) {
    const book = books.find(b => b.id === Number(bookId))
    if (!book) return fail('图书不存在')
    if (book.stock <= 0) return fail('该书暂无可借库存')
    const exist = borrows.find(b => b.bookId === book.id && !b.returned)
    if (exist) return fail('您已借阅该书，请归还后再借')

    book.stock -= 1
    const borrow = {
        id: borrowIdSeq++,
        userId: 1,
        bookId: book.id,
        borrowTime: now(),
        dueTime: '2027-01-13',
        returned: false,
        returnTime: null
    }
    borrows.unshift(borrow)
    return ok(withBook(borrow), '借阅成功')
}

export function myBorrowPage({ page = 1, size = 20, status = 'unreturned' } = {}) {
    let list = borrows.filter(b => b.userId === 1)
    if (status === 'unreturned') list = list.filter(b => !b.returned)
    // 未归还的排前面，再按借阅时间倒序
    list = [...list].sort((a, b) => {
        if (a.returned !== b.returned) return a.returned ? 1 : -1
        return String(b.borrowTime).localeCompare(String(a.borrowTime))
    })
    const paged = paginate(list.map(withBook), page, size)
    return ok(paged)
}

export function returnBook({ id }) {
    const borrow = borrows.find(b => b.id === Number(id))
    if (!borrow) return fail('借阅记录不存在')
    if (borrow.returned) return fail('该书已归还')
    borrow.returned = true
    borrow.returnTime = now()
    const book = books.find(b => b.id === borrow.bookId)
    if (book) book.stock += 1
    return ok(withBook(borrow), '还书成功')
}

// ================== 评论 ==================
export function commentPage({ bookId }) {
    const list = comments
        .filter(c => c.bookId === Number(bookId))
        .sort((a, b) => String(b.createTime).localeCompare(String(a.createTime)))
    return ok({ records: list, total: list.length })
}

export function commentCreate({ bookId, content }) {
    if (!content || !String(content).trim()) return fail('评论内容不能为空')
    const comment = {
        id: commentIdSeq++,
        bookId: Number(bookId),
        userId: profile.id,
        nickname: profile.nickname,
        avatar: profile.avatar,
        createTime: now(),
        content: String(content).trim()
    }
    comments.unshift(comment)
    return ok(comment, '评论成功')
}

export function commentDelete({ id }) {
    const index = comments.findIndex(c => c.id === Number(id))
    if (index === -1) return fail('评论不存在')
    comments.splice(index, 1)
    return ok(null, '删除成功')
}

// ================== 举报 / 申诉 ==================
export function reportSubmit({ targetType, targetId, content }) {
    if (!content || !String(content).trim()) return fail('请填写举报描述')
    tickets.unshift({
        id: ticketIdSeq++,
        type: 'REPORT',
        account: profile.account,
        nickname: profile.nickname,
        targetType,
        targetName: targetType === 'BOOK' ? `图书：${(books.find(b => b.id === Number(targetId)) || {}).name || targetId}` : `评论：${targetId}`,
        content: String(content).trim(),
        createTime: now(),
        status: '待处理',
        result: '',
        remark: ''
    })
    return ok(null, '举报已提交，我们会尽快核实')
}

export function appealSubmit({ account, content, contact }) {
    if (!account) return fail('请填写申诉账号')
    if (!content || !String(content).trim()) return fail('请填写申诉内容')
    tickets.unshift({
        id: ticketIdSeq++,
        type: 'APPEAL',
        account,
        nickname: account,
        targetName: `账号：${account}`,
        content: String(content).trim() + (contact ? `（联系方式：${contact}）` : ''),
        createTime: now(),
        status: '待处理',
        result: '',
        remark: ''
    })
    return ok(null, '申诉已提交，请等待管理员处理')
}

// ================== 管理员：用户管理 ==================
export function userPage({ page = 1, size = 20, keyword = '' } = {}) {
    const kw = String(keyword || '').trim().toLowerCase()
    const list = kw
        ? users.filter(u => u.account.toLowerCase().includes(kw) || u.nickname.toLowerCase().includes(kw))
        : users
    return ok(paginate(list, page, size))
}

export function userSetStatus({ id, status }) {
    const user = users.find(u => u.id === Number(id))
    if (!user) return fail('用户不存在')
    if (user.role === 'ADMIN') return fail('不能封禁管理员账号')
    user.status = status
    if (user.id === profile.id) profile.status = status
    return ok({ ...user }, status === '封禁' ? '已封禁该用户' : '已解封该用户')
}

// ================== 管理员：申诉 / 举报处理 ==================
export function ticketPage({ type = 'APPEAL', page = 1, size = 20, status = '' } = {}) {
    let list = tickets.filter(t => t.type === type)
    if (status) list = list.filter(t => t.status === status)
    return ok(paginate(list, page, size))
}

export function ticketHandle({ id, result, remark = '' }) {
    const ticket = tickets.find(t => t.id === Number(id))
    if (!ticket) return fail('记录不存在')
    if (ticket.status !== '待处理') return fail('该记录已处理')
    ticket.status = result
    ticket.result = result
    ticket.remark = remark
    return ok({ ...ticket }, '处理完成')
}
