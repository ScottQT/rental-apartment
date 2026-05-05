"use client";

import React from "react";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Modal } from "@/components/common/modal";
import { FormField } from "@/components/common/form-field";
import type { AssignTenantPayload } from "../types";

const schema = z.object({
  roomId: z.string().min(1),
  tenantId: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  depositAmount: z.coerce.number().min(0),
});

export function AssignTenantModal({
  open,
  onClose,
  onSubmit,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: AssignTenantPayload) => void;
  loading?: boolean;
}) {
  const t = useTranslations("Tenant");
  const [form, setForm] = React.useState<AssignTenantPayload>({
    roomId: "",
    tenantId: "",
    startDate: "",
    endDate: "",
    depositAmount: 0,
  });
  const [error, setError] = React.useState<string>("");

  return (
    <Modal open={open} title={t("assignModalTitle")} onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const parsed = schema.safeParse(form);
          if (!parsed.success) {
            setError(t("invalidForm"));
            return;
          }
          setError("");
          onSubmit(parsed.data);
        }}
      >
        <FormField label={t("roomId")}>
          <input
            className="w-full rounded border p-2 text-sm"
            value={form.roomId}
            onChange={(e) => setForm({ ...form, roomId: e.target.value })}
          />
        </FormField>
        <FormField label={t("tenantId")}>
          <input
            className="w-full rounded border p-2 text-sm"
            value={form.tenantId}
            onChange={(e) => setForm({ ...form, tenantId: e.target.value })}
          />
        </FormField>
        <div className="grid grid-cols-2 gap-2">
          <FormField label={t("startDate")}>
            <input
              type="date"
              className="w-full rounded border p-2 text-sm"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </FormField>
          <FormField label={t("endDate")}>
            <input
              type="date"
              className="w-full rounded border p-2 text-sm"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </FormField>
        </div>
        <FormField label={t("depositAmount")}>
          <input
            type="number"
            className="w-full rounded border p-2 text-sm"
            value={form.depositAmount}
            onChange={(e) => setForm({ ...form, depositAmount: Number(e.target.value) })}
          />
        </FormField>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button disabled={loading} className="rounded bg-blue-600 px-3 py-2 text-sm text-white">
          {loading ? t("assigning") : t("assign")}
        </button>
      </form>
    </Modal>
  );
}
