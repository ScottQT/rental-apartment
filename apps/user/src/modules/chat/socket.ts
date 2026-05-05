"use client";

import { io, type Socket } from "socket.io-client";

const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export function createChatSocket(userId: string, role: string): Socket {
  return io(`${base.replace(/\/$/, "")}/chat`, {
    query: { userId, role },
    transports: ["websocket"],
  });
}
