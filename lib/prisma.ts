import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export interface ProjectSettingsData {
  gitlabProjectId: string;
  ollamaUrl: string;
  excludedLabels?: string;
  excludedSubstrings?: string;
  lastSelectedMilestoneId?: string | null;
  llmModel?: string | null;
  publishUrl?: string | null;
  publishUsername?: string | null;
  publishPassword?: string | null;
}

export class ProjectSettingsService {
  static async saveSettings(data: ProjectSettingsData) {
    return prisma.projectSettings.upsert({
      where: { id: 'main' },
      update: {
        gitlabProjectId: data.gitlabProjectId,
        ollamaUrl: data.ollamaUrl,
        excludedLabels: data.excludedLabels || '',
        excludedSubstrings: data.excludedSubstrings || '',
        lastSelectedMilestoneId:
          data.lastSelectedMilestoneId !== undefined ? data.lastSelectedMilestoneId : undefined,
        llmModel: data.llmModel !== undefined ? data.llmModel : undefined,
        publishUrl: data.publishUrl !== undefined ? data.publishUrl : undefined,
        publishUsername: data.publishUsername !== undefined ? data.publishUsername : undefined,
        publishPassword: data.publishPassword !== undefined ? data.publishPassword : undefined,
      },
      create: {
        id: 'main',
        gitlabProjectId: data.gitlabProjectId,
        ollamaUrl: data.ollamaUrl,
        excludedLabels: data.excludedLabels || '',
        excludedSubstrings: data.excludedSubstrings || '',
        lastSelectedMilestoneId: data.lastSelectedMilestoneId ?? null,
        llmModel: data.llmModel ?? null,
        publishUrl: data.publishUrl ?? null,
        publishUsername: data.publishUsername ?? null,
        publishPassword: data.publishPassword ?? null,
      },
    });
  }

  static async getSettings() {
    return prisma.projectSettings.findFirst({
      where: { id: 'main' },
    });
  }

  static async updateSettings(data: Partial<ProjectSettingsData>) {
    const existing = await this.getSettings();
    if (!existing) {
      throw new Error('Settings not found. Please save settings first.');
    }

    return prisma.projectSettings.update({
      where: { id: 'main' },
      data: {
        gitlabProjectId: data.gitlabProjectId ?? existing.gitlabProjectId,
        ollamaUrl: data.ollamaUrl ?? existing.ollamaUrl,
        excludedLabels: data.excludedLabels ?? existing.excludedLabels,
        excludedSubstrings: data.excludedSubstrings ?? existing.excludedSubstrings,
        lastSelectedMilestoneId:
          data.lastSelectedMilestoneId !== undefined
            ? data.lastSelectedMilestoneId
            : existing.lastSelectedMilestoneId,
        llmModel: data.llmModel !== undefined ? data.llmModel : existing.llmModel,
        publishUrl: data.publishUrl !== undefined ? data.publishUrl : existing.publishUrl,
        publishUsername:
          data.publishUsername !== undefined ? data.publishUsername : existing.publishUsername,
        publishPassword:
          data.publishPassword !== undefined ? data.publishPassword : existing.publishPassword,
      },
    });
  }

  static async clearAllSettings() {
    // Cascade removes milestones → MRs → release notes via Prisma relations
    await prisma.mergeRequest.deleteMany({});
    await prisma.releaseNotesVersion.deleteMany({});
    await prisma.releaseNotesDocument.deleteMany({});
    await prisma.milestone.deleteMany({});
    return prisma.projectSettings.deleteMany({});
  }
}

export { MilestoneService } from './services/milestone-service';
export { MergeRequestDbService } from './services/merge-request-service';
export { ReleaseNotesService } from './services/release-notes-service';
