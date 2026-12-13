import service from "@/api/interceptor.js";

export const UserApi = {
    login: (data) => service.post("/auth/login", data)
}