"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProperty, getLandlordProperties } from "./api";

export function useLandlordProperties() {
  return useQuery({
    queryKey: ["landlord-properties"],
    queryFn: getLandlordProperties,
  });
}

export function useCreateProperty() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; address: string }) => createProperty(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["landlord-properties"] });
      qc.invalidateQueries({ queryKey: ["tree"] });
      void qc.invalidateQueries({ queryKey: ["activities"] });
    },
  });
}

