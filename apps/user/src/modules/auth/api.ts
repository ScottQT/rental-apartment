import { apiClient } from "@/services/api-client";

export type AuthRole = "LANDLORD" | "TENANT";

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type RegisterPayload = {
  email?: string;
  phone?: string;
  password: string;
  role: AuthRole;
};

export async function login(payload: LoginPayload) {
  const res = await apiClient.post<{
    data: { accessToken: string; refreshToken?: string; user: { id: string; role: "ADMIN" | "LANDLORD" | "TENANT" } };
  }>("/api/v1/auth/login", payload);
  return res.data.data;
}

export async function register(payload: RegisterPayload) {
  const res = await apiClient.post<{ data: { id: string; email?: string | null; phone?: string | null; role: string } }>(
    "/api/v1/auth/register",
    payload,
  );
  return res.data.data;
}

export async function logout(refreshToken: string) {
  await apiClient.post("/api/v1/auth/logout", { refreshToken });
}

