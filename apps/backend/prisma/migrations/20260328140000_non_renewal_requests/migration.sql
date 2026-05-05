-- CreateEnum
CREATE TYPE "NonRenewalRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "ContractNonRenewalRequest" (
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

-- CreateIndex
CREATE INDEX "ContractNonRenewalRequest_contract_id_idx" ON "ContractNonRenewalRequest"("contract_id");

-- CreateIndex
CREATE INDEX "ContractNonRenewalRequest_status_idx" ON "ContractNonRenewalRequest"("status");

-- AddForeignKey
ALTER TABLE "ContractNonRenewalRequest" ADD CONSTRAINT "ContractNonRenewalRequest_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "Contract"("id") ON DELETE CASCADE ON UPDATE CASCADE;
