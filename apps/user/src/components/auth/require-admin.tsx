"use client";

import React from "react";
import { useRouter } from "@/i18n/navigation";
import { getAccessToken, getCurrentUser } from "@/modules/auth/storage";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Redirects non-admin users to dashboard; unauthenticated users to login.
 * Renders children only for ADMIN.
 */
export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const token = getAccessToken();
    const user = getCurrentUser();
    if (!token || !user) {
      const next = encodeURIComponent("/admin");
      router.replace(`/login?next=${next}`);
      return;
    }
    if (user.role !== "ADMIN") {
      router.replace("/dashboard");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-background px-4 py-6">
        <Skeleton className="mx-auto h-10 max-w-md rounded-xl" />
        <div className="mx-auto mt-4 max-w-[960px] space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
