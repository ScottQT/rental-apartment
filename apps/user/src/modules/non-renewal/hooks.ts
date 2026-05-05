"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import * as api from "./api";

export function useNonRenewalInbox(enabled: boolean) {
  return useQuery({
    queryKey: ["non-renewal", "inbox"],
    queryFn: api.fetchNonRenewalInbox,
    enabled,
  });
}

export function useCreateNonRenewalRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ contractId, tenantMessage }: { contractId: string; tenantMessage?: string }) =>
      api.createNonRenewalRequest(contractId, tenantMessage),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["me", "tenant-home"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}

export function useRespondNonRenewalRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      agreed,
      landlordNote,
    }: {
      id: string;
      agreed: boolean;
      landlordNote?: string;
    }) => api.respondNonRenewalRequest(id, agreed, landlordNote),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["non-renewal", "inbox"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
}
