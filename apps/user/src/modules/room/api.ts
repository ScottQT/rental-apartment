import { apiClient } from "@/services/api-client";
import type { BrowseRoomsFilter, PublicRoom } from "./types";

export async function browseRooms(filter?: BrowseRoomsFilter) {
  const res = await apiClient.get<{ data: PublicRoom[] }>("/api/v1/public/rooms", {
    params: {
      q: filter?.q,
      minPrice: filter?.minPrice,
      maxPrice: filter?.maxPrice,
      minPeople: filter?.minPeople,
      status: filter?.status,
    },
  });
  return res.data.data;
}

