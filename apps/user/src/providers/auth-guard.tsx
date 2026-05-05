"use client";

import React from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { getAccessToken, getCurrentUser } from "@/modules/auth/storage";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const token = getAccessToken();
    const user = getCurrentUser();

    if (!token || !user) {
      const next = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?next=${next}`);
      return;
    }
    setReady(true);
  }, [router, pathname]);

  if (!ready) return null;
  return <>{children}</>;
}
