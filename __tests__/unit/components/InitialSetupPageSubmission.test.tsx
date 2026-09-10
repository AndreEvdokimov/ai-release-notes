import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTheme, MantineProvider } from '@mantine/core';
import {
  InitialSetupPage,
  type InitialSetupFormData,
} from '../../../components/InitialSetupPage/InitialSetupPage';

const theme = createTheme({});

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <MantineProvider theme={theme}>{children}</MantineProvider>
);

describe('InitialSetupPage Form Submission', () => {
  it('should call onSave with correct data when form is submitted', async () => {
    const user = userEvent.setup();
    const mockOnSave = jest.fn();

    render(
      <TestWrapper>
        <InitialSetupPage onSave={mockOnSave} />
      </TestWrapper>
    );

    // Заполняем форму
    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });
    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });
    const excludedLabelsInput = screen.getByRole('textbox', { name: /Исключенные метки/ });
    const excludedSubstringsInput = screen.getByRole('textbox', { name: /Исключенные подстроки/ });

    await user.clear(gitlabIdInput);
    await user.type(gitlabIdInput, '12345');

    await user.clear(ollamaUrlInput);
    await user.type(ollamaUrlInput, 'http://localhost:11434');

    await user.clear(excludedLabelsInput);
    await user.type(excludedLabelsInput, 'bug, hotfix');

    await user.clear(excludedSubstringsInput);
    await user.type(excludedSubstringsInput, 'WIP, DRAFT');

    // Нажимаем кнопку сохранения
    const saveButton = screen.getByRole('button', { name: /Сохранить настройки/ });
    await user.click(saveButton);

    // Проверяем, что onSave был вызван с правильными данными
    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith({
        gitlabProjectId: '12345',
        ollamaUrl: 'http://localhost:11434',
        excludedLabels: 'bug, hotfix',
        excludedSubstrings: 'WIP, DRAFT',
        llmModel: '',
        publishUrl: '',
        publishUsername: '',
        publishPassword: '',
      });
    });
  });

  it('should validate required fields before calling onSave', async () => {
    const user = userEvent.setup();
    const mockOnSave = jest.fn();

    render(
      <TestWrapper>
        <InitialSetupPage onSave={mockOnSave} />
      </TestWrapper>
    );

    // Пытаемся сохранить пустую форму
    const saveButton = screen.getByRole('button', { name: /Сохранить настройки/ });
    await user.click(saveButton);

    // onSave не должен быть вызван для пустой формы
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it('should handle async onSave function', async () => {
    const user = userEvent.setup();
    const mockOnSave = jest.fn().mockResolvedValue(undefined);

    render(
      <TestWrapper>
        <InitialSetupPage onSave={mockOnSave} />
      </TestWrapper>
    );

    // Заполняем обязательные поля
    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });
    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });

    await user.clear(gitlabIdInput);
    await user.type(gitlabIdInput, '12345');

    await user.clear(ollamaUrlInput);
    await user.type(ollamaUrlInput, 'http://localhost:11434');

    // Нажимаем кнопку сохранения
    const saveButton = screen.getByRole('button', { name: /Сохранить настройки/ });
    await user.click(saveButton);

    // Ждем вызова onSave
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

  it('should call onUpdateMilestones when Update Milestones button is clicked', async () => {
    const user = userEvent.setup();
    const mockOnUpdateMilestones = jest.fn();

    render(
      <TestWrapper>
        <InitialSetupPage onUpdateMilestones={mockOnUpdateMilestones} />
      </TestWrapper>
    );

    const updateButton = screen.getByRole('button', { name: /Обновить список этапов/ });
    await user.click(updateButton);

    expect(mockOnUpdateMilestones).toHaveBeenCalled();
  });

  it('should display loading state during form submission', async () => {
    const user = userEvent.setup();

    // Создаем Promise, который можем контролировать
    let resolvePromise: (value: any) => void;
    const savePromise = new Promise<void>((resolve) => {
      resolvePromise = resolve;
    });

    const mockOnSave = jest.fn().mockReturnValue(savePromise);

    render(
      <TestWrapper>
        <InitialSetupPage onSave={mockOnSave} />
      </TestWrapper>
    );

    // Заполняем обязательные поля
    const gitlabIdInput = screen.getByRole('textbox', { name: /ID проекта GitLab/ });
    const ollamaUrlInput = screen.getByRole('textbox', { name: /URL LLM-сервиса/ });

    await user.clear(gitlabIdInput);
    await user.type(gitlabIdInput, '12345');

    await user.clear(ollamaUrlInput);
    await user.type(ollamaUrlInput, 'http://localhost:11434');

    const saveButton = screen.getByRole('button', { name: /Сохранить настройки/ });
    await user.click(saveButton);

    // Кнопка должна показывать состояние загрузки
    await waitFor(() => {
      expect(saveButton).toBeDisabled();
    });

    // Завершаем операцию
    resolvePromise!(undefined);

    // Кнопка должна вернуться в нормальное состояние
    await waitFor(() => {
      expect(saveButton).not.toBeDisabled();
    });
  });

  it('should pre-populate form with initialData when provided', async () => {
    const initialData: InitialSetupFormData = {
      gitlabProjectId: 'initial-project',
      ollamaUrl: 'http://initial:11434',
      excludedLabels: 'initial-label',
      excludedSubstrings: 'initial-substring',
      llmModel: '',
      publishUrl: '',
      publishUsername: '',
      publishPassword: '',
    };

    render(
      <TestWrapper>
        <InitialSetupPage initialData={initialData} onSave={jest.fn()} />
      </TestWrapper>
    );

    // Проверяем, что поля предзаполнены
    expect(screen.getByDisplayValue('initial-project')).toBeInTheDocument();
    expect(screen.getByDisplayValue('http://initial:11434')).toBeInTheDocument();
    expect(screen.getByDisplayValue('initial-label')).toBeInTheDocument();
    expect(screen.getByDisplayValue('initial-substring')).toBeInTheDocument();
  });
});
