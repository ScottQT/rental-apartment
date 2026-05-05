"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { RequireLandlord } from "@/components/auth/require-landlord";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useLandlordProperties } from "@/modules/property/hooks";
import { PropertyCreateForm } from "@/modules/property/components/property-create-form";
import { useTreeRooms } from "@/modules/property-tree/hooks";
import { RoomForm } from "@/modules/room/components/room-form";

function LandlordManageContent() {
  const t = useTranslations("LandlordManage");
  const tRoom = useTranslations("RoomForm");
  const properties = useLandlordProperties();

  const [editPropertyId, setEditPropertyId] = React.useState("");
  const [editRoomId, setEditRoomId] = React.useState("");
  const [activeEditRoomId, setActiveEditRoomId] = React.useState<string | null>(null);

  const roomsQ = useTreeRooms(editPropertyId);

  React.useEffect(() => {
    setEditRoomId("");
    setActiveEditRoomId(null);
  }, [editPropertyId]);

  return (
    <WorkspaceLayout title={t("title")}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title={t("createProperty")} />
          <CardContent>
            <PropertyCreateForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader title={t("createRoom")} />
          <CardContent>
            <RoomForm mode="create" defaultPropertyId={properties.data?.[0]?.id} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title={t("editRoom")} />
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-600">{t("selectProperty")}</span>
              <Select
                value={editPropertyId}
                onChange={(e) => setEditPropertyId(e.target.value)}
                className="w-full"
              >
                <option value="">{t("selectProperty")}</option>
                {(properties.data ?? []).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-600">{tRoom("pickRoom")}</span>
              <Select
                value={editRoomId}
                onChange={(e) => setEditRoomId(e.target.value)}
                disabled={!editPropertyId || roomsQ.isLoading}
                className="w-full"
              >
                <option value="">{tRoom("pickRoom")}</option>
                {(roomsQ.data?.rooms ?? []).map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.room_number}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="w-full sm:w-auto"
            disabled={!editRoomId}
            onClick={() => setActiveEditRoomId(editRoomId)}
          >
            {t("loadRoomForm")}
          </Button>
          {activeEditRoomId ? (
            <div className="border-t border-border pt-4">
              <RoomForm key={activeEditRoomId} mode="edit" roomId={activeEditRoomId} />
            </div>
          ) : null}
        </CardContent>
      </Card>
    </WorkspaceLayout>
  );
}

export default function LandlordManagePage() {
  const t = useTranslations("LandlordManage");
  return (
    <RequireLandlord title={t("title")}>
      <LandlordManageContent />
    </RequireLandlord>
  );
}
