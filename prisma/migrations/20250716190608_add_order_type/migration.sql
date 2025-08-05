-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('REGULAR', 'SAMPLE');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "orderType" "OrderType" NOT NULL DEFAULT 'REGULAR';

-- CreateIndex
CREATE INDEX "Order_orderType_idx" ON "Order"("orderType");
