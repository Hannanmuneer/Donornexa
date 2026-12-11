import axios from "axios";
import { API_BASE_URL } from "../utils/constants";

const api = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem("donornexa_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  response => response,
  error => {
    if (error?.response?.status === 401 && localStorage.getItem("donornexa_token")) {
      // Keep the current page's error visible; AuthContext handles session refresh/logout.
    }
    return Promise.reject(error);
  }
);
export default api;
