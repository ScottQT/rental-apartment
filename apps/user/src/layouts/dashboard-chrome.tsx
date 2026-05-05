"use client";

import React from "react";
import { UserRound } from "lucide-react";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { AppHeader } from "@/components/dashboard/app-header";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { LandlordBottomNav } from "@/components/mobile/landlord-bottom-nav";
import { TenantBottomNav } from "@/components/mobile/tenant-bottom-nav";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function DashboardChrome({
  variant,
  title,
  children,
  right,
  showBack,
  onBack,
}: {
  variant: "tenant" | "landlord";
  title: string;
  children: ReactNode;
  right?: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const profileShortcut = (
    <Link
      href="/profile"
      className="flex h-11 min-w-[44px] items-center justify-center rounded-xl text-primary active:bg-muted-bg"
      aria-label="Profile"
    >
      <UserRound size={22} />
    </Link>
  );

  const mobileRight =
    variant === "landlord" ? (
      <>
        {profileShortcut}
        {right}
      </>
    ) : (
      right
    );

  const BottomNav = variant === "tenant" ? TenantBottomNav : LandlordBottomNav;

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar className="hidden h-screen shrink-0 lg:flex" variant={variant} />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <AppHeader title={title} right={right} />
        <MobileHeader
          className="lg:hidden"
          title={title}
          showBack={showBack}
          onBack={onBack}
          right={mobileRight}
        />
        <main
          className={cn(
            "flex-1 space-y-4 px-4 py-4 md:px-6 md:py-5 lg:px-6 lg:py-6",
            "pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-6",
          )}
        >
          <div className="mx-auto max-w-[1440px] space-y-4 md:space-y-6">{children}</div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
