"use client";

import { useMutation } from "@tanstack/react-query";
import { login, logout, register, type LoginPayload, type RegisterPayload } from "./api";
import { clearCurrentUser, clearTokens, getRefreshToken, setCurrentUser, setTokens } from "./storage";

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (data) => {
      setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
      setCurrentUser({ id: data.user.id, role: data.user.role });
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const rt = getRefreshToken();
      if (rt) await logout(rt);
    },
    onSettled: () => {
      clearTokens();
      clearCurrentUser();
    },
  });
}

