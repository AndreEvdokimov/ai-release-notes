-- AlterTable
ALTER TABLE "project_settings" ADD COLUMN "lastSelectedMilestoneId" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "llmModel" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "publishPassword" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "publishUrl" TEXT;
ALTER TABLE "project_settings" ADD COLUMN "publishUsername" TEXT;

-- CreateTable
CREATE TABLE "milestones" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gitlabId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "state" TEXT,
    "projectSettingsId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "milestones_projectSettingsId_fkey" FOREIGN KEY ("projectSettingsId") REFERENCES "project_settings" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "merge_requests" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gitlabIid" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "webUrl" TEXT,
    "originalDescription" TEXT,
    "shortDescription" TEXT,
    "excluded" BOOLEAN NOT NULL DEFAULT false,
    "milestoneId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "merge_requests_milestoneId_fkey" FOREIGN KEY ("milestoneId") REFERENCES "milestones" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "release_notes_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "milestoneId" TEXT NOT NULL,
    "currentVersionId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "release_notes_documents_milestoneId_fkey" FOREIGN KEY ("milestoneId") REFERENCES "milestones" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "release_notes_versions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "documentId" TEXT NOT NULL,
    "markdown" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "release_notes_versions_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "release_notes_documents" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "milestones_projectSettingsId_gitlabId_key" ON "milestones"("projectSettingsId", "gitlabId");

-- CreateIndex
CREATE UNIQUE INDEX "merge_requests_milestoneId_gitlabIid_key" ON "merge_requests"("milestoneId", "gitlabIid");

-- CreateIndex
CREATE UNIQUE INDEX "release_notes_documents_milestoneId_key" ON "release_notes_documents"("milestoneId");
