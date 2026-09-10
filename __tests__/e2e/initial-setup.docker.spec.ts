import { expect, test } from '@playwright/test';
import { IOptionalSettings, IRequiredSettings, initialSetupPage, SettingsPageField } from './helpers/initialSetupPage';
import { Api } from './helpers/api';

test.describe('Initial Setup E2E Tests (Docker)', { tag: "docker" }, () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ page }) => {
    // Логируем консольные ошибки для отладки
    page.on('pageerror', (error) => {
      console.log('JavaScript error:', error.message);
    });

    // Очищаем настройки через API перед каждым тестом
    try {
      await page.request.delete('/api/settings');

      // Проверяем, что данные действительно удалились
      const checkResponse = await page.request.get('/api/settings');
      if (checkResponse.ok()) {
        const { settings } = await checkResponse.json();
        if (settings) {
          console.log('Warning: Settings still exist after cleanup', settings);
        }
      }
    } catch (error) {
      // Игнорируем ошибки - настройки могут отсутствовать
    }
  });

  test.afterEach(async ({ page }) => {
    // Очищаем настройки через API после каждого теста
    try {
      await page.request.delete('/api/settings');
    } catch (error) {
      // Игнорируем ошибки
    }
  });

  const RequiredSettings: IRequiredSettings = {
    projectId: '1234',
    llmUrl: 'http://localhost:11434',
  }

  const OptionalSettings: IOptionalSettings = {
      excludedLabels: 'draft,wip',
      excludedSubstrings: 'test,temp',
      llmModel: 'deepSeek-v4.1-flash',
      publishPasswordOrToken: '1234',
      publishUrl: 'https://my-site.com/',
      publishUser: 'Petr',
    }

  test('should redirect to setup page on first launch', async ({ page }) => {
    // Act: Заходим на главную страницу
    await page.goto('/');

    // Assert: Должны быть перенаправлены на страницу настроек
    await expect(page).toHaveURL('/setup');

    // Assert: Проверяем наличие элементов страницы настроек
    await expect(page.getByRole('heading', { name: 'Настройка проекта' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Основные настройки' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Настройки фильтров' })).toBeVisible();
  });

  test('should complete full setup workflow', async ({ page }) => {
    const settingsPage = new initialSetupPage(page);
    
    // Act 1: Заходим на главную страницу (должен редиректить на setup)
    await settingsPage.goTo();

    // Act 2: Заполняем форму настроек
    await settingsPage.fillRequired(RequiredSettings);
    await settingsPage.fillOptional(OptionalSettings);

    // Act 3: Сохраняем настройки
    await settingsPage.Save();

    // Assert: После сохранения должны быть на странице milestones
    await expect(page).toHaveURL(/\/($|milestones\/)/);
  });

  test('should not redirect when settings already exist', async ({ page }) => {
    // Arrange: Создаём настройки в базе через API
    await page.request.post('/api/settings', {
      data: RequiredSettings,
    });

    // Act: Заходим на главную страницу
    await page.goto('/');

    // Assert: Должны остаться в приложении (главная или milestone), без редиректа на setup
    await expect(page).not.toHaveURL('/setup');
    await expect(page).toHaveURL(/\/($|milestones\/)/);
  });

  test('should validate required fields', async ({ page }) => {
    const settingsPage = new initialSetupPage(page);
    
    // Arrange: Заходим на страницу настроек
    await settingsPage.goTo();

    // Act 1: Попытка сохранения с пустыми обязательными полями
    await settingsPage.clearFields([SettingsPageField.gitlabIdField, SettingsPageField.llmUrlField])
    await settingsPage.Save();

    // Assert 1: Должны остаться на странице настроек (валидация провалилась)
    await expect(page).toHaveURL('/setup');

    // Act 2: Заполняем только ID проекта
    await settingsPage.fillProjectId(RequiredSettings.projectId);
    await settingsPage.Save();

    // Assert 2: Должны остаться на странице настроек (URL всё ещё пустой)
    await expect(page).toHaveURL('/setup');

    // Act 3: Заполняем оба обязательных поля
    await settingsPage.fillLlmUrl(RequiredSettings.llmUrl);
    await settingsPage.Save();
    
    // Assert 3: Теперь должны перейти на главную или milestone
    await expect(page).toHaveURL(/\/($|milestones\/)/);
  });

  test('should handle optional fields correctly', async ({ page }) => {
    const settingsPage = new initialSetupPage(page);
    const api = new Api(page);
    
    // Arrange: Заходим на страницу настроек
    await settingsPage.goTo();

    // Act: Заполняем только обязательные поля, опциональные оставляем пустыми
    await settingsPage.fillRequired(RequiredSettings);
    await settingsPage.clearFields([
      SettingsPageField.excludedLabelsField,
      SettingsPageField.excludedSubstringsField,
      SettingsPageField.llmModelField,
      SettingsPageField.publishPasswordOrTokenField,
      SettingsPageField.publishUrlField,
      SettingsPageField.publishUserField,
    ]);

    // Act: Сохраняем настройки
    await settingsPage.Save();

    // Assert: Сохранение должно пройти успешно
    await expect(page).toHaveURL(/\/($|milestones\/)/);

    // Assert: Проверяем, что данные сохранились через API
    await api.CheckProjectSettings(RequiredSettings);
  });

  test('should allow direct access to setup page', async ({ page }) => {
    const settingsPage = new initialSetupPage(page);
    const api = new Api(page);
    const projectSettings = {
          gitlabProjectId: RequiredSettings.projectId,
          ollamaUrl: RequiredSettings.llmUrl,
          excludedLabels: OptionalSettings.excludedLabels,
          excludedSubstrings: OptionalSettings.excludedSubstrings,
    } as const;
    
    // Arrange: Создаём настройки через API (как реальное приложение)
    await api.SaveProjectSettings(projectSettings);
    
    // Проверяем, что данные действительно сохранились через API
    await api.CheckProjectSettings(projectSettings)

    // Act: Идём напрямую на страницу настроек
    await settingsPage.goTo();

    // Ждём исчезновения индикатора загрузки и появления данных
    await expect(page.getByText('Загрузка настроек...')).not.toBeVisible({ timeout: 10000 });

    // Ждём немного дополнительно для загрузки данных в форму
    await page.waitForTimeout(1000);

    // Assert: Форма должна быть предзаполнена существующими значениями
    // Используем более надёжную проверку через inputValue()
    await expect(async () => {
      await settingsPage.checkFields({
        projectId: RequiredSettings.projectId,
        llmUrl: RequiredSettings.llmUrl,
        excludedLabels: OptionalSettings.excludedLabels,
        excludedSubstrings: OptionalSettings.excludedSubstrings,
      });
    }).toPass({ timeout: 20000 });
  });

  test('should show Update Milestones button', async ({ page }) => {
    const settingsPage = new initialSetupPage(page);
    
    // Arrange: Заходим на страницу настроек
    await settingsPage.goTo();
    
    // Ждём загрузки страницы
    await expect(page.getByRole('heading', { name: 'Настройка проекта' })).toBeVisible();

    // Assert: Проверяем наличие кнопки обновления milestone
    await expect(page.getByRole('button', { name: 'Обновить список этапов' })).toBeVisible();

    // Act: Нажимаем кнопку (пока без реальной реализации)
    await page.getByRole('button', { name: 'Обновить список этапов' }).click();

    // Assert: Кнопка кликабельна (больше пока не проверяем, так как функционал не реализован)
    await expect(page.getByRole('button', { name: 'Обновить список этапов' })).toBeVisible();
  });
});
