import { PrismaClient } from '@prisma/client';
import { ProjectSettingsService } from '../../lib/prisma';

describe('Setup Page Integration Tests', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    // Используем тестовую базу данных
    process.env.DATABASE_URL = 'file:./test.db';
    prisma = new PrismaClient();

    // Создаем таблицу для тестов, если не существует (используем snake_case как ожидает Prisma)
    try {
      await prisma.$executeRaw`DROP TABLE IF EXISTS project_settings;`;

      await prisma.$executeRaw`
        CREATE TABLE IF NOT EXISTS project_settings (
          id TEXT PRIMARY KEY,
          gitlabProjectId TEXT NOT NULL,
          ollamaUrl TEXT NOT NULL,
          excludedLabels TEXT,
          excludedSubstrings TEXT,
          lastSelectedMilestoneId TEXT,
          llmModel TEXT,
          publishUrl TEXT,
          publishUsername TEXT,
          publishPassword TEXT,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
          updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `;

      // Очищаем существующие данные
      await prisma.projectSettings.deleteMany();
    } catch (error) {
      console.log('Database setup error:', error);
      // Если не удалось создать таблицу через Prisma, используем raw SQL
      try {
        await prisma.$executeRaw`DELETE FROM project_settings WHERE 1=1`;
      } catch (deleteError) {
        console.log('Table might not exist yet:', deleteError);
      }
    }
  });

  afterAll(async () => {
    // Очищаем тестовую базу данных
    try {
      await prisma.projectSettings.deleteMany();
    } catch (error) {
      console.log('Cleanup error:', error);
    }
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Очищаем таблицу перед каждым тестом
    try {
      await prisma.projectSettings.deleteMany();
    } catch (error) {
      console.log('BeforeEach cleanup error:', error);
    }
  });

  describe('ProjectSettingsService Integration', () => {
    it('should save and retrieve settings correctly', async () => {
      // Arrange
      const testSettings = {
        gitlabProjectId: 'test-project-123',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: 'draft,wip',
        excludedSubstrings: 'test,temp',
      };

      // Act: Сохраняем настройки
      const savedSettings = await ProjectSettingsService.saveSettings(testSettings);

      // Assert: Проверяем сохранение
      expect(savedSettings).toMatchObject({
        id: 'main',
        gitlabProjectId: testSettings.gitlabProjectId,
        ollamaUrl: testSettings.ollamaUrl,
        excludedLabels: testSettings.excludedLabels,
        excludedSubstrings: testSettings.excludedSubstrings,
      });
      expect(savedSettings.createdAt).toBeInstanceOf(Date);
      expect(savedSettings.updatedAt).toBeInstanceOf(Date);

      // Act: Получаем настройки
      const retrievedSettings = await ProjectSettingsService.getSettings();

      // Assert: Проверяем получение
      expect(retrievedSettings).toMatchObject(testSettings);
    });

    it('should update existing settings using upsert', async () => {
      // Arrange: Создаем первоначальные настройки
      const initialSettings = {
        gitlabProjectId: 'project-1',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: 'draft',
        excludedSubstrings: 'test',
      };

      await ProjectSettingsService.saveSettings(initialSettings);

      // Act: Обновляем настройки
      const updatedSettings = {
        gitlabProjectId: 'project-2',
        ollamaUrl: 'http://localhost:8080',
        excludedLabels: 'draft,wip',
        excludedSubstrings: 'test,temp',
      };

      const result = await ProjectSettingsService.saveSettings(updatedSettings);

      // Assert: Проверяем, что настройки обновились
      expect(result.gitlabProjectId).toBe(updatedSettings.gitlabProjectId);
      expect(result.ollamaUrl).toBe(updatedSettings.ollamaUrl);
      expect(result.excludedLabels).toBe(updatedSettings.excludedLabels);
      expect(result.excludedSubstrings).toBe(updatedSettings.excludedSubstrings);

      // Assert: Проверяем, что ID остался тот же (upsert)
      expect(result.id).toBe('main');

      // Assert: Проверяем, что в базе только одна запись
      const allSettings = await prisma.projectSettings.findMany();
      expect(allSettings).toHaveLength(1);
    });

    it('should return null when no settings exist', async () => {
      // Act
      const settings = await ProjectSettingsService.getSettings();

      // Assert
      expect(settings).toBeNull();
    });

    it('should handle partial updates correctly', async () => {
      // Arrange: Создаем первоначальные настройки
      const initialSettings = {
        gitlabProjectId: 'project-1',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: 'draft',
        excludedSubstrings: 'test',
      };

      await ProjectSettingsService.saveSettings(initialSettings);

      // Act: Частичное обновление
      const partialUpdate = {
        gitlabProjectId: 'updated-project',
        excludedLabels: 'draft,wip,blocked',
      };

      const updatedSettings = await ProjectSettingsService.updateSettings(partialUpdate);

      // Assert: Проверяем, что обновились только указанные поля
      expect(updatedSettings.gitlabProjectId).toBe(partialUpdate.gitlabProjectId);
      expect(updatedSettings.excludedLabels).toBe(partialUpdate.excludedLabels);
      // Неизмененные поля должны остаться прежними
      expect(updatedSettings.ollamaUrl).toBe(initialSettings.ollamaUrl);
      expect(updatedSettings.excludedSubstrings).toBe(initialSettings.excludedSubstrings);
    });

    it('should throw error when trying to update non-existent settings', async () => {
      // Act & Assert
      await expect(
        ProjectSettingsService.updateSettings({ gitlabProjectId: 'test' })
      ).rejects.toThrow('Settings not found. Please save settings first.');
    });

    it('should handle empty strings correctly', async () => {
      // Arrange
      const settingsWithEmptyStrings = {
        gitlabProjectId: 'test-project',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: '',
        excludedSubstrings: '',
      };

      // Act
      const savedSettings = await ProjectSettingsService.saveSettings(settingsWithEmptyStrings);

      // Assert
      expect(savedSettings.excludedLabels).toBe('');
      expect(savedSettings.excludedSubstrings).toBe('');

      // Act: Получаем настройки
      const retrievedSettings = await ProjectSettingsService.getSettings();

      // Assert
      expect(retrievedSettings?.excludedLabels).toBe('');
      expect(retrievedSettings?.excludedSubstrings).toBe('');
    });
  });

  describe('Database Connection and Migration', () => {
    it('should connect to database successfully', async () => {
      // Act & Assert: Проверяем подключение
      await expect(prisma.$queryRaw`SELECT 1`).resolves.toBeDefined();
    });

    it('should have ProjectSettings table with correct structure', async () => {
      // Act: Проверяем структуру таблицы
      const tableInfo = await prisma.$queryRaw`PRAGMA table_info(project_settings)`;

      // Assert: Проверяем наличие необходимых колонок
      const columns = (tableInfo as any[]).map((col) => col.name);
      expect(columns).toContain('id');
      expect(columns).toContain('gitlabProjectId');
      expect(columns).toContain('ollamaUrl');
      expect(columns).toContain('excludedLabels');
      expect(columns).toContain('excludedSubstrings');
      expect(columns).toContain('createdAt');
      expect(columns).toContain('updatedAt');
    });
  });
});
