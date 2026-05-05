/** API / stored user role (uppercase) → next-intl key under namespace `Role`. */
export type UserRoleMessageKey = "TENANT" | "LANDLORD" | "ADMIN" | "unknown";

export function userRoleMessageKey(role: string | undefined | null): UserRoleMessageKey {
  const u = (role ?? "").toUpperCase();
  if (u === "TENANT" || u === "LANDLORD" || u === "ADMIN") return u;
  return "unknown";
}
