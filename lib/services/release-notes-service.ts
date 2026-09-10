import { prisma } from '../prisma';

export type ReleaseNotesVersionSource = 'generated' | 'edited';

export class ReleaseNotesService {
  static async getCurrent(milestoneId: string) {
    const document = await prisma.releaseNotesDocument.findUnique({
      where: { milestoneId },
    });

    if (!document) {
      return null;
    }

    const currentVersion = document.currentVersionId
      ? await prisma.releaseNotesVersion.findUnique({
          where: { id: document.currentVersionId },
        })
      : null;

    return { document, currentVersion };
  }

  static async addVersion(
    milestoneId: string,
    markdown: string,
    source: ReleaseNotesVersionSource
  ) {
    const existing = await prisma.releaseNotesDocument.findUnique({
      where: { milestoneId },
    });

    return prisma.$transaction(async (tx) => {
      let document = existing;

      if (!document) {
        document = await tx.releaseNotesDocument.create({
          data: { milestoneId },
        });
      }

      const version = await tx.releaseNotesVersion.create({
        data: {
          documentId: document.id,
          markdown,
          source,
        },
      });

      const updatedDocument = await tx.releaseNotesDocument.update({
        where: { id: document.id },
        data: { currentVersionId: version.id },
      });

      return { document: updatedDocument, version };
    });
  }

  static async listVersions(milestoneId: string) {
    const document = await prisma.releaseNotesDocument.findUnique({
      where: { milestoneId },
    });

    if (!document) {
      return [];
    }

    return prisma.releaseNotesVersion.findMany({
      where: { documentId: document.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async restoreVersion(milestoneId: string, versionId: string) {
    const document = await prisma.releaseNotesDocument.findUnique({
      where: { milestoneId },
    });

    if (!document) {
      throw new Error('Release notes document not found');
    }

    const version = await prisma.releaseNotesVersion.findUnique({
      where: { id: versionId },
    });

    if (!version || version.documentId !== document.id) {
      throw new Error('Release notes version not found');
    }

    return prisma.releaseNotesDocument.update({
      where: { id: document.id },
      data: { currentVersionId: versionId },
    });
  }
}
