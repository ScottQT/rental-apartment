import React from "react";
import { RequireAdmin } from "@/components/auth/require-admin";
import { AdminChrome } from "@/layouts/admin-chrome";

export default function AdminRouteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAdmin>
      <AdminChrome>{children}</AdminChrome>
    </RequireAdmin>
  );
}
