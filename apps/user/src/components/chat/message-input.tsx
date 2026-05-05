"use client";

import React from "react";
import { ImagePlus, Loader2, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const linkBtnSecondary =
  "inline-flex h-9 min-h-0 shrink-0 items-center justify-center rounded-xl border border-border bg-muted-bg px-3 text-sm font-medium text-foreground hover:bg-card";
import { uploadChatImage } from "@/modules/chat/upload-chat-image";

export function MessageInput({
  onSend,
  onSendImage,
  onTyping,
  canOffer,
  onOpenOffer,
  canContract,
  contractHref,
  busy,
  className,
}: {
  onSend: (text: string) => Promise<void> | void;
  onSendImage: (url: string) => Promise<void> | void;
  onTyping: (typing: boolean) => void;
  canOffer: boolean;
  onOpenOffer: () => void;
  canContract?: boolean;
  contractHref?: string;
  busy?: boolean;
  className?: string;
}) {
  const t = useTranslations("Chat");
  const [value, setValue] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const typingRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushTyping = () => {
    if (typingRef.current) clearTimeout(typingRef.current);
    typingRef.current = setTimeout(() => onTyping(false), 800);
  };

  const submit = async () => {
    const v = value.trim();
    if (!v || busy || uploading) return;
    setValue("");
    onTyping(false);
    try {
      await onSend(v);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("sendFailed"));
    }
  };

  const onPickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || busy || uploading) return;
    setUploading(true);
    onTyping(false);
    try {
      const url = await uploadChatImage(file);
      await onSendImage(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("uploadFailed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className={cn(
        "border-t border-border bg-card/95 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-end gap-2">
        {canOffer ? (
          <Button type="button" variant="secondary" size="sm" className="shrink-0" onClick={onOpenOffer}>
            {t("suggestPrice")}
          </Button>
        ) : null}
        {canContract && contractHref ? (
          <Link href={contractHref} className={linkBtnSecondary}>
            {t("prepareContract")}
          </Link>
        ) : null}
        <input ref={fileRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={onPickFile} />
        <Button
          type="button"
          variant="ghost"
          className="h-10 w-10 min-h-10 shrink-0 p-0"
          disabled={busy || uploading}
          aria-label={t("attachImage")}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
        </Button>
        <Input
          value={value}
          disabled={busy || uploading}
          placeholder={t("placeholder")}
          className="min-w-0 flex-1"
          onChange={(e) => {
            setValue(e.target.value);
            onTyping(true);
            flushTyping();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
        />
        <Button
          type="button"
          className="h-10 w-10 min-h-10 shrink-0 p-0"
          disabled={busy || uploading || !value.trim()}
          onClick={() => void submit()}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
