"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { LayoutDashboard, Users, LogOut } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/modules/auth/hooks";
import { LocaleSwitcher } from "@/components/locale-switcher";

function NavLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted-bg",
      )}
    >
      {icon}
      {label}
    </Link>
  );
}

export function AdminChrome({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Admin");
  const logout = useLogout();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-card/90 py-4 backdrop-blur">
        <div className="px-4">
          <div className="text-sm font-bold tracking-tight text-foreground">{t("brand")}</div>
          <div className="text-xs text-muted">{t("tagline")}</div>
        </div>
        <nav className="mt-6 flex flex-1 flex-col gap-1 px-2">
          <NavLink href="/admin" label={t("navDashboard")} icon={<LayoutDashboard size={18} />} />
          <NavLink href="/admin/users" label={t("navUsers")} icon={<Users size={18} />} />
        </nav>
        <div className="space-y-2 border-t border-border px-2 pt-3">
          <div className="rounded-xl border border-border bg-muted-bg/60 p-2">
            <LocaleSwitcher />
          </div>
          <Button
            type="button"
            variant="secondary"
            className="w-full justify-start gap-2"
            disabled={logout.isPending}
            onClick={() => logout.mutate()}
          >
            <LogOut size={18} />
            {logout.isPending ? t("loggingOut") : t("logout")}
          </Button>
        </div>
      </aside>
      <div className="min-w-0 flex-1 overflow-auto p-4 md:p-6">{children}</div>
    </div>
  );
}
