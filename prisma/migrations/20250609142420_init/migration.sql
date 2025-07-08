-- CreateTable
CREATE TABLE "project_settings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gitlabProjectId" TEXT NOT NULL,
    "ollamaUrl" TEXT NOT NULL,
    "excludedLabels" TEXT,
    "excludedSubstrings" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
