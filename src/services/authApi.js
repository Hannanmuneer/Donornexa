import api from "./api";
export const loginRequest = data => api.post("/auth/login",data).then(r=>r.data);
export const registerRequest = data => api.post("/auth/register",data).then(r=>r.data);
export const currentUserRequest = () => api.get("/auth/me").then(r=>r.data);
