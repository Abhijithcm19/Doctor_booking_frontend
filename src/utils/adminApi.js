import axios from "axios";
import { BASE_URL } from "../config";

const ADMIN_TOKEN_KEY = "adminToken";

export const getAdminToken = () => localStorage.getItem(ADMIN_TOKEN_KEY);
export const saveAdminToken = (token) =>
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
export const clearAdminToken = () => localStorage.removeItem(ADMIN_TOKEN_KEY);

// Axios client for the admin pages: sends the admin token with every request
const adminApi = axios.create({ baseURL: `${BASE_URL}/admin` });

adminApi.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${getAdminToken()}`;
  return config;
});

// Token missing or expired: go back to the admin login
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAdminToken();
      window.location.assign("/admin/login");
    }
    return Promise.reject(error);
  }
);

export default adminApi;
