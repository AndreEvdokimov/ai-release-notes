import { prisma } from '../prisma';

export interface MilestoneSyncInput {
  projectSettingsId: string;
  gitlabId: number;
  title: string;
  state?: string | null;
}

export class MilestoneService {
  static async listByProject(projectSettingsId: string) {
    return prisma.milestone.findMany({
      where: { projectSettingsId },
      orderBy: { gitlabId: 'desc' },
    });
  }

  static async findById(id: string) {
    return prisma.milestone.findUnique({ where: { id } });
  }

  static async upsertFromRemote(input: MilestoneSyncInput) {
    return prisma.milestone.upsert({
      where: {
        projectSettingsId_gitlabId: {
          projectSettingsId: input.projectSettingsId,
          gitlabId: input.gitlabId,
        },
      },
      create: {
        projectSettingsId: input.projectSettingsId,
        gitlabId: input.gitlabId,
        title: input.title,
        state: input.state ?? null,
      },
      update: {
        title: input.title,
        state: input.state ?? null,
      },
    });
  }

  static async setLastSelected(milestoneId: string) {
    return prisma.projectSettings.update({
      where: { id: 'main' },
      data: { lastSelectedMilestoneId: milestoneId },
    });
  }
}
