import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

export function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
  },
) {
  const { className, variant = "primary", size = "md", ...rest } = props;

  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:opacity-60 disabled:pointer-events-none active:scale-[0.98]";
  const sizes =
    size === "sm"
      ? "min-h-12 h-12 px-4 text-sm md:h-9 md:min-h-0"
      : "min-h-12 h-12 px-4 text-base md:h-10 md:text-sm";
  const variants =
    variant === "primary"
      ? "btn-gradient-primary text-primary-foreground shadow-lg hover:shadow-xl"
      : variant === "secondary"
        ? "border border-border bg-muted-bg text-foreground hover:bg-card hover:shadow-md"
        : variant === "danger"
          ? "bg-red-600 text-white hover:bg-red-700 shadow-md"
          : "bg-transparent text-foreground hover:bg-muted-bg";

  return <button className={cn(base, sizes, variants, className)} {...rest} />;
}
