"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/modules/contract/api";

export function usePayment() {
  const qc = useQueryClient();

  const payDeposit = useMutation({
    mutationFn: api.payDeposit,
    onSuccess: (_d, vars) => {
      if (vars.contractDocumentId) {
        void qc.invalidateQueries({ queryKey: ["contract", "document", vars.contractDocumentId] });
        void qc.invalidateQueries({ queryKey: ["contract", "documents"] });
      }
      if (vars.leaseContractId) {
        void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "chat" && q.queryKey[1] === "messages" });
        void qc.invalidateQueries({ queryKey: ["chat", "conversations"] });
      }
    },
  });

  return { payDeposit };
}
