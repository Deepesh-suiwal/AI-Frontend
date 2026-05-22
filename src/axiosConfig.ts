import axios, { AxiosError } from "axios";
import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";

const instance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL as string,
  withCredentials: true,
});

// 🔒 Refresh coordination
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(true);
  });
  failedQueue = [];
};

// ============================
// RESPONSE INTERCEPTOR
// ============================

instance.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // ❌ Agar unauthorized nahi hai → normally reject
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // 🔁 Infinite loop guard
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // 🚫 Agar refresh token endpoint khud fail ho
    if (originalRequest.url?.includes("/admin/auth/refresh-token")) {
      return Promise.reject(error);
    }

    // ⏳ Agar refresh already chal raha hai
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(() => instance(originalRequest));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // 🔄 Refresh token call
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/admin/auth/refresh-token`,
        {},
        { withCredentials: true },
      );

      processQueue(null);
      return instance(originalRequest); // 🔁 retry original request
    } catch (refreshError) {
      processQueue(refreshError as AxiosError);
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default instance;
