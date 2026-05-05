"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browseRooms } from "./api";
import type { BrowseRoomsFilter } from "./types";
import { createRoom, getLandlordRoom, updateRoom, type CreateRoomPayload, type UpdateRoomPayload } from "./landlord-api";

export function useBrowseRooms(filter?: BrowseRoomsFilter, enabled = true) {
  return useQuery({
    queryKey: ["public-rooms", filter],
    queryFn: () => browseRooms(filter),
    enabled,
  });
}

export function useUploadImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { file: File; roomId?: string }) => {
      const { uploadRoomImage } = await import("./upload-api");
      return uploadRoomImage(params.file, params.roomId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["activities"] });
    },
  });
}

export function useLandlordRoom(roomId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["landlord-room", roomId],
    queryFn: () => getLandlordRoom(roomId!),
    enabled: Boolean(roomId) && enabled,
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRoomPayload) => createRoom(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["public-rooms"] });
      qc.invalidateQueries({ queryKey: ["tree"] });
      qc.invalidateQueries({ queryKey: ["landlord-properties"] });
      qc.invalidateQueries({ queryKey: ["landlord-room"] });
    },
  });
}

export function useUpdateRoom(roomId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateRoomPayload) => {
      if (!roomId) throw new Error("Missing room id");
      return updateRoom(roomId, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["public-rooms"] });
      qc.invalidateQueries({ queryKey: ["tree"] });
      qc.invalidateQueries({ queryKey: ["landlord-properties"] });
      qc.invalidateQueries({ queryKey: ["activities"] });
      qc.invalidateQueries({ queryKey: ["revenue", "monthly"] });
      if (roomId) qc.invalidateQueries({ queryKey: ["landlord-room", roomId] });
    },
  });
}
