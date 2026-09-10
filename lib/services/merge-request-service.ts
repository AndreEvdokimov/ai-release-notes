import { prisma } from '../prisma';

export interface MergeRequestSyncInput {
  milestoneId: string;
  gitlabIid: number;
  title: string;
  webUrl?: string | null;
  originalDescription?: string | null;
}

export class MergeRequestDbService {
  static async listByMilestone(milestoneId: string) {
    return prisma.mergeRequest.findMany({
      where: { milestoneId },
      orderBy: { gitlabIid: 'asc' },
    });
  }

  static async findById(id: string) {
    return prisma.mergeRequest.findUnique({ where: { id } });
  }

  static async upsertFromRemote(input: MergeRequestSyncInput) {
    const existing = await prisma.mergeRequest.findUnique({
      where: {
        milestoneId_gitlabIid: {
          milestoneId: input.milestoneId,
          gitlabIid: input.gitlabIid,
        },
      },
    });

    return prisma.mergeRequest.upsert({
      where: {
        milestoneId_gitlabIid: {
          milestoneId: input.milestoneId,
          gitlabIid: input.gitlabIid,
        },
      },
      create: {
        milestoneId: input.milestoneId,
        gitlabIid: input.gitlabIid,
        title: input.title,
        webUrl: input.webUrl ?? null,
        originalDescription: input.originalDescription ?? null,
        shortDescription: null,
        excluded: false,
      },
      update: {
        title: input.title,
        webUrl: input.webUrl ?? null,
        originalDescription: input.originalDescription ?? null,
        shortDescription: existing?.shortDescription ?? null,
        excluded: existing?.excluded ?? false,
      },
    });
  }

  static async updateShortDescription(id: string, shortDescription: string) {
    return prisma.mergeRequest.update({
      where: { id },
      data: { shortDescription },
    });
  }

  static async setExcluded(id: string, excluded: boolean) {
    return prisma.mergeRequest.update({
      where: { id },
      data: { excluded },
    });
  }

  static async listForProcessing(milestoneId: string) {
    return prisma.mergeRequest.findMany({
      where: { milestoneId, excluded: false },
      orderBy: { gitlabIid: 'asc' },
    });
  }
}
