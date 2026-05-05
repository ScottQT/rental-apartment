"use client";

import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations("LocaleSwitcher");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <label className={cn("flex items-center gap-2 text-xs text-muted", className)}>
      <span className="sr-only">{t("label")}</span>
      <select
        aria-label={t("label")}
        className="w-full rounded-lg border border-border bg-card px-2 py-1.5 text-sm text-foreground shadow-sm"
        value={locale}
        onChange={(e) => router.replace(pathname, { locale: e.target.value })}
      >
        {routing.locales.map((loc) => (
          <option key={loc} value={loc}>
            {loc === "vi" ? "Tiếng Việt" : "English"}
          </option>
        ))}
      </select>
    </label>
  );
}
