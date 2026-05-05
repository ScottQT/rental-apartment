export type ContractPlaceholderContext = {
  landlord_name?: string;
  tenant_name?: string;
  tenant_id_number?: string;
  room_address?: string;
  room_name?: string;
  price?: string;
  deposit?: string;
  start_date?: string;
  end_date?: string;
  rent_due_day?: string;
};

/** Giữ tương thích với chỗ gọi cũ (3 field). */
export function resolveContractPlaceholders(
  html: string | null,
  ctx: ContractPlaceholderContext | { tenantLabel: string; roomLabel: string; priceLabel: string },
): string {
  if (!html?.trim()) return "";

  const c: ContractPlaceholderContext =
    "tenantLabel" in ctx
      ? {
          tenant_name: ctx.tenantLabel,
          room_name: ctx.roomLabel,
          price: ctx.priceLabel,
        }
      : ctx;

  const map: Record<string, string> = {
    landlord_name: c.landlord_name ?? "—",
    tenant_name: c.tenant_name ?? "—",
    tenant_id_number: c.tenant_id_number ?? "…………",
    room_address: c.room_address ?? "—",
    room_name: c.room_name ?? "—",
    price: c.price ?? "—",
    deposit: c.deposit ?? "—",
    start_date: c.start_date ?? "—",
    end_date: c.end_date ?? "—",
    rent_due_day: c.rent_due_day ?? "05",
  };

  return html.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (full, key: string) => {
    const k = key.toLowerCase();
    if (k in map) return map[k as keyof typeof map];
    return full;
  });
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)} VNĐ`;
}

export function formatDateVi(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  } catch {
    return "—";
  }
}

export function buildRoomAddressLine(doc: {
  room: {
    name: string;
    address: string | null;
    property: { name: string; address: string };
  };
}): string {
  const parts = [
    doc.room.address?.trim(),
    doc.room.property.address?.trim(),
    doc.room.property.name?.trim(),
    doc.room.name?.trim(),
  ].filter(Boolean);
  return parts.length ? [...new Set(parts)].join(", ") : "—";
}
