export type TenantListItem = {
  id: string;
  name: string;
  status: "active" | "inactive" | "blocked";
  debt: boolean;
  room?: { id: string; room_number: string; status: string } | null;
  contractStatus?: string | null;
  paymentStatus?: "paid" | "unpaid" | null;
};

export type TenantDetail = {
  id: string;
  email?: string | null;
  phone?: string | null;
  status: "active" | "inactive" | "blocked";
  current_state: "dang_thue" | "da_roi_di";
  contracts: Array<unknown>;
};

export type TenantListFilter = {
  propertyId?: string;
  roomId?: string;
  status?: "active" | "inactive" | "blocked";
  debt?: boolean;
};

export type AssignTenantPayload = {
  roomId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
};


