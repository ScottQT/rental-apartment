"use client";

import React, { useLayoutEffect } from "react";
import { useWorkspaceHeaderSetter } from "@/layouts/workspace-header-context";

export function WorkspaceLayout({
  title,
  children,
  right,
  showBack,
  onBack,
}: {
  title: string;
  children: React.ReactNode;
  right?: React.ReactNode;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const setHeader = useWorkspaceHeaderSetter();

  useLayoutEffect(() => {
    setHeader({ title, right, showBack, onBack });
    return () => setHeader(null);
  }, [title, right, showBack, onBack, setHeader]);

  return <>{children}</>;
}
