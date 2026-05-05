import * as React from "react";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cx(
        "rounded-2xl border border-border bg-card backdrop-blur-md shadow-md",
        "transition-all duration-200 hover:shadow-lg hover:ring-1 hover:ring-primary/10",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  right,
}: {
  title: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {right}
    </div>
  );
}

export function CardContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cx("px-4 py-4 md:px-5 md:py-5", className)}>{children}</div>;
}

