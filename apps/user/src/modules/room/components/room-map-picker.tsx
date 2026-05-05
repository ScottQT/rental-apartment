"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import type { RoomMapInnerProps } from "./room-map-inner";

const Inner = dynamic(() => import("./room-map-inner").then((m) => m.RoomMapInner), {
  ssr: false,
  loading: () => <Skeleton className="h-56 w-full rounded-2xl md:h-72" />,
});

export function RoomMapPicker(props: RoomMapInnerProps & { mapHint?: string }) {
  const { mapHint, ...inner } = props;
  const t = useTranslations("RoomForm");
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted">{mapHint ?? t("mapHint")}</p>
      <Inner {...inner} />
    </div>
  );
}
