export type ContractTemplateRow = {
  id: string;
  name: string;
  created_at: string;
};

export type ContractTemplateDetail = {
  id: string;
  name: string;
  content: string;
};

export type ContractDocumentRow = {
  id: string;
  status: string;
  deposit_amount: number;
  deposit_paid: boolean;
  room: { id: string; name: string; property: { name: string } };
  tenant: { id: string; email: string | null; phone: string | null };
  updated_at: string;
};

export type ContractDocumentDetail = {
  id: string;
  status: string;
  content: string | null;
  file_url: string | null;
  deposit_amount: number;
  deposit_paid: boolean;
  room_id: string;
  tenant_id: string;
  start_date: string | null;
  end_date: string | null;
  landlord_name?: string;
  room: {
    id: string;
    name: string;
    base_price: number;
    address: string | null;
    property: { name: string; address: string };
  };
  tenant: { id: string; email: string | null; phone: string | null };
};
