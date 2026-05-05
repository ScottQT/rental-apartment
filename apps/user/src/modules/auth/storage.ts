export const AUTH_CHANGE_EVENT = "apartment-auth-change";

export type StoredUser = {
  id: string;
  role: "ADMIN" | "LANDLORD" | "TENANT";
};

function notifyAuthChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function getAccessToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("accessToken");
}

export function getRefreshToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("refreshToken");
}

export function setTokens(tokens: { accessToken: string; refreshToken?: string }) {
  window.localStorage.setItem("accessToken", tokens.accessToken);
  if (tokens.refreshToken) window.localStorage.setItem("refreshToken", tokens.refreshToken);
}

export function clearTokens() {
  window.localStorage.removeItem("accessToken");
  window.localStorage.removeItem("refreshToken");
}

export function setCurrentUser(user: StoredUser) {
  window.localStorage.setItem("currentUser", JSON.stringify(user));
  window.localStorage.setItem("xUserId", user.id);
  window.localStorage.setItem("xUserRole", user.role);
  notifyAuthChange();
}

export function getCurrentUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("currentUser");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function clearCurrentUser() {
  window.localStorage.removeItem("currentUser");
  window.localStorage.removeItem("xUserId");
  window.localStorage.removeItem("xUserRole");
  notifyAuthChange();
}

