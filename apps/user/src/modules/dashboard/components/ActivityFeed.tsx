"use client";

import { Activity, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/use-current-user";
import { formatRelativeTime } from "@/lib/format-relative-time";
import { cn } from "@/lib/utils";
import { useActivities } from "@/modules/dashboard/hooks";

function iconForActivity(type: string, entity: string): string {
  switch (type) {
    case "PAY_INVOICE":
      return "💰";
    case "CREATE_PROPERTY":
    case "UPDATE_ROOM":
    case "UPLOAD_IMAGE":
      return "🏠";
    default:
      break;
  }
  if (entity === "PROPERTY" || entity === "ROOM") return "🏠";
  if (entity === "PAYMENT") return "💰";
  return "📄";
}

export function ActivityFeed() {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const { role } = useCurrentUser();
  const enabled = role === "landlord" || role === "tenant";
  const q = useActivities(15, enabled);

  return (
    <Card className="overflow-hidden border-border/80 bg-card/90">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <Activity size={16} className="text-primary" />
            {t("activity.title")}
          </span>
        }
      />
      <CardContent>
        {!enabled ? (
          <p className="text-sm text-muted">{t("activity.signInHint")}</p>
        ) : q.isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : q.isError ? (
          <p className="text-sm text-red-600">{t("activity.loadError")}</p>
        ) : !q.data?.length ? (
          <p className="text-sm text-muted">{t("activity.empty")}</p>
        ) : (
          <ul className="max-h-80 space-y-3 overflow-y-auto pr-1">
            {q.data.map((row, i) => (
              <motion.li
                key={row.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.22 }}
                className={cn(
                  "rounded-xl border border-border/60 bg-muted-bg/40 px-3 py-2.5 text-sm",
                  "hover:border-primary/25 hover:shadow-md transition-all duration-200",
                )}
              >
                <div className="flex gap-2">
                  <span className="shrink-0 text-lg leading-none" aria-hidden>
                    {iconForActivity(row.type, row.entity)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-foreground">{row.description}</div>
                    <div className="mt-0.5 text-xs text-muted">
                      {formatRelativeTime(row.createdAt, locale)}
                    </div>
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
