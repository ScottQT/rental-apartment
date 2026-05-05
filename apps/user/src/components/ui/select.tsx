import * as React from "react";
import { cn } from "@/lib/utils";

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const { className, ...rest } = props;
  return (
    <select
      className={cn(
        "w-full min-h-12 rounded-xl border border-border bg-card px-3 py-3 text-base text-foreground shadow-sm md:min-h-10 md:py-2 md:text-sm",
        "focus:outline-none focus:ring-2 focus:ring-primary/40",
        className,
      )}
      {...rest}
    />
  );
}
