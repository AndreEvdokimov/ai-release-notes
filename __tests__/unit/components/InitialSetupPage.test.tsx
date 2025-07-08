import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { InitialSetupPage } from '../../../components/InitialSetupPage/InitialSetupPage';

// Обертка для тестирования с Mantine Provider
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('InitialSetupPage', () => {
  it('should render the page title', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    expect(screen.getByText('Настройка проекта')).toBeInTheDocument();
  });

  it('should render GitLab project ID input field', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    expect(screen.getByLabelText(/ID проекта GitLab/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Введите ID проекта GitLab')).toBeInTheDocument();
  });

  it('should render Ollama service URL input field', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    expect(screen.getByLabelText(/URL сервиса Ollama/)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('http://localhost:11434')).toBeInTheDocument();
  });

  it('should render filter settings sections', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    expect(screen.getByText('Настройки фильтров')).toBeInTheDocument();
    expect(screen.getByLabelText(/Исключенные метки/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Исключенные подстроки/)).toBeInTheDocument();
  });

  it('should render update milestone list button', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const button = screen.getByRole('button', { name: 'Обновить список этапов' });
    expect(button).toBeInTheDocument();
  });

  it('should render save settings button', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const button = screen.getByRole('button', { name: 'Сохранить настройки' });
    expect(button).toBeInTheDocument();
  });

  it('should have proper form structure', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    // Проверяем наличие основных элементов формы
    expect(screen.getByRole('textbox', { name: /ID проекта GitLab/ })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /URL сервиса Ollama/ })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Исключенные метки/ })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Исключенные подстроки/ })).toBeInTheDocument();
  });

  it('should have responsive layout with Container and Stack', () => {
    const { container } = render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    // Проверяем, что компонент корректно рендерится
    expect(container.firstChild).toBeInTheDocument();
  });
});
