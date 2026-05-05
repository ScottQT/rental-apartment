"use client";

import React from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { ConversationRow } from "@/modules/chat/types";

function initials(label: string) {
  const s = label.trim().slice(0, 2).toUpperCase();
  return s || "?";
}

export function ConversationList({
  items,
  selectedId,
  onSelect,
  className,
}: {
  items: ConversationRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  className?: string;
}) {
  const t = useTranslations("Chat");

  return (
    <div
      className={cn(
        "flex w-full shrink-0 flex-col border-border bg-muted-bg/30 lg:w-[300px] lg:border-r",
        className,
      )}
    >
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold text-foreground">{t("messages")}</h2>
      </div>
      <ul className="flex-1 overflow-y-auto overscroll-contain">
        {items.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-muted">{t("noConversations")}</li>
        ) : (
          items.map((c, i) => {
            const active = c.id === selectedId;
            return (
              <li key={c.id}>
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => onSelect(c.id)}
                  className={cn(
                    "flex w-full items-start gap-3 px-3 py-3 text-left transition-colors",
                    active ? "bg-primary/10" : "hover:bg-muted-bg/80",
                  )}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                    {initials(c.peer.label)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-foreground">{c.peer.label}</span>
                      {c.unread > 0 ? (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                          {c.unread > 99 ? "99+" : c.unread}
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate text-xs text-muted">{c.room.property.name} · {c.room.name}</div>
                    {c.lastMessage ? (
                      <div className="mt-0.5 truncate text-xs text-muted">{c.lastMessage.preview}</div>
                    ) : null}
                  </div>
                </motion.button>
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
