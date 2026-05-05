"use client";

import * as React from "react";
import { useSyncExternalStore } from "react";
import { Home, Users, DoorOpen, PanelLeftClose, PanelLeft, FileText, UserRound, Building2, LayoutGrid, MessageCircle, Ban } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import {
  SIDEBAR_COLLAPSED_CHANGE_EVENT,
  SIDEBAR_COLLAPSED_KEY,
} from "@/lib/storage-keys";
import { LocaleSwitcher } from "@/components/locale-switcher";

function subscribeSidebarCollapsed(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => onStoreChange();
  window.addEventListener("storage", handler);
  window.addEventListener(SIDEBAR_COLLAPSED_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(SIDEBAR_COLLAPSED_CHANGE_EVENT, handler);
  };
}

function getSidebarCollapsedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
}

function getSidebarCollapsedServerSnapshot(): boolean {
  return false;
}

function SidebarLink({
  href,
  label,
  icon,
  collapsed,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  collapsed: boolean;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));

  return (
    <Link
      href={href}
      title={label}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
        "hover:scale-[1.02] hover:shadow-md",
        active
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
          : "text-sidebar-fg/90 hover:bg-muted-bg hover:text-foreground",
        collapsed && "w-full min-w-0 justify-center px-2",
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center transition-transform duration-200",
          !active && "group-hover:scale-110",
        )}
      >
        {icon}
      </span>
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );
}

export function AppSidebar({
  className,
  variant = "landlord",
}: {
  className?: string;
  variant?: "tenant" | "landlord";
}) {
  const tn = useTranslations("Nav");
  const ts = useTranslations("DashboardShell");
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    getSidebarCollapsedSnapshot,
    getSidebarCollapsedServerSnapshot,
  );

  const toggle = () => {
    const next = !collapsed;
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event(SIDEBAR_COLLAPSED_CHANGE_EVENT));
  };

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden border-r border-border bg-sidebar/85 py-4 backdrop-blur-xl",
        "shadow-[4px_0_24px_-8px_rgba(15,23,42,0.12)] dark:shadow-[4px_0_24px_-8px_rgba(0,0,0,0.35)]",
        "transition-[width,min-width,max-width] duration-200 ease-out",
        collapsed ? "w-20 min-w-20 max-w-20" : "w-60 min-w-60 max-w-60",
        className,
      )}
    >
      <div className={cn("flex min-w-0 items-center gap-2 px-3", collapsed && "justify-center px-2")}>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-lg font-bold text-primary-foreground shadow-lg",
          )}
        >
          A
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-foreground">{tn("brand")}</div>
            <div className="truncate text-xs text-muted">{tn("tagline")}</div>
          </div>
        )}
      </div>

      <nav className="mt-6 flex min-w-0 flex-1 flex-col gap-1 overflow-x-hidden px-2">
        <SidebarLink
          href="/dashboard"
          label={variant === "tenant" ? tn("home") : tn("dashboard")}
          icon={<Home size={20} />}
          collapsed={collapsed}
        />
        {variant === "tenant" && (
          <>
            <SidebarLink href="/rooms" label={tn("roomsBrowse")} icon={<DoorOpen size={20} />} collapsed={collapsed} />
            <SidebarLink href="/chat" label={tn("chatMessages")} icon={<MessageCircle size={20} />} collapsed={collapsed} />
          </>
        )}
        {variant === "landlord" && (
          <>
            <SidebarLink
              href="/landlord/manage"
              label={tn("property")}
              icon={<Building2 size={20} />}
              collapsed={collapsed}
            />
            <SidebarLink
              href="/landlord/rooms"
              label={tn("roomsManaged")}
              icon={<LayoutGrid size={20} />}
              collapsed={collapsed}
            />
            <SidebarLink href="/tenants" label={tn("tenants")} icon={<Users size={20} />} collapsed={collapsed} />
            <SidebarLink href="/landlord/contracts" label={tn("contracts")} icon={<FileText size={20} />} collapsed={collapsed} />
            <SidebarLink href="/landlord/non-renewal" label={tn("nonRenewal")} icon={<Ban size={20} />} collapsed={collapsed} />
            <SidebarLink href="/chat" label={tn("chatMessages")} icon={<MessageCircle size={20} />} collapsed={collapsed} />
          </>
        )}
        <SidebarLink href="/invoices" label={tn("invoices")} icon={<FileText size={20} />} collapsed={collapsed} />
        <SidebarLink href="/profile" label={tn("profile")} icon={<UserRound size={20} />} collapsed={collapsed} />
      </nav>

      <div className={cn("mt-auto space-y-3 px-2", collapsed && "px-1")}>
        {!collapsed && (
          <div className="rounded-xl border border-border bg-muted-bg/60 p-2">
            <LocaleSwitcher />
          </div>
        )}
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? ts("expandSidebar") : ts("collapseSidebar")}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card/80 py-2.5 text-sm font-medium text-foreground shadow-sm transition-all hover:bg-muted-bg hover:shadow-md",
            collapsed && "px-0",
          )}
        >
          {collapsed ? <PanelLeft size={20} /> : (
            <>
              <PanelLeftClose size={18} />
              <span>{ts("collapseSidebar")}</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
