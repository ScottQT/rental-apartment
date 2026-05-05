import React from "react";
import { AuthGuard } from "@/providers/auth-guard";
import { WorkspaceHeaderProvider } from "@/layouts/workspace-header-context";
import { WorkspaceShell } from "@/layouts/workspace-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <WorkspaceHeaderProvider>
        <WorkspaceShell>{children}</WorkspaceShell>
      </WorkspaceHeaderProvider>
    </AuthGuard>
  );
}

