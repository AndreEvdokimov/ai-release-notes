import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { FirstLaunchChecker } from '../../../components/FirstLaunchChecker/FirstLaunchChecker';
import { SettingsApiService } from '../../../lib/settings-api';

// Мокаем зависимости
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

jest.mock('../../../lib/settings-api', () => ({
  SettingsApiService: {
    getSettings: jest.fn(),
  },
}));

const mockPush = jest.fn();
const mockUseRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockUsePathname = usePathname as jest.MockedFunction<typeof usePathname>;
const mockGetSettings = SettingsApiService.getSettings as jest.MockedFunction<
  typeof SettingsApiService.getSettings
>;

const renderWithMantine = (component: React.ReactElement) => {
  return render(<MantineProvider>{component}</MantineProvider>);
};

describe('FirstLaunchChecker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRouter.mockReturnValue({
      push: mockPush,
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
    });
  });

  it('should render children when settings exist and are valid', async () => {
    // Arrange
    mockUsePathname.mockReturnValue('/');
    mockGetSettings.mockResolvedValue({
      id: '1',
      gitlabProjectId: 'valid-project-id',
      ollamaUrl: 'http://localhost:11434',
      excludedLabels: 'draft',
      excludedSubstrings: 'test',
    });

    // Act
    renderWithMantine(
      <FirstLaunchChecker>
        <div>Main Content</div>
      </FirstLaunchChecker>
    );

    // Assert
    await waitFor(() => {
      expect(screen.getByText('Main Content')).toBeInTheDocument();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('should redirect to setup when no settings exist', async () => {
    // Arrange
    mockUsePathname.mockReturnValue('/');
    mockGetSettings.mockResolvedValue(null);

    // Act
    renderWithMantine(
      <FirstLaunchChecker>
        <div>Main Content</div>
      </FirstLaunchChecker>
    );

    // Assert
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/setup');
    });
  });

  it('should show loading indicator while checking settings', () => {
    // Arrange
    mockUsePathname.mockReturnValue('/');
    // Не resolвим промис, чтобы компонент остался в состоянии загрузки
    mockGetSettings.mockImplementation(() => new Promise(() => {}));

    // Act
    renderWithMantine(
      <FirstLaunchChecker>
        <div>Main Content</div>
      </FirstLaunchChecker>
    );

    // Assert
    expect(screen.getByText('Проверка настроек...')).toBeInTheDocument();
    expect(screen.queryByText('Main Content')).not.toBeInTheDocument();
  });

  it('should handle API error gracefully and redirect to setup', async () => {
    // Arrange
    mockUsePathname.mockReturnValue('/');
    mockGetSettings.mockRejectedValue(new Error('API Error'));

    // Act
    renderWithMantine(
      <FirstLaunchChecker>
        <div>Main Content</div>
      </FirstLaunchChecker>
    );

    // Assert
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/setup');
    });
  });

  it('should redirect to setup when settings are incomplete', async () => {
    // Arrange
    mockUsePathname.mockReturnValue('/');
    mockGetSettings.mockResolvedValue({
      id: '1',
      gitlabProjectId: '', // Пустой ID
      ollamaUrl: 'http://localhost:11434',
      excludedLabels: null,
      excludedSubstrings: null,
    });

    // Act
    renderWithMantine(
      <FirstLaunchChecker>
        <div>Main Content</div>
      </FirstLaunchChecker>
    );

    // Assert
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/setup');
    });
  });

  it('should not redirect when user is already on setup page', async () => {
    // Arrange
    mockUsePathname.mockReturnValue('/setup');
    // Не важно что возвращает API, если мы уже на странице настроек

    // Act
    renderWithMantine(
      <FirstLaunchChecker>
        <div>Setup Page Content</div>
      </FirstLaunchChecker>
    );

    // Assert
    await waitFor(() => {
      expect(screen.getByText('Setup Page Content')).toBeInTheDocument();
    });
    expect(mockPush).not.toHaveBeenCalled();
  });
});

// Глушим console.error, чтобы тесты не засоряли вывод предсказуемыми ошибками
beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  (console.error as jest.Mock).mockRestore();
});
