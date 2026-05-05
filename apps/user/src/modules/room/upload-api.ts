import { apiClient } from "@/services/api-client";

export async function uploadRoomImage(file: File, roomId?: string) {
  const body = new FormData();
  body.append("file", file);
  if (roomId?.trim()) body.append("roomId", roomId.trim());
  const res = await apiClient.post<{ data: { url: string } }>("/api/v1/upload", body);
  return res.data.data.url;
}
