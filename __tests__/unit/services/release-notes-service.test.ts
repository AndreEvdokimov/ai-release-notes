import { prisma } from '../../../lib/prisma';
import { ReleaseNotesService } from '../../../lib/services/release-notes-service';

jest.mock('../../../lib/prisma', () => ({
  prisma: {
    releaseNotesDocument: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    releaseNotesVersion: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}));

const mockPrisma = jest.mocked(prisma);

describe('ReleaseNotesService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates document and generated version on first generate', async () => {
    const version = {
      id: 'v1',
      markdown: '# RN',
      source: 'generated',
      createdAt: new Date(),
    };
    const document = { id: 'd1', milestoneId: 'm1', currentVersionId: 'v1' };

    mockPrisma.releaseNotesDocument.findUnique.mockResolvedValue(null);
    mockPrisma.$transaction.mockImplementation(async (fn: any) => {
      const tx = {
        releaseNotesDocument: {
          create: jest.fn().mockResolvedValue({ id: 'd1', milestoneId: 'm1' }),
          update: jest.fn().mockResolvedValue(document),
        },
        releaseNotesVersion: {
          create: jest.fn().mockResolvedValue(version),
        },
      };
      return fn(tx);
    });

    const result = await ReleaseNotesService.addVersion('m1', '# RN', 'generated');

    expect(result.version.source).toBe('generated');
    expect(result.document.currentVersionId).toBe('v1');
  });

  it('appends edited version and updates current', async () => {
    mockPrisma.releaseNotesDocument.findUnique.mockResolvedValue({
      id: 'd1',
      milestoneId: 'm1',
      currentVersionId: 'v1',
    } as any);

    const version = { id: 'v2', markdown: '# Edited', source: 'edited', createdAt: new Date() };
    mockPrisma.$transaction.mockImplementation(async (fn: any) => {
      const tx = {
        releaseNotesDocument: {
          update: jest.fn().mockResolvedValue({
            id: 'd1',
            milestoneId: 'm1',
            currentVersionId: 'v2',
          }),
        },
        releaseNotesVersion: {
          create: jest.fn().mockResolvedValue(version),
        },
      };
      return fn(tx);
    });

    const result = await ReleaseNotesService.addVersion('m1', '# Edited', 'edited');

    expect(result.version.id).toBe('v2');
    expect(result.version.source).toBe('edited');
  });

  it('lists versions for a milestone document', async () => {
    mockPrisma.releaseNotesDocument.findUnique.mockResolvedValue({ id: 'd1' } as any);
    const versions = [
      { id: 'v2', source: 'edited', createdAt: new Date(), markdown: 'b' },
      { id: 'v1', source: 'generated', createdAt: new Date(), markdown: 'a' },
    ];
    mockPrisma.releaseNotesVersion.findMany.mockResolvedValue(versions as any);

    const result = await ReleaseNotesService.listVersions('m1');

    expect(result).toEqual(versions);
    expect(mockPrisma.releaseNotesVersion.findMany).toHaveBeenCalledWith({
      where: { documentId: 'd1' },
      orderBy: { createdAt: 'desc' },
    });
  });

  it('restores a previous version by switching currentVersionId', async () => {
    mockPrisma.releaseNotesDocument.findUnique.mockResolvedValue({
      id: 'd1',
      milestoneId: 'm1',
      currentVersionId: 'v2',
    } as any);
    mockPrisma.releaseNotesVersion.findUnique.mockResolvedValue({
      id: 'v1',
      documentId: 'd1',
      markdown: 'old',
      source: 'generated',
    } as any);
    mockPrisma.releaseNotesDocument.update.mockResolvedValue({
      id: 'd1',
      currentVersionId: 'v1',
    } as any);

    const result = await ReleaseNotesService.restoreVersion('m1', 'v1');

    expect(mockPrisma.releaseNotesDocument.update).toHaveBeenCalledWith({
      where: { id: 'd1' },
      data: { currentVersionId: 'v1' },
    });
    expect(result.currentVersionId).toBe('v1');
  });
});
