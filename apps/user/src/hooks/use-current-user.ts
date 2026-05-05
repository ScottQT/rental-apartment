"use client";

import { useMemo, useSyncExternalStore } from "react";
import { AUTH_CHANGE_EVENT, getCurrentUser, type StoredUser } from "@/modules/auth/storage";

export type WorkspaceRole = "tenant" | "landlord";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

/** Same reference until id/role change — required: getCurrentUser() parses JSON → new object every call. */
let snapshotCache: StoredUser | null = null;

function getSnapshot(): StoredUser | null {
  const next = getCurrentUser();
  if (next === null) {
    snapshotCache = null;
    return null;
  }
  if (snapshotCache && snapshotCache.id === next.id && snapshotCache.role === next.role) {
    return snapshotCache;
  }
  snapshotCache = next;
  return snapshotCache;
}

function getServerSnapshot(): StoredUser | null {
  return null;
}

export function useCurrentUser() {
  const user = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isAdmin = user?.role === "ADMIN";
  const role = useMemo<WorkspaceRole | null>(() => {
    if (!user || isAdmin) return null;
    if (user.role === "TENANT") return "tenant";
    if (user.role === "LANDLORD") return "landlord";
    return null;
  }, [user, isAdmin]);

  return { user, role, isAdmin };
}
