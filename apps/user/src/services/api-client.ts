import axios from "axios";
import { clearCurrentUser, clearTokens, getAccessToken, getRefreshToken, setTokens } from "@/modules/auth/storage";
import { buildUserHeaders } from "@/services/auth-headers";

/** Trình duyệt: để rỗng thì dùng cùng origin + rewrite trong next.config (proxy tới Nest). */
function defaultApiBaseURL() {
  const fromEnv = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (fromEnv != null && fromEnv !== "") return fromEnv;
  if (typeof window !== "undefined") return "";
  return "http://127.0.0.1:3001";
}

export const apiClient = axios.create({
  baseURL: defaultApiBaseURL(),
  timeout: 20_000,
});

apiClient.interceptors.request.use((config) => {
  if (typeof window === "undefined") return config;

  const token = getAccessToken();
  config.headers = config.headers ?? {};
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const userHeaders = buildUserHeaders();
  Object.assign(config.headers, userHeaders);
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error?.config as { _retry?: boolean } | undefined;
    const status = error?.response?.status as number | undefined;

    if (status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearTokens();
        clearCurrentUser();
        return Promise.reject(new Error("Unauthorized"));
      }

      refreshPromise =
        refreshPromise ??
        (async () => {
          try {
            const res = await apiClient.post<{ data: { accessToken: string; refreshToken: string } }>(
              "/api/v1/auth/refresh",
              { refreshToken },
            );
            setTokens(res.data.data);
            return res.data.data.accessToken;
          } catch {
            clearTokens();
            clearCurrentUser();
            return null;
          } finally {
            refreshPromise = null;
          }
        })();

      const newAccess = await refreshPromise;
      if (!newAccess) return Promise.reject(new Error("Unauthorized"));

      return apiClient.request(originalRequest as never);
    }

    const message =
      error?.response?.data?.error?.message ??
      error?.response?.data?.message ??
      error?.message ??
      "Request failed";
    return Promise.reject(new Error(message));
  },
);

