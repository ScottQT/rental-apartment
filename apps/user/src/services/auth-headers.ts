export function buildUserHeaders() {
  if (typeof window === "undefined") return {};
  return {
    "x-user-id": window.localStorage.getItem("xUserId") ?? "",
    "x-user-role": window.localStorage.getItem("xUserRole") ?? "",
  };
}

