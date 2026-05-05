"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function ModeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const t = useTranslations("DashboardShell");

  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="h-9 w-[7.5rem] rounded-xl border border-border bg-muted-bg/80 animate-pulse" aria-hidden />
    );
  }

  const options = [
    { id: "light" as const, icon: Sun, label: t("themeLight") },
    { id: "dark" as const, icon: Moon, label: t("themeDark") },
    { id: "system" as const, icon: Monitor, label: t("themeSystem") },
  ];

  return (
    <div
      className="inline-flex rounded-xl border border-border bg-card/90 p-1 shadow-sm backdrop-blur-sm"
      role="group"
      aria-label={t("theme")}
    >
      {options.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={theme === id}
          onClick={() => setTheme(id)}
          className={cn(
            "rounded-lg p-2 transition-all",
            theme === id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted hover:bg-muted-bg hover:text-foreground",
          )}
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  );
}
