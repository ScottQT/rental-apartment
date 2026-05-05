"use client";

import * as React from "react";
import { Palette } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppPalette } from "@/providers/app-shell-provider";
import type { PaletteId } from "@/lib/theme-palette";
import { cn } from "@/lib/utils";

const SWATCHES: Record<PaletteId, string> = {
  blue: "bg-blue-600",
  purple: "bg-violet-600",
  emerald: "bg-emerald-600",
  orange: "bg-orange-500",
};

const LABEL_KEY: Record<PaletteId, "paletteBlue" | "palettePurple" | "paletteEmerald" | "paletteOrange"> = {
  blue: "paletteBlue",
  purple: "palettePurple",
  emerald: "paletteEmerald",
  orange: "paletteOrange",
};

export function PaletteSwitcher() {
  const { palette, setPalette } = useAppPalette();
  const t = useTranslations("DashboardShell");
  const ids: PaletteId[] = ["blue", "purple", "emerald", "orange"];
  const detailsRef = React.useRef<HTMLDetailsElement>(null);

  return (
    <details ref={detailsRef} className="relative">
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center gap-2 rounded-xl border border-border bg-card/90 px-3 py-2 text-sm font-medium shadow-sm backdrop-blur-sm",
          "text-foreground hover:bg-muted-bg transition-colors",
          "[&::-webkit-details-marker]:hidden",
        )}
      >
        <Palette size={16} className="text-primary shrink-0" />
        <span className="hidden sm:inline">{t("palette")}</span>
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-border bg-card/95 p-2 shadow-xl backdrop-blur-md">
        <p className="px-2 py-1 text-xs font-medium text-muted">{t("palettePick")}</p>
        <ul className="space-y-1">
          {ids.map((id) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => {
                  setPalette(id);
                  if (detailsRef.current) detailsRef.current.open = false;
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors",
                  palette === id ? "bg-primary/15 text-foreground" : "hover:bg-muted-bg text-muted hover:text-foreground",
                )}
              >
                <span className={cn("h-4 w-4 rounded-full ring-2 ring-border", SWATCHES[id])} />
                {t(LABEL_KEY[id])}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
