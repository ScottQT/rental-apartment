import { Role } from "../auth/roles";

export type RequestUser = {
  sub: string;
  role: Role;
};

type HeaderValue = string | string[] | undefined;

function firstHeader(v: HeaderValue) {
  if (Array.isArray(v)) return v[0];
  return v;
}

export function getUserFromHeaders(headers: Record<string, HeaderValue>): RequestUser | null {
  const userId = firstHeader(headers["x-user-id"]);
  const roleHeader = (firstHeader(headers["x-user-role"]) ?? "").toUpperCase();

  if (!userId) return null;
  if (!Object.values(Role).includes(roleHeader as Role)) return null;

  return { sub: userId, role: roleHeader as Role };
}

