-- Đồng bộ cột Contract với schema Prisma (DB cũ thường thiếu sau khi thêm deposit_*).
ALTER TABLE "Contract" ADD COLUMN IF NOT EXISTS "deposit_paid" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Contract" ADD COLUMN IF NOT EXISTS "deposit_refunded" INTEGER DEFAULT 0;
