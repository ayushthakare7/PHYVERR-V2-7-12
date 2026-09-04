/*
  Warnings:

  - You are about to drop the column `addressLine1` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `addressLine2` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `city` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `latitude` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `locationName` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `longitude` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `postalCode` on the `Service` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `Service` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Service" DROP COLUMN "addressLine1",
DROP COLUMN "addressLine2",
DROP COLUMN "city",
DROP COLUMN "country",
DROP COLUMN "latitude",
DROP COLUMN "locationName",
DROP COLUMN "longitude",
DROP COLUMN "postalCode",
DROP COLUMN "state";

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "locationName" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "postalCode" TEXT,
    "country" TEXT DEFAULT 'India',
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "serviceRadiusKm" DECIMAL(8,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Location_serviceId_key" ON "Location"("serviceId");

-- CreateIndex
CREATE INDEX "Location_latitude_longitude_idx" ON "Location"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "Location_city_idx" ON "Location"("city");

-- CreateIndex
CREATE INDEX "Location_state_idx" ON "Location"("state");

-- CreateIndex
CREATE INDEX "Location_postalCode_idx" ON "Location"("postalCode");

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;
