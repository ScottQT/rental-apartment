import { apiClient } from "@/services/api-client";

/** Chat image upload (no roomId). Backend allows tenant + landlord. */
export async function uploadChatImage(file: File) {
  const body = new FormData();
  body.append("file", file);
  const res = await apiClient.post<{ data: { url: string } }>("/api/v1/upload", body);
  return res.data.data.url;
}
