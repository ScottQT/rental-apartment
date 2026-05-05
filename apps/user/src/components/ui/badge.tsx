import * as React from "react";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  const toneClass =
    tone === "success"
      ? "bg-green-50 text-green-700 ring-green-200"
      : tone === "warning"
        ? "bg-yellow-50 text-yellow-800 ring-yellow-200"
        : tone === "danger"
          ? "bg-red-50 text-red-700 ring-red-200"
          : tone === "info"
            ? "bg-blue-50 text-blue-700 ring-blue-200"
            : "bg-slate-50 text-slate-700 ring-slate-200";

  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        toneClass,
        className,
      )}
    >
      {children}
    </span>
  );
}

