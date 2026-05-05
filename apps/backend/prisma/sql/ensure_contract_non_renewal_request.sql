-- Idempotent: chỉ bổ sung enum + bảng non-renewal nếu thiếu (tránh lỗi tenant-home khi chưa migrate).

DO $$ BEGIN
  CREATE TYPE "NonRenewalRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "ContractNonRenewalRequest" (
    "id" TEXT NOT NULL,
    "contract_id" TEXT NOT NULL,
    "tenant_message" TEXT,
    "status" "NonRenewalRequestStatus" NOT NULL DEFAULT 'PENDING',
    "landlord_note" TEXT,
    "responded_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContractNonRenewalRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ContractNonRenewalRequest_contract_id_idx" ON "ContractNonRenewalRequest"("contract_id");
CREATE INDEX IF NOT EXISTS "ContractNonRenewalRequest_status_idx" ON "ContractNonRenewalRequest"("status");

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ContractNonRenewalRequest_contract_id_fkey'
  ) THEN
    ALTER TABLE "ContractNonRenewalRequest"
      ADD CONSTRAINT "ContractNonRenewalRequest_contract_id_fkey"
      FOREIGN KEY ("contract_id") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
