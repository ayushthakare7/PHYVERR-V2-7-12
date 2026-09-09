/*
  Warnings:

  - You are about to drop the column `deliveryDays` on the `ServicePackage` table. All the data in the column will be lost.
  - Added the required column `deliveryTime` to the `ServicePackage` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "DeliveryTimeUnit" AS ENUM ('HOURS', 'DAYS', 'WEEKS');

-- AlterTable
ALTER TABLE "ServicePackage" DROP COLUMN "deliveryDays",
ADD COLUMN     "deliveryTime" INTEGER NOT NULL,
ADD COLUMN     "deliveryTimeUnit" "DeliveryTimeUnit" NOT NULL DEFAULT 'DAYS';
