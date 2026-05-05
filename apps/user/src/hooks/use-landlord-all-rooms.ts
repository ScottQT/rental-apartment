"use client";

import { useQueries } from "@tanstack/react-query";
import { getTreeRooms } from "@/modules/property-tree/api";
import { useTreeProperties } from "@/modules/property-tree/hooks";

export type LandlordRoomRow = {
  id: string;
  room_number: string;
  status: string;
  tenant_count: number;
  propertyId: string;
  propertyName: string;
};

export function useLandlordAllRooms(enabled: boolean) {
  const props = useTreeProperties();
  const propertyList = props.data ?? [];

  const roomQueries = useQueries({
    queries: propertyList.map((p) => ({
      queryKey: ["tree", "rooms", p.id] as const,
      queryFn: () => getTreeRooms(p.id),
      enabled: enabled && props.isSuccess && propertyList.length > 0,
    })),
  });

  const rows: LandlordRoomRow[] = propertyList.flatMap((p, i) => {
    const data = roomQueries[i]?.data;
    if (!data?.rooms?.length) return [];
    return data.rooms.map((r) => ({
      ...r,
      propertyId: p.id,
      propertyName: p.name,
    }));
  });

  const isLoading =
    props.isLoading || (propertyList.length > 0 && roomQueries.some((q) => q.isPending));

  const firstError = props.error ?? roomQueries.find((q) => q.error)?.error;

  return {
    rows,
    isLoading,
    error: firstError instanceof Error ? firstError : firstError ? new Error(String(firstError)) : null,
    refetchAll: () => {
      void props.refetch();
      void Promise.all(roomQueries.map((q) => q.refetch()));
    },
  };
}
