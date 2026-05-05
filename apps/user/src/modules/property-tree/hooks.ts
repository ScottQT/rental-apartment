"use client";

import { useQuery } from "@tanstack/react-query";
import { getTreeProperties, getTreeRooms, getTreeTenants } from "./api";

export function useTreeProperties() {
  return useQuery({
    queryKey: ["tree", "properties"],
    queryFn: getTreeProperties,
  });
}

export function useTreeRooms(propertyId: string) {
  return useQuery({
    queryKey: ["tree", "rooms", propertyId],
    queryFn: () => getTreeRooms(propertyId),
    enabled: Boolean(propertyId),
  });
}

export function useTreeTenants(roomId: string) {
  return useQuery({
    queryKey: ["tree", "tenants", roomId],
    queryFn: () => getTreeTenants(roomId),
    enabled: Boolean(roomId),
  });
}

