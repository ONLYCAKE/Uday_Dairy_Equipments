-- CreateEnum
CREATE TYPE "CustomerLifecycle" AS ENUM ('ACTIVE', 'INACTIVE', 'ARCHIVED');

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "archivedAt" TIMESTAMP(3),
ADD COLUMN     "archivedReason" TEXT,
ADD COLUMN     "lifecycleStatus" "CustomerLifecycle" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "mergedIntoId" TEXT;

-- AlterTable
ALTER TABLE "SalePayment" ADD COLUMN     "idempotencyKey" TEXT,
ADD COLUMN     "reversedPaymentId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "SalePayment_idempotencyKey_key" ON "SalePayment"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "SalePayment_reversedPaymentId_key" ON "SalePayment"("reversedPaymentId");

