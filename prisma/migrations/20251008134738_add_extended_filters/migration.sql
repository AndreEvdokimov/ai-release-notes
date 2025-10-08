-- AlterTable
ALTER TABLE "project_settings" ADD COLUMN "caseSensitive" BOOLEAN DEFAULT false;
ALTER TABLE "project_settings" ADD COLUMN "createdAfter" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "createdBefore" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "excludedAssignees" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "excludedAuthors" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "excludedReviewers" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "updatedAfter" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "updatedBefore" TEXT;
