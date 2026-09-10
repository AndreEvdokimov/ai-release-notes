import { prisma } from '../../../lib/prisma';
import { MilestoneService } from '../../../lib/services/milestone-service';

jest.mock('../../../lib/prisma', () => ({
  prisma: {
    milestone: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    projectSettings: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const mockPrisma = jest.mocked(prisma);

describe('MilestoneService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('lists milestones from database for project settings', async () => {
    const milestones = [
      { id: 'm1', gitlabId: 1, title: 'v1.0', state: 'active', projectSettingsId: 'main' },
    ];
    mockPrisma.milestone.findMany.mockResolvedValue(milestones as any);

    const result = await MilestoneService.listByProject('main');

    expect(result).toEqual(milestones);
    expect(mockPrisma.milestone.findMany).toHaveBeenCalledWith({
      where: { projectSettingsId: 'main' },
      orderBy: { gitlabId: 'desc' },
    });
  });

  it('upserts milestone from sync payload without wiping id', async () => {
    const upserted = {
      id: 'm1',
      gitlabId: 10,
      title: 'Release 1',
      state: 'active',
      projectSettingsId: 'main',
    };
    mockPrisma.milestone.upsert.mockResolvedValue(upserted as any);

    const result = await MilestoneService.upsertFromRemote({
      projectSettingsId: 'main',
      gitlabId: 10,
      title: 'Release 1',
      state: 'active',
    });

    expect(result).toEqual(upserted);
    expect(mockPrisma.milestone.upsert).toHaveBeenCalledWith({
      where: {
        projectSettingsId_gitlabId: { projectSettingsId: 'main', gitlabId: 10 },
      },
      create: {
        projectSettingsId: 'main',
        gitlabId: 10,
        title: 'Release 1',
        state: 'active',
      },
      update: {
        title: 'Release 1',
        state: 'active',
      },
    });
  });

  it('persists last selected milestone id', async () => {
    mockPrisma.projectSettings.update.mockResolvedValue({
      id: 'main',
      lastSelectedMilestoneId: 'm1',
    } as any);

    await MilestoneService.setLastSelected('m1');

    expect(mockPrisma.projectSettings.update).toHaveBeenCalledWith({
      where: { id: 'main' },
      data: { lastSelectedMilestoneId: 'm1' },
    });
  });
});
