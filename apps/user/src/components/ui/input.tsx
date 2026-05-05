import * as React from "react";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className, ...rest } = props;
  return (
    <input
      className={cx(
        "w-full rounded-xl border border-border bg-card px-3 py-3 text-base text-foreground shadow-sm md:py-2 md:text-sm",
        "min-h-12 md:min-h-10 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40",
        className,
      )}
      {...rest}
    />
  );
}

