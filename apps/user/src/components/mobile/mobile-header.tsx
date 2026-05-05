"use client";

import * as React from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function MobileHeader({
  title,
  showBack,
  onBack,
  right,
  className,
}: {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-14 min-h-[3.5rem] items-center gap-1 border-b border-border bg-header/95 px-2 backdrop-blur-xl",
        "supports-[padding:max(0px)]:pt-[max(0px,env(safe-area-inset-top))]",
        className,
      )}
    >
      <div className="flex min-h-[44px] min-w-0 flex-1 justify-start">
        {showBack ? (
          <button
            type="button"
            aria-label="Back"
            onClick={onBack ?? (() => router.back())}
            className="flex h-11 min-w-[44px] items-center justify-center rounded-xl px-2 text-foreground active:bg-muted-bg"
          >
            <ArrowLeft size={22} />
          </button>
        ) : (
          <span className="min-w-[11px]" aria-hidden />
        )}
      </div>

      <h1 className="min-w-0 max-w-[46%] truncate text-center text-base font-semibold text-foreground sm:max-w-[55%]">
        {title}
      </h1>

      <div className="flex min-h-[44px] min-w-0 flex-1 items-center justify-end gap-1 pr-1">{right}</div>
    </header>
  );
}
