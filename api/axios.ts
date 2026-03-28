import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

function shouldSkipRefresh(url?: string) {
  if (!url) return false;

  return [
    "/auth/refresh",
    "/auth/login",
    "/auth/logout",
    "/auth/register",
    "/auth/password/forgot",
    "/auth/password/reset",
    "/auth/verify/email",
  ].some((path) => url.includes(path));
}

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true, // CRITICAL: sends HTTP-only cookies on every request
  headers: { "Content-Type": "application/json" },
});

// Response interceptor — on 401, attempt silent token refresh then retry
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequest;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest.url)
    ) {
      originalRequest._retry = true;
      try {
        await apiClient.get("/auth/refresh");
        return apiClient(originalRequest);
      } catch {
        // fall through to redirect below
      }
    }

    if (error.response?.status === 401 && typeof window !== "undefined") {
      window.location.replace("/login");
    }

    return Promise.reject(error);
  }
);

export default apiClient;
