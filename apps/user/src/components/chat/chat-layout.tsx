"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function ChatLayout({
  className,
  list,
  chat,
}: {
  className?: string;
  list: React.ReactNode;
  chat: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-h-0 w-full flex-row items-stretch overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        "h-[calc(100dvh-10.5rem)] max-h-[720px] min-h-[420px] sm:h-[calc(100dvh-9.5rem)] lg:h-[calc(100dvh-8rem)]",
        className,
      )}
    >
      {list}
      {chat}
    </div>
  );
}
