-- Lease contract deposit (after offer accepted) + link Offer -> Contract
ALTER TABLE "Contract" ADD COLUMN "deposit_paid" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "Offer" ADD COLUMN "lease_contract_id" TEXT;

CREATE UNIQUE INDEX "Offer_lease_contract_id_key" ON "Offer"("lease_contract_id");

CREATE TABLE "ContractLeaseDeposit" (
    "id" TEXT NOT NULL,
    "contract_id" TEXT NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "status" "PaymentStatus" NOT NULL,
    "amount" INTEGER NOT NULL,
    "external_ref" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractLeaseDeposit_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ContractLeaseDeposit_contract_id_idx" ON "ContractLeaseDeposit"("contract_id");

ALTER TABLE "Offer" ADD CONSTRAINT "Offer_lease_contract_id_fkey" FOREIGN KEY ("lease_contract_id") REFERENCES "Contract"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ContractLeaseDeposit" ADD CONSTRAINT "ContractLeaseDeposit_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
