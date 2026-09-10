import { prisma } from '../../../lib/prisma';
import { MergeRequestDbService } from '../../../lib/services/merge-request-service';

jest.mock('../../../lib/prisma', () => ({
  prisma: {
    mergeRequest: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(prisma);

describe('MergeRequestDbService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists merge requests from database for a milestone', async () => {
    const mrs = [{ id: 'mr1', gitlabIid: 1, title: 'Feat', excluded: false, milestoneId: 'm1' }];
    mockPrisma.mergeRequest.findMany.mockResolvedValue(mrs as any);

    const result = await MergeRequestDbService.listByMilestone('m1');

    expect(result).toEqual(mrs);
    expect(mockPrisma.mergeRequest.findMany).toHaveBeenCalledWith({
      where: { milestoneId: 'm1' },
      orderBy: { gitlabIid: 'asc' },
    });
  });

  it('sync upsert preserves excluded and existing shortDescription', async () => {
    mockPrisma.mergeRequest.findUnique.mockResolvedValue({
      id: 'mr1',
      excluded: true,
      shortDescription: 'kept short',
      title: 'Old',
      originalDescription: 'old desc',
    } as any);
    mockPrisma.mergeRequest.upsert.mockResolvedValue({
      id: 'mr1',
      gitlabIid: 5,
      title: 'New title',
      shortDescription: 'kept short',
      excluded: true,
    } as any);

    await MergeRequestDbService.upsertFromRemote({
      milestoneId: 'm1',
      gitlabIid: 5,
      title: 'New title',
      webUrl: 'https://gitlab.example/mr/5',
      originalDescription: 'new original',
    });

    expect(mockPrisma.mergeRequest.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({
          title: 'New title',
          originalDescription: 'new original',
          webUrl: 'https://gitlab.example/mr/5',
          shortDescription: 'kept short',
          excluded: true,
        }),
      })
    );
  });

  it('sets shortDescription only when empty on sync create path', async () => {
    mockPrisma.mergeRequest.findUnique.mockResolvedValue(null);
    mockPrisma.mergeRequest.upsert.mockResolvedValue({ id: 'mr2' } as any);

    await MergeRequestDbService.upsertFromRemote({
      milestoneId: 'm1',
      gitlabIid: 6,
      title: 'New MR',
      webUrl: null,
      originalDescription: 'desc',
    });

    expect(mockPrisma.mergeRequest.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          shortDescription: null,
          excluded: false,
        }),
      })
    );
  });

  it('updates short description manually', async () => {
    mockPrisma.mergeRequest.update.mockResolvedValue({
      id: 'mr1',
      shortDescription: 'edited',
    } as any);

    await MergeRequestDbService.updateShortDescription('mr1', 'edited');

    expect(mockPrisma.mergeRequest.update).toHaveBeenCalledWith({
      where: { id: 'mr1' },
      data: { shortDescription: 'edited' },
    });
  });

  it('sets excluded flag', async () => {
    mockPrisma.mergeRequest.update.mockResolvedValue({ id: 'mr1', excluded: true } as any);

    await MergeRequestDbService.setExcluded('mr1', true);

    expect(mockPrisma.mergeRequest.update).toHaveBeenCalledWith({
      where: { id: 'mr1' },
      data: { excluded: true },
    });
  });
});
