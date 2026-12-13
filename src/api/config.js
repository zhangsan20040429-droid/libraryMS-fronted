/**
 * ====== 前端本地 Mock 开关 ======
 *
 * true  ：使用 src/api/mock.js 里的假数据（内存增删改查），后端还没写完时也能完整预览所有页面。
 * false ：所有请求走真实后端 http://localhost:8080/api。
 *
 * 后端接口写好后，只需要把下面这一行改成 false，页面代码一行都不用动。
 */
export const USE_MOCK = true
