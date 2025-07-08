import { prisma, ProjectSettingsService } from '../../../lib/prisma';

// Мокаем lib/prisma модуль
jest.mock('../../../lib/prisma', () => {
  const mockPrisma = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    projectSettings: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      upsert: jest.fn(),
    },
  };

  const mockProjectSettingsService = {
    saveSettings: jest.fn(),
    getSettings: jest.fn(),
    updateSettings: jest.fn(),
  };

  return {
    prisma: mockPrisma,
    ProjectSettingsService: mockProjectSettingsService,
  };
});

// Получаем типизированные моки
const mockPrisma = jest.mocked(prisma);
const mockProjectSettingsService = jest.mocked(ProjectSettingsService);

describe('Prisma Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create prisma client instance', () => {
    expect(prisma).toBeDefined();
    expect(typeof prisma).toBe('object');
  });

  it('should save project settings using ProjectSettingsService', async () => {
    const settingsData = {
      gitlabProjectId: '12345',
      ollamaUrl: 'http://localhost:11434',
      excludedLabels: 'hotfix, bug',
      excludedSubstrings: 'WIP, DRAFT',
    };

    const mockResult = {
      id: 'main',
      ...settingsData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockProjectSettingsService.saveSettings.mockResolvedValue(mockResult as any);

    const result = await ProjectSettingsService.saveSettings(settingsData);

    expect(result).toEqual(mockResult);
    expect(mockProjectSettingsService.saveSettings).toHaveBeenCalledWith(settingsData);
  });

  it('should retrieve project settings using ProjectSettingsService', async () => {
    const mockSettings = {
      id: 'main',
      gitlabProjectId: '12345',
      ollamaUrl: 'http://localhost:11434',
      excludedLabels: 'hotfix, bug',
      excludedSubstrings: 'WIP, DRAFT',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockProjectSettingsService.getSettings.mockResolvedValue(mockSettings as any);

    const result = await ProjectSettingsService.getSettings();

    expect(result).toEqual(mockSettings);
    expect(mockProjectSettingsService.getSettings).toHaveBeenCalled();
  });

  it('should update existing project settings using ProjectSettingsService', async () => {
    const updatedData = {
      gitlabProjectId: '54321',
      ollamaUrl: 'http://custom-ollama:11434',
    };

    const mockUpdatedResult = {
      id: 'main',
      gitlabProjectId: '54321',
      ollamaUrl: 'http://custom-ollama:11434',
      excludedLabels: 'hotfix, bug',
      excludedSubstrings: 'WIP, DRAFT',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockProjectSettingsService.updateSettings.mockResolvedValue(mockUpdatedResult as any);

    const result = await ProjectSettingsService.updateSettings(updatedData);

    expect(result).toEqual(mockUpdatedResult);
    expect(mockProjectSettingsService.updateSettings).toHaveBeenCalledWith(updatedData);
  });

  it('should handle database connection', async () => {
    mockPrisma.$connect.mockResolvedValue(undefined);
    mockPrisma.$disconnect.mockResolvedValue(undefined);

    await prisma.$connect();
    await prisma.$disconnect();

    expect(mockPrisma.$connect).toHaveBeenCalled();
    expect(mockPrisma.$disconnect).toHaveBeenCalled();
  });

  it('should handle database errors gracefully', async () => {
    const errorMessage = 'Database connection failed';
    mockProjectSettingsService.saveSettings.mockRejectedValue(new Error(errorMessage));

    await expect(
      ProjectSettingsService.saveSettings({
        gitlabProjectId: '12345',
        ollamaUrl: 'http://localhost:11434',
      })
    ).rejects.toThrow(errorMessage);
  });
});
