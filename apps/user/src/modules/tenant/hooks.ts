"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { assignTenant, getTenantDetail, getTenantList, removeTenant } from "./api";
import type { AssignTenantPayload, TenantListFilter, TenantListItem } from "./types";

export function useTenantList(filter?: TenantListFilter) {
  return useQuery({
    queryKey: ["tenant-list", filter],
    queryFn: () => getTenantList(filter),
  });
}

export function useTenantDetail(id: string) {
  return useQuery({
    queryKey: ["tenant-detail", id],
    queryFn: () => getTenantDetail(id),
    enabled: Boolean(id),
  });
}

export function useAssignTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignTenantPayload) => assignTenant(payload),
    onMutate: async (payload) => {
      await qc.cancelQueries({ queryKey: ["tenant-list"] });
      const previous = qc.getQueriesData<TenantListItem[]>({ queryKey: ["tenant-list"] });

      qc.setQueriesData<TenantListItem[]>({ queryKey: ["tenant-list"] }, (old) => {
        if (!old) return old;
        const idx = old.findIndex((t) => t.id === payload.tenantId);
        if (idx === -1) {
          return [
            {
              id: payload.tenantId,
              name: payload.tenantId,
              status: "active",
              debt: false,
              room: { id: payload.roomId, room_number: payload.roomId, status: "occupied" },
              contractStatus: "active",
              paymentStatus: "paid",
            },
            ...old,
          ];
        }
        const copy = [...old];
        copy[idx] = {
          ...copy[idx],
          room: { id: payload.roomId, room_number: payload.roomId, status: "occupied" },
          contractStatus: "active",
        };
        return copy;
      });

      return { previous };
    },
    onError: (_err, _payload, ctx) => {
      for (const [key, data] of ctx?.previous ?? []) {
        qc.setQueryData(key, data);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenant-list"] });
      qc.invalidateQueries({ queryKey: ["tree"] });
    },
  });
}

export function useRemoveTenant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { contractId: string; tenantId?: string }) =>
      removeTenant(input.contractId),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: ["tenant-list"] });
      const previous = qc.getQueriesData<TenantListItem[]>({ queryKey: ["tenant-list"] });

      if (input.tenantId) {
        qc.setQueriesData<TenantListItem[]>({ queryKey: ["tenant-list"] }, (old) => {
          if (!old) return old;
          return old.map((t) =>
            t.id === input.tenantId
              ? { ...t, contractStatus: "ended", room: null, paymentStatus: t.paymentStatus }
              : t,
          );
        });
      }
      return { previous };
    },
    onError: (_err, _input, ctx) => {
      for (const [key, data] of ctx?.previous ?? []) {
        qc.setQueryData(key, data);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenant-list"] });
      qc.invalidateQueries({ queryKey: ["tenant-detail"] });
      qc.invalidateQueries({ queryKey: ["tree"] });
    },
  });
}

