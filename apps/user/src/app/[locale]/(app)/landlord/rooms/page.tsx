"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { RequireLandlord } from "@/components/auth/require-landlord";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useLandlordAllRooms } from "@/hooks/use-landlord-all-rooms";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/common/drawer";
import { RoomForm } from "@/modules/room/components/room-form";
import { cn } from "@/lib/utils";

function LandlordRoomsContent() {
  const t = useTranslations("LandlordRoomsPage");
  const tc = useTranslations("Common");
  const { rows, isLoading, error, refetchAll } = useLandlordAllRooms(true);
  const [editingRoomId, setEditingRoomId] = React.useState<string | null>(null);

  const drawerOpen = Boolean(editingRoomId);

  return (
    <WorkspaceLayout title={t("title")}>
      <Card>
        <CardHeader title={t("title")} />
        <CardContent>
          {isLoading && <p className="text-sm text-muted">{tc("loading")}</p>}
          {error && <p className="text-sm text-red-600">{error.message}</p>}
          {!isLoading && !error && rows.length === 0 && (
            <p className="text-sm text-muted">{t("empty")}</p>
          )}
          <ul className="space-y-3">
            {rows.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-medium text-foreground">
                    {r.propertyName} · {r.room_number}
                  </div>
                  <div className="text-xs text-muted">
                    {t("tenantsCount", { n: r.tenant_count })}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <Badge
                    tone="neutral"
                    className={cn(
                      "w-fit capitalize",
                      r.status === "occupied" && "bg-primary/15 text-primary ring-primary/20",
                    )}
                  >
                    {r.status}
                  </Badge>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="shrink-0"
                    onClick={() => setEditingRoomId(r.id)}
                  >
                    {t("editRoom")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Drawer
        open={drawerOpen}
        title={t("editRoomTitle")}
        onClose={() => setEditingRoomId(null)}
      >
        {editingRoomId ? (
          <RoomForm
            key={editingRoomId}
            mode="edit"
            roomId={editingRoomId}
            onSuccess={() => {
              setEditingRoomId(null);
              void refetchAll();
            }}
          />
        ) : null}
      </Drawer>
    </WorkspaceLayout>
  );
}

export default function LandlordRoomsPage() {
  const t = useTranslations("LandlordRoomsPage");
  return (
    <RequireLandlord title={t("title")}>
      <LandlordRoomsContent />
    </RequireLandlord>
  );
}
