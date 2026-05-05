"use client";

import React from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { apiAssetUrl } from "@/lib/asset-url";
import { useUploadImage } from "@/modules/room/hooks";

export function RoomImageField({
  urls,
  onChange,
  max = 12,
  disabled,
  roomId,
}: {
  urls: string[];
  onChange: (next: string[]) => void;
  max?: number;
  disabled?: boolean;
  /** When set (e.g. edit room), upload is linked for activity feed. */
  roomId?: string;
}) {
  const t = useTranslations("RoomForm");
  const upload = useUploadImage();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);

  async function addFiles(files: FileList | null) {
    if (!files?.length || disabled) return;
    const list = Array.from(files).filter((f) => /image\/(jpeg|png)/.test(f.type));
    if (list.length !== files.length) toast.error(t("imageTypeError"));
    const remaining = max - urls.length;
    const slice = list.slice(0, Math.max(0, remaining));
    const nextUrls = [...urls];
    for (const file of slice) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t("imageTooLarge"));
        continue;
      }
      try {
        const url = await upload.mutateAsync({ file, roomId });
        nextUrls.push(url);
      } catch (e) {
        toast.error((e as Error).message);
      }
    }
    onChange(nextUrls);
  }

  function drop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    void addFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        className="hidden"
        disabled={disabled || urls.length >= max}
        onChange={(e) => {
          void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={drop}
        onClick={() => !disabled && urls.length < max && inputRef.current?.click()}
        className={cn(
          "flex min-h-[7rem] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-6 transition-colors",
          dragOver ? "border-primary bg-primary/5" : "border-border bg-muted-bg/40",
          (disabled || urls.length >= max) && "pointer-events-none opacity-60",
        )}
      >
        {upload.isPending ? (
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        ) : (
          <ImagePlus className="h-8 w-8 text-muted" aria-hidden />
        )}
        <span className="text-center text-sm text-muted">{t("dropImages")}</span>
      </div>

      {urls.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {urls.map((u) => (
            <li key={u} className="group relative aspect-video overflow-hidden rounded-xl border border-border bg-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={apiAssetUrl(u)} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(urls.filter((x) => x !== u));
                }}
                className="absolute right-1 top-1 flex h-10 min-w-[44px] items-center justify-center rounded-lg bg-black/55 text-white opacity-100 transition-opacity hover:bg-black/70 md:opacity-0 md:group-hover:opacity-100"
                aria-label={t("removeImage")}
              >
                <X size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
