"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/modules/contract/api";

const qk = {
  templates: ["contract", "templates"] as const,
  template: (id: string) => ["contract", "template", id] as const,
  list: ["contract", "documents"] as const,
  one: (id: string) => ["contract", "document", id] as const,
};

export function useContractTemplates() {
  return useQuery({ queryKey: qk.templates, queryFn: api.fetchContractTemplates });
}

export function useContractTemplate(id: string | null) {
  return useQuery({
    queryKey: id ? qk.template(id) : ["contract", "template", "none"],
    queryFn: () => api.fetchContractTemplate(id!),
    enabled: Boolean(id),
  });
}

export function useContractDocumentsList() {
  return useQuery({ queryKey: qk.list, queryFn: api.fetchContractDocuments });
}

export function useContractDocument(id: string | null) {
  return useQuery({
    queryKey: id ? qk.one(id) : ["contract", "document", "none"],
    queryFn: () => api.fetchContractDocument(id!),
    enabled: Boolean(id),
  });
}

export function useContract() {
  const qc = useQueryClient();

  const createContract = useMutation({
    mutationFn: api.createContractDocument,
    onSuccess: () => void qc.invalidateQueries({ queryKey: qk.list }),
  });

  const updateContract = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof api.updateContractDocument>[1] }) =>
      api.updateContractDocument(id, payload),
    onSuccess: (_d, v) => {
      void qc.invalidateQueries({ queryKey: qk.list });
      void qc.invalidateQueries({ queryKey: qk.one(v.id) });
    },
  });

  const sendContract = useMutation({
    mutationFn: ({ id, conversationId }: { id: string; conversationId: string }) =>
      api.sendContractDocument(id, conversationId),
    onSuccess: (_d, vars) => {
      void qc.invalidateQueries({ queryKey: qk.list });
      void qc.invalidateQueries({ queryKey: qk.one(vars.id) });
      void qc.invalidateQueries({ queryKey: ["chat"] });
    },
  });

  const acceptContract = useMutation({
    mutationFn: api.acceptContractDocument,
    onSuccess: (_d, id) => {
      void qc.invalidateQueries({ queryKey: qk.one(id) });
      void qc.invalidateQueries({ queryKey: qk.list });
      void qc.invalidateQueries({ queryKey: ["chat", "messages"] });
    },
  });

  const rejectContract = useMutation({
    mutationFn: api.rejectContractDocument,
    onSuccess: (_d, id) => {
      void qc.invalidateQueries({ queryKey: qk.one(id) });
      void qc.invalidateQueries({ queryKey: qk.list });
      void qc.invalidateQueries({ queryKey: ["chat", "messages"] });
    },
  });

  return {
    createContract,
    updateContract,
    sendContract,
    acceptContract,
    rejectContract,
  };
}
