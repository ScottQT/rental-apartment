"use client";

import { Building2, LogOut, Palette, Sun } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/theme/mode-toggle";
import { PaletteSwitcher } from "@/components/theme/palette-switcher";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { useLogout } from "@/modules/auth/hooks";
import { cn } from "@/lib/utils";
import { userRoleMessageKey } from "@/lib/user-role-label";

export default function ProfilePage() {
  const t = useTranslations("ProfilePage");
  const tRole = useTranslations("Role");
  const tn = useTranslations("Nav");
  const router = useRouter();
  const logout = useLogout();
  const { user, role } = useCurrentUser();

  return (
    <WorkspaceLayout title={t("title")}>
      <div className="space-y-4">
        <Card>
          <CardHeader title={t("title")} />
          <CardContent>
            <div className="space-y-3">
            <div className="rounded-xl bg-muted-bg/60 px-4 py-3 text-sm">
              <div className="text-muted">{t("userId")}</div>
              <div className="mt-1 font-mono text-foreground">{user?.id ?? "—"}</div>
            </div>
            <div className="rounded-xl bg-muted-bg/60 px-4 py-3 text-sm">
              <div className="text-muted">{t("role")}</div>
              <div className="mt-1 font-medium text-foreground">
                {tRole(userRoleMessageKey(user?.role))}
              </div>
            </div>
            </div>
          </CardContent>
        </Card>

        {role === "landlord" && (
          <Card>
            <CardHeader title={t("landlordTools")} />
            <CardContent>
              <Link
                href="/landlord/manage"
                className={cn(
                  "flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm transition-all",
                  "hover:border-primary/30 hover:shadow-md active:scale-[0.99]",
                )}
              >
                <Building2 size={18} className="text-primary" />
                {t("openLandlord")}
              </Link>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader title={t("prefs")} />
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Sun size={16} className="text-muted" />
              <ModeToggle />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Palette size={16} className="text-muted" />
              <PaletteSwitcher />
            </div>
            <LocaleSwitcher className="w-full max-w-xs" />
          </CardContent>
        </Card>

        <Button
          variant="danger"
          className="w-full"
          type="button"
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onSuccess: () => toast.success(tn("toastLoggedOut")),
              onError: (e) => toast.error(e.message),
              onSettled: () => router.replace("/login"),
            })
          }
        >
          <LogOut size={18} />
          {logout.isPending ? tn("loggingOut") : t("logout")}
        </Button>
      </div>
    </WorkspaceLayout>
  );
}
