"use client";

import * as React from "react";
import { Search, LogOut, UserCircle, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useLogout } from "@/modules/auth/hooks";
import { getCurrentUser } from "@/modules/auth/storage";
import { Input } from "@/components/ui/input";
import { ModeToggle } from "@/components/theme/mode-toggle";
import { PaletteSwitcher } from "@/components/theme/palette-switcher";
import { cn } from "@/lib/utils";
import { userRoleMessageKey } from "@/lib/user-role-label";

export function AppHeader({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  const tn = useTranslations("Nav");
  const ts = useTranslations("DashboardShell");
  const tRole = useTranslations("Role");
  const router = useRouter();
  const logout = useLogout();
  const [user, setUser] = React.useState<ReturnType<typeof getCurrentUser>>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  React.useEffect(() => {
    if (!menuOpen) return;
    function onDoc(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 hidden border-b border-border bg-header/80 px-4 py-3 backdrop-blur-xl lg:block",
        "shadow-[0_8px_30px_-12px_rgba(15,23,42,0.15)] dark:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.45)]",
      )}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">{tn("workspace")}</p>
          <h1 className="truncate text-xl font-bold tracking-tight text-foreground md:text-2xl">{title}</h1>
        </div>

        <div className="relative hidden min-w-[200px] flex-1 md:max-w-md md:flex">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            placeholder={ts("searchPlaceholder")}
            className="w-full border-border/80 bg-card/70 pl-10"
            aria-label={ts("searchPlaceholder")}
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {right}
          <ModeToggle />
          <PaletteSwitcher />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className={cn(
                "flex items-center gap-2 rounded-xl border border-border bg-card/90 px-2 py-1.5 text-sm shadow-sm backdrop-blur-sm transition-all",
                "hover:scale-[1.02] hover:shadow-md",
              )}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground">
                <UserCircle size={18} />
              </span>
              <span className="hidden max-w-[8rem] truncate text-left text-foreground lg:block">
                {tRole(userRoleMessageKey(user?.role))}
              </span>
              <ChevronDown size={16} className={cn("text-muted transition-transform", menuOpen && "rotate-180")} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-border bg-card/95 p-2 shadow-xl backdrop-blur-md">
                <div className="border-b border-border px-2 py-2 text-xs text-muted">
                  <div className="font-medium text-foreground">{ts("userMenu")}</div>
                  <div className="mt-0.5 truncate">ID: {user?.id ?? "—"}</div>
                  <div>{tRole(userRoleMessageKey(user?.role))}</div>
                </div>
                <button
                  type="button"
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-500/10"
                  disabled={logout.isPending}
                  onClick={() =>
                    logout.mutate(undefined, {
                      onSuccess: () => toast.success(tn("toastLoggedOut")),
                      onError: (e) => toast.error(e.message),
                      onSettled: () => router.replace("/login"),
                    })
                  }
                >
                  <LogOut size={16} />
                  {logout.isPending ? tn("loggingOut") : tn("logout")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
