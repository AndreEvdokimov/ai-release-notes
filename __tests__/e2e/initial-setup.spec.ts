import { expect, test } from '@playwright/test';

test.describe('Initial Setup E2E Tests', () => {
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
    // Act 1: Заходим на главную страницу (должен редиректить на setup)
    await page.goto('/');
    await expect(page).toHaveURL('/setup');

    // Act 2: Заполняем форму настроек
    await page.getByPlaceholder('Введите ID проекта GitLab').fill('123456');
    await page.getByPlaceholder('http://localhost:11434').clear();
    await page.getByPlaceholder('http://localhost:11434').fill('http://localhost:11434');
    await page.getByPlaceholder('Введите метки через запятую').fill('draft,wip');
    await page.getByPlaceholder('Введите подстроки через запятую').fill('test,temp');

    // Act 3: Сохраняем настройки
    await page.getByRole('button', { name: 'Сохранить настройки' }).click();

    // Assert: После сохранения должны быть на главной странице
    await expect(page).toHaveURL('/');
  });

  test('should not redirect when settings already exist', async ({ page }) => {
    // Arrange: Создаём настройки в базе через API
    await page.request.post('/api/settings', {
      data: {
        gitlabProjectId: 'existing-project',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: 'draft',
        excludedSubstrings: 'test',
      },
    });

    // Act: Заходим на главную страницу
    await page.goto('/');

    // Assert: Должны остаться на главной странице (нет редиректа)
    await expect(page).toHaveURL('/');
  });

  test('should validate required fields', async ({ page }) => {
    // Arrange: Заходим на страницу настроек
    await page.goto('/setup');

    // Ждём загрузки страницы
    await expect(page.getByRole('heading', { name: 'Настройка проекта' })).toBeVisible();

    // Act 1: Попытка сохранения с пустыми обязательными полями
    await page.getByPlaceholder('Введите ID проекта GitLab').clear();
    await page.getByPlaceholder('http://localhost:11434').clear();
    await page.getByRole('button', { name: 'Сохранить настройки' }).click();

    // Assert 1: Должны остаться на странице настроек (валидация провалилась)
    await expect(page).toHaveURL('/setup');

    // Act 2: Заполняем только ID проекта
    await page.getByPlaceholder('Введите ID проекта GitLab').fill('123456');
    await page.getByRole('button', { name: 'Сохранить настройки' }).click();

    // Assert 2: Должны остаться на странице настроек (URL всё ещё пустой)
    await expect(page).toHaveURL('/setup');

    // Act 3: Заполняем оба обязательных поля
    await page.getByPlaceholder('http://localhost:11434').fill('http://localhost:11434');
    await page.getByRole('button', { name: 'Сохранить настройки' }).click();

    // Assert 3: Теперь должны перейти на главную страницу
    await expect(page).toHaveURL('/');
  });

  test('should handle optional fields correctly', async ({ page }) => {
    // Arrange: Заходим на страницу настроек
    await page.goto('/setup');

    // Ждём загрузки страницы
    await expect(page.getByRole('heading', { name: 'Настройка проекта' })).toBeVisible();

    // Act: Заполняем только обязательные поля, оставляем опциональные пустыми
    await page.getByPlaceholder('Введите ID проекта GitLab').fill('123456');
    await page.getByPlaceholder('http://localhost:11434').fill('http://localhost:11434');
    // Исключенные метки и подстроки оставляем пустыми

    // Act: Сохраняем настройки
    await page.getByRole('button', { name: 'Сохранить настройки' }).click();

    // Assert: Сохранение должно пройти успешно, переход на главную страницу
    await expect(page).toHaveURL('/');

    // Assert: Проверяем, что данные сохранились через API
    const response = await page.request.get('/api/settings');
    expect(response.ok()).toBeTruthy();
    const { settings } = await response.json();
    expect(settings).toBeDefined();
    expect(settings?.gitlabProjectId).toBe('123456');
    expect(settings?.ollamaUrl).toBe('http://localhost:11434');
    expect(settings?.excludedLabels).toBe('');
    expect(settings?.excludedSubstrings).toBe('');
  });

  test('should allow direct access to setup page', async ({ page }) => {
    // Arrange: Создаём настройки через API (как реальное приложение)
    const response = await page.request.post('/api/settings', {
      data: {
        gitlabProjectId: 'existing-project',
        ollamaUrl: 'http://existing:11434',
        excludedLabels: 'existing-label',
        excludedSubstrings: 'existing-substring',
      },
    });

    // Убеждаемся, что данные сохранились
    expect(response.ok()).toBeTruthy();

    // Проверяем, что данные действительно сохранились через GET запрос
    const getResponse = await page.request.get('/api/settings');
    expect(getResponse.ok()).toBeTruthy();
    const { settings } = await getResponse.json();
    expect(settings).toBeDefined();
    expect(settings.gitlabProjectId).toBe('existing-project');

    // Act: Идём напрямую на страницу настроек
    await page.goto('/setup');

    // Assert: Должны быть на странице настроек
    await expect(page).toHaveURL('/setup');
    await expect(page.getByRole('heading', { name: 'Настройка проекта' })).toBeVisible();

    // Ждём исчезновения индикатора загрузки и появления данных
    await expect(page.getByText('Загрузка настроек...')).not.toBeVisible({ timeout: 10000 });

    // Ждём немного дополнительно для загрузки данных в форму
    await page.waitForTimeout(1000);

    // Assert: Форма должна быть предзаполнена существующими значениями
    // Используем более надёжную проверку через inputValue()
    await expect(async () => {
      const projectId = await page.getByPlaceholder('Введите ID проекта GitLab').inputValue();
      expect(projectId).toBe('existing-project');
    }).toPass({ timeout: 5000 });

    await expect(async () => {
      const ollamaUrl = await page.getByPlaceholder('http://localhost:11434').inputValue();
      expect(ollamaUrl).toBe('http://existing:11434');
    }).toPass({ timeout: 5000 });

    await expect(async () => {
      const excludedLabels = await page
        .getByPlaceholder('Введите метки через запятую')
        .inputValue();
      expect(excludedLabels).toBe('existing-label');
    }).toPass({ timeout: 5000 });

    await expect(async () => {
      const excludedSubstrings = await page
        .getByPlaceholder('Введите подстроки через запятую')
        .inputValue();
      expect(excludedSubstrings).toBe('existing-substring');
    }).toPass({ timeout: 5000 });
  });

  test('should show Update Milestones button', async ({ page }) => {
    // Arrange: Заходим на страницу настроек
    await page.goto('/setup');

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
