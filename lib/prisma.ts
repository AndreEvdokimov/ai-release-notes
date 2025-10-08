import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Типы для удобства использования
export interface ProjectSettingsData {
  gitlabProjectId: string;
  ollamaUrl: string;
  excludedLabels?: string;
  excludedSubstrings?: string;
  excludedAuthors?: string;
  excludedAssignees?: string;
  excludedReviewers?: string;
  createdAfter?: string;
  createdBefore?: string;
  updatedAfter?: string;
  updatedBefore?: string;
  caseSensitive?: boolean;
  selectedMilestoneId?: number;
}

// Сервисные функции для работы с настройками проекта
export class ProjectSettingsService {
  static async saveSettings(data: ProjectSettingsData) {
    return await prisma.projectSettings.upsert({
      where: { id: 'main' }, // Используем фиксированный ID для единственной записи настроек
      update: {
        gitlabProjectId: data.gitlabProjectId,
        ollamaUrl: data.ollamaUrl,
        excludedLabels: data.excludedLabels || "",
        excludedSubstrings: data.excludedSubstrings || "",
        excludedAuthors: data.excludedAuthors || "",
        excludedAssignees: data.excludedAssignees || "",
        excludedReviewers: data.excludedReviewers || "",
        createdAfter: data.createdAfter || null,
        createdBefore: data.createdBefore || null,
        updatedAfter: data.updatedAfter || null,
        updatedBefore: data.updatedBefore || null,
        caseSensitive: data.caseSensitive ?? false,
        selectedMilestoneId: data.selectedMilestoneId,
      },
      create: {
        id: 'main',
        gitlabProjectId: data.gitlabProjectId,
        ollamaUrl: data.ollamaUrl,
        excludedLabels: data.excludedLabels || '',
        excludedSubstrings: data.excludedSubstrings || '',
        excludedAuthors: data.excludedAuthors || '',
        excludedAssignees: data.excludedAssignees || '',
        excludedReviewers: data.excludedReviewers || '',
        createdAfter: data.createdAfter || null,
        createdBefore: data.createdBefore || null,
        updatedAfter: data.updatedAfter || null,
        updatedBefore: data.updatedBefore || null,
        caseSensitive: data.caseSensitive ?? false,
        selectedMilestoneId: data.selectedMilestoneId,
      },
    });
  }

  static async getSettings() {
    return await prisma.projectSettings.findFirst({
      where: { id: 'main' },
    });
  }

  static async updateSettings(data: Partial<ProjectSettingsData>) {
    const existing = await this.getSettings();
    if (!existing) {
      throw new Error('Settings not found. Please save settings first.');
    }

    // Type assertion to handle potential schema mismatch
    const existingWithDefaults = existing as any;

    return await prisma.projectSettings.update({
      where: { id: 'main' },
      data: {
        gitlabProjectId: data.gitlabProjectId ?? existing.gitlabProjectId,
        ollamaUrl: data.ollamaUrl ?? existing.ollamaUrl,
        excludedLabels: data.excludedLabels ?? existing.excludedLabels,
        excludedSubstrings: data.excludedSubstrings ?? existing.excludedSubstrings,
        excludedAuthors: data.excludedAuthors ?? (existingWithDefaults.excludedAuthors || ""),
        excludedAssignees: data.excludedAssignees ?? (existingWithDefaults.excludedAssignees || ""),
        excludedReviewers: data.excludedReviewers ?? (existingWithDefaults.excludedReviewers || ""),
        createdAfter: data.createdAfter ?? existingWithDefaults.createdAfter,
        createdBefore: data.createdBefore ?? existingWithDefaults.createdBefore,
        updatedAfter: data.updatedAfter ?? existingWithDefaults.updatedAfter,
        updatedBefore: data.updatedBefore ?? existingWithDefaults.updatedBefore,
        caseSensitive: data.caseSensitive ?? (existingWithDefaults.caseSensitive ?? false),
        selectedMilestoneId: data.selectedMilestoneId ?? existing.selectedMilestoneId,
      },
    });
  }

  static async clearAllSettings() {
    return await prisma.projectSettings.deleteMany({});
  }
}
