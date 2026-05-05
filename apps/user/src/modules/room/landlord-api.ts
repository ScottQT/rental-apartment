import { apiClient } from "@/services/api-client";

export type LandlordRoomDetail = {
  id: string;
  property_id: string;
  name: string;
  status: string;
  base_price: number;
  area: number | null;
  max_people: number | null;
  images: string[];
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  deposit_amount: number | null;
  property: { id: string; name: string; address: string };
};

export type CreateRoomPayload = {
  propertyId: string;
  roomNumber: string;
  basePrice: number;
  area?: number;
  maxPeople: number;
  images?: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
  depositAmount?: number;
};

export type UpdateRoomPayload = {
  name?: string;
  basePrice?: number;
  depositAmount?: number | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  images?: string[];
  status?: string;
};

export async function createRoom(payload: CreateRoomPayload) {
  const res = await apiClient.post<{ data: LandlordRoomDetail }>("/api/v1/rooms", payload);
  return res.data.data;
}

export async function getLandlordRoom(roomId: string) {
  const res = await apiClient.get<{ data: LandlordRoomDetail }>(`/api/v1/rooms/${roomId}`);
  return res.data.data;
}

export async function updateRoom(roomId: string, payload: UpdateRoomPayload) {
  const res = await apiClient.put<{ data: LandlordRoomDetail }>(`/api/v1/rooms/${roomId}`, payload);
  return res.data.data;
}
