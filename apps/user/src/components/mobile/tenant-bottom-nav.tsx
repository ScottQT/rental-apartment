"use client";

import { Home, DoorOpen, FileText, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const paths = ["/dashboard", "/rooms", "/invoices", "/profile"] as const;

export function TenantBottomNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const t = useTranslations("Nav");

  const items: { href: (typeof paths)[number]; label: string; icon: React.ReactNode }[] = [
    { href: "/dashboard", label: t("home"), icon: <Home size={22} strokeWidth={2.25} /> },
    { href: "/rooms", label: t("rooms"), icon: <DoorOpen size={22} strokeWidth={2.25} /> },
    { href: "/invoices", label: t("invoices"), icon: <FileText size={22} strokeWidth={2.25} /> },
    { href: "/profile", label: t("profile"), icon: <UserRound size={22} strokeWidth={2.25} /> },
  ];

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden",
        "shadow-[0_-8px_30px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.4)]",
        className,
      )}
      aria-label={t("bottomNav")}
    >
      <ul className="flex items-stretch justify-around">
        {items.map(({ href, label, icon }) => {
          const active =
            pathname === href || (href !== "/dashboard" && href !== "/profile" && pathname.startsWith(href));
          return (
            <li key={href} className="flex min-w-0 flex-1">
              <Link
                href={href}
                className={cn(
                  "flex min-h-[56px] min-w-[44px] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-2xl transition-transform",
                    active && "bg-primary/15 scale-105",
                  )}
                >
                  {icon}
                </span>
                <span className="max-w-full truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
