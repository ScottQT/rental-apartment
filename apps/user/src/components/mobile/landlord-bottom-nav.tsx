"use client";

import { Home, Building2, DoorOpen, Users, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

type NavHref = "/dashboard" | "/landlord/manage" | "/landlord/rooms" | "/tenants" | "/invoices";

export function LandlordBottomNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const t = useTranslations("Nav");

  const items: { href: NavHref; label: string; icon: React.ReactNode; match: (p: string) => boolean }[] = [
    { href: "/dashboard", label: t("dashboard"), icon: <Home size={22} strokeWidth={2.25} />, match: (p) => p === "/dashboard" },
    {
      href: "/landlord/manage",
      label: t("property"),
      icon: <Building2 size={22} strokeWidth={2.25} />,
      match: (p) => p.startsWith("/landlord/manage"),
    },
    {
      href: "/landlord/rooms",
      label: t("rooms"),
      icon: <DoorOpen size={22} strokeWidth={2.25} />,
      match: (p) => p.startsWith("/landlord/rooms"),
    },
    { href: "/tenants", label: t("tenants"), icon: <Users size={22} strokeWidth={2.25} />, match: (p) => p.startsWith("/tenants") },
    {
      href: "/invoices",
      label: t("invoices"),
      icon: <FileText size={22} strokeWidth={2.25} />,
      match: (p) => p.startsWith("/invoices"),
    },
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
        {items.map(({ href, label, icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href} className="flex min-w-0 flex-1">
              <Link
                href={href}
                className={cn(
                  "flex min-h-[56px] min-w-[44px] flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[9px] font-medium transition-colors sm:text-[10px]",
                  active ? "text-primary" : "text-muted hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-2xl transition-transform sm:h-10 sm:w-10",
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
