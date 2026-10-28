-- CreateTable
CREATE TABLE "ClientLocation" (
    "id" TEXT NOT NULL,
    "clientProfileId" TEXT NOT NULL,
    "locationName" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "postalCode" TEXT,
    "country" TEXT DEFAULT 'India',
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ClientLocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClientLocation_clientProfileId_key" ON "ClientLocation"("clientProfileId");

-- CreateIndex
CREATE INDEX "ClientLocation_latitude_longitude_idx" ON "ClientLocation"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "ClientLocation_city_idx" ON "ClientLocation"("city");

-- CreateIndex
CREATE INDEX "ClientLocation_state_idx" ON "ClientLocation"("state");

-- CreateIndex
CREATE INDEX "ClientLocation_postalCode_idx" ON "ClientLocation"("postalCode");

-- AddForeignKey
ALTER TABLE "ClientLocation" ADD CONSTRAINT "ClientLocation_clientProfileId_fkey" FOREIGN KEY ("clientProfileId") REFERENCES "ClientProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
