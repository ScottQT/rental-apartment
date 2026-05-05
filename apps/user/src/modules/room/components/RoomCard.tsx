"use client";

import React from "react";
import { MapPin, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PublicRoom } from "../types";
import { apiAssetUrl } from "@/lib/asset-url";
import { cn } from "@/lib/utils";

function money(v: number, locale: string) {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(v);
}

export function RoomCard({
  room,
  onBook,
  chatHref,
}: {
  room: PublicRoom;
  onBook: (roomId: string) => void;
  /** When set, shows a secondary link to open chat for this room (e.g. tenant ↔ landlord). */
  chatHref?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("RoomCard");

  const statusTone =
    room.status === "available"
      ? "success"
      : room.status === "occupied"
        ? "danger"
        : room.status === "maintenance"
          ? "warning"
          : "info";

  const cover = room.images?.[0];

  return (
    <Card>
      <CardContent>
        {cover ? (
          <div className="-mx-4 -mt-4 mb-3 aspect-video overflow-hidden rounded-t-2xl bg-muted-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={apiAssetUrl(cover)} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-slate-500">{room.property.name}</div>
            <div className="text-lg font-semibold text-slate-900">{room.room_number}</div>
          </div>
          <Badge tone={statusTone as never}>{room.status}</Badge>
        </div>

        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <MapPin size={16} />
          <span className="line-clamp-1">{room.address ?? room.property.address}</span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900 dark:text-slate-100">{money(room.base_price, locale)}đ</span>
            <span className="text-slate-500"> {t("perMonth")}</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-slate-600">
            <Users size={16} />
            <span>{room.max_people}</span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {chatHref ? (
            <Link
              href={chatHref}
              className={cn(
                "inline-flex h-9 min-h-0 items-center justify-center rounded-xl border border-border bg-muted-bg px-4 text-sm font-medium text-foreground transition-all hover:bg-card hover:shadow-md",
              )}
            >
              {t("chat")}
            </Link>
          ) : null}
          <Button
            size="sm"
            disabled={room.status !== "available"}
            onClick={() => onBook(room.id)}
          >
            {room.status === "available" ? t("book") : t("unavailable")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
