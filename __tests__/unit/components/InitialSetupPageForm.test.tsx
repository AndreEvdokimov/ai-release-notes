import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { InitialSetupPage } from '../../../components/InitialSetupPage/InitialSetupPage';

// Обертка для тестирования с Mantine Provider
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider>{children}</MantineProvider>
);

describe('InitialSetupPage Form State Management', () => {
  it('should handle GitLab project ID input changes', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });

    await user.type(gitlabIdInput, '12345');

    expect(gitlabIdInput).toHaveValue('12345');
  });

  it('should handle Ollama URL input changes', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });

    await user.clear(ollamaUrlInput);
    await user.type(ollamaUrlInput, 'http://custom-ollama:11434');

    expect(ollamaUrlInput).toHaveValue('http://custom-ollama:11434');
  });

  it('should handle excluded labels input changes', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const excludedLabelsInput = screen.getByRole('textbox', { name: /Исключенные метки/ });

    await user.type(excludedLabelsInput, 'hotfix, bug, minor');

    expect(excludedLabelsInput).toHaveValue('hotfix, bug, minor');
  });

  it('should handle excluded substrings input changes', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const excludedSubstringsInput = screen.getByRole('textbox', { name: /Исключенные подстроки/ });

    await user.type(excludedSubstringsInput, 'WIP, DRAFT, temp');

    expect(excludedSubstringsInput).toHaveValue('WIP, DRAFT, temp');
  });

  it('should have default values for required fields', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });

    // Проверяем placeholder как ожидаемое значение по умолчанию
    expect(ollamaUrlInput).toHaveAttribute('placeholder', 'http://localhost:11434');
  });

  it('should maintain form state across multiple inputs', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });
    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });
    const excludedLabelsInput = screen.getByRole('textbox', { name: /Исключенные метки/ });

    // Заполняем несколько полей
    await user.type(gitlabIdInput, '999');
    await user.clear(ollamaUrlInput);
    await user.type(ollamaUrlInput, 'http://test:11434');
    await user.type(excludedLabelsInput, 'test-label');

    // Проверяем, что все значения сохранились
    expect(gitlabIdInput).toHaveValue('999');
    expect(ollamaUrlInput).toHaveValue('http://test:11434');
    expect(excludedLabelsInput).toHaveValue('test-label');
  });

  it('should validate required fields', () => {
    render(
      <TestWrapper>
        <InitialSetupPage />
      </TestWrapper>
    );

    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });
    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });

    // Проверяем наличие атрибута required
    expect(gitlabIdInput).toHaveAttribute('required');
    expect(ollamaUrlInput).toHaveAttribute('required');
  });

  it('should handle form submission with onSave callback', async () => {
    const mockOnSave = jest.fn();
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <InitialSetupPage onSave={mockOnSave} />
      </TestWrapper>
    );

    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });
    const saveButton = screen.getByRole('button', { name: 'Сохранить настройки' });

    await user.type(gitlabIdInput, '12345');
    await user.click(saveButton);

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith({
        gitlabProjectId: '12345',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: '',
        excludedSubstrings: '',
        llmModel: '',
        publishUrl: '',
        publishUsername: '',
        publishPassword: '',
      });
    });
  });

  it('should handle milestone update with onUpdateMilestones callback', async () => {
    const mockOnUpdateMilestones = jest.fn();
    const user = userEvent.setup();

    render(
      <TestWrapper>
        <InitialSetupPage onUpdateMilestones={mockOnUpdateMilestones} />
      </TestWrapper>
    );

    const updateButton = screen.getByRole('button', { name: 'Обновить список этапов' });

    await user.click(updateButton);

    await waitFor(() => {
      expect(mockOnUpdateMilestones).toHaveBeenCalled();
    });
  });
});
