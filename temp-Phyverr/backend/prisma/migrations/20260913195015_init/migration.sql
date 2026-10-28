/*
  Warnings:

  - The values [APPROVED,REVISION_REQUIRED] on the enum `ServiceApprovalStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ServiceApprovalStatus_new" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'AVAILABLE', 'REJECTED', 'PAUSED', 'SUSPENDED');
ALTER TABLE "public"."Service" ALTER COLUMN "approvalStatus" DROP DEFAULT;
ALTER TABLE "Service" ALTER COLUMN "approvalStatus" TYPE "ServiceApprovalStatus_new" USING ("approvalStatus"::text::"ServiceApprovalStatus_new");
ALTER TYPE "ServiceApprovalStatus" RENAME TO "ServiceApprovalStatus_old";
ALTER TYPE "ServiceApprovalStatus_new" RENAME TO "ServiceApprovalStatus";
DROP TYPE "public"."ServiceApprovalStatus_old";
ALTER TABLE "Service" ALTER COLUMN "approvalStatus" SET DEFAULT 'DRAFT';
COMMIT;
