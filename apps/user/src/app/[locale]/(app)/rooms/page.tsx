"use client";

import React from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useBrowseRooms } from "@/modules/room/hooks";
import type { BrowseRoomsFilter } from "@/modules/room/types";
import { RoomCard } from "@/modules/room/components/RoomCard";
import { apiClient } from "@/services/api-client";
import { buildUserHeaders } from "@/services/auth-headers";

export default function RoomsPage() {
  const t = useTranslations("RoomsPage");
  const router = useRouter();
  const { role } = useCurrentUser();
  const [filter, setFilter] = React.useState<BrowseRoomsFilter>({ status: "available" });
  const debounced = useDebouncedValue(filter, 300);
  const rooms = useBrowseRooms(debounced, role === "tenant");

  React.useEffect(() => {
    if (rooms.error) toast.error(rooms.error.message);
  }, [rooms.error]);

  React.useEffect(() => {
    if (role === "landlord") router.replace("/landlord/rooms");
  }, [role, router]);

  if (!role) {
    return (
      <WorkspaceLayout title={t("title")}>
        <Skeleton className="h-48 rounded-2xl" />
      </WorkspaceLayout>
    );
  }

  if (role === "landlord") {
    return (
      <WorkspaceLayout title={t("title")}>
        <p className="text-sm text-muted">{t("redirectingLandlord")}</p>
      </WorkspaceLayout>
    );
  }

  async function book(roomId: string) {
    try {
      const bookingDate = new Date().toISOString();
      await apiClient.post(
        "/api/v1/bookings",
        { roomId, bookingDate },
        { headers: buildUserHeaders() },
      );
      toast.success(t("bookOk"));
      rooms.refetch();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <WorkspaceLayout title={t("title")}>
      <Card>
        <CardHeader title={t("searchRooms")} />
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
            <Input
              placeholder={t("searchPlaceholder")}
              value={filter.q ?? ""}
              onChange={(e) => setFilter({ ...filter, q: e.target.value || undefined })}
            />
            <Input
              type="number"
              placeholder={t("minPrice")}
              value={filter.minPrice ?? ""}
              onChange={(e) =>
                setFilter({ ...filter, minPrice: e.target.value ? Number(e.target.value) : undefined })
              }
            />
            <Input
              type="number"
              placeholder={t("maxPrice")}
              value={filter.maxPrice ?? ""}
              onChange={(e) =>
                setFilter({ ...filter, maxPrice: e.target.value ? Number(e.target.value) : undefined })
              }
            />
            <Select
              value={filter.status ?? ""}
              onChange={(e) => setFilter({ ...filter, status: (e.target.value as any) || undefined })}
            >
              <option value="available">{t("statusAvailable")}</option>
              <option value="reserved">{t("statusReserved")}</option>
              <option value="occupied">{t("statusOccupied")}</option>
              <option value="maintenance">{t("statusMaintenance")}</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {(rooms.data ?? []).map((r) => (
          <RoomCard key={r.id} room={r} onBook={book} chatHref={`/chat?roomId=${r.id}`} />
        ))}
        {!rooms.isLoading && (rooms.data ?? []).length === 0 && (
          <div className="text-sm text-slate-500">{t("empty")}</div>
        )}
      </div>
    </WorkspaceLayout>
  );
}
