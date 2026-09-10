import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconList } from '@tabler/icons-react';
import { Button, Container, Group, Paper, Stack, TextInput, Title } from '@mantine/core';

export interface InitialSetupFormData {
  gitlabProjectId: string;
  ollamaUrl: string;
  excludedLabels: string;
  excludedSubstrings: string;
  llmModel: string;
  publishUrl: string;
  publishUsername: string;
  publishPassword: string;
}

export interface InitialSetupPageProps {
  initialData?: InitialSetupFormData | null;
  onSave?: (data: InitialSetupFormData) => Promise<void> | void;
  onUpdateMilestones?: () => void | Promise<void>;
  showBackToMilestones?: boolean;
}

const emptyForm: InitialSetupFormData = {
  gitlabProjectId: '',
  ollamaUrl: 'http://localhost:11434',
  excludedLabels: '',
  excludedSubstrings: '',
  llmModel: '',
  publishUrl: '',
  publishUsername: '',
  publishPassword: '',
};

export function InitialSetupPage({
  initialData,
  onSave,
  onUpdateMilestones,
  showBackToMilestones = false,
}: InitialSetupPageProps = {}) {
  const [formData, setFormData] = useState<InitialSetupFormData>(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({ ...emptyForm, ...initialData });
    }
  }, [initialData]);

  const handleInputChange = (field: keyof InitialSetupFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    return formData.gitlabProjectId.trim() !== '' && formData.ollamaUrl.trim() !== '';
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    if (onSave) {
      setIsLoading(true);
      try {
        await onSave(formData);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleUpdateMilestones = async () => {
    if (onUpdateMilestones) {
      setIsSyncing(true);
      try {
        await onUpdateMilestones();
      } finally {
        setIsSyncing(false);
      }
    }
  };

  return (
    <Container size="sm" py="xl">
      <Stack gap="xl">
        <Group justify="space-between" align="center">
          <Title order={1} ta="center" style={{ flex: 1 }}>
            Настройка проекта
          </Title>
          {showBackToMilestones && (
            <Button
              component={Link}
              href="/"
              variant="light"
              leftSection={<IconList size={16} />}
              data-testid="back-to-milestones-btn"
            >
              К списку Milestone
            </Button>
          )}
        </Group>

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Основные настройки</Title>

            <TextInput
              label="ID проекта GitLab"
              placeholder="Введите ID проекта GitLab"
              required
              value={formData.gitlabProjectId}
              onChange={(event) => handleInputChange('gitlabProjectId')(event.currentTarget.value)}
              data-testid="projectId-textfield"
            />

            <TextInput
              label="URL LLM-сервиса"
              placeholder="http://localhost:11434"
              description="Базовый URL Ollama-compatible API (например локальный или корпоративный GPU-сервер)"
              required
              value={formData.ollamaUrl}
              onChange={(event) => handleInputChange('ollamaUrl')(event.currentTarget.value)}
              data-testid="llm-url-textfield"
            />

            <TextInput
              label="Модель LLM"
              placeholder="llama3.2"
              description="Опционально. Если пусто — используется переменная окружения или llama3.2"
              value={formData.llmModel}
              onChange={(event) => handleInputChange('llmModel')(event.currentTarget.value)}
              data-testid="llm-model-textfield"
            />
          </Stack>
        </Paper>

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Настройки фильтров</Title>

            <TextInput
              label="Исключенные метки"
              placeholder="Введите метки через запятую"
              description="Merge Request с этими метками будут исключены из релиз-нот"
              value={formData.excludedLabels}
              onChange={(event) => handleInputChange('excludedLabels')(event.currentTarget.value)}
              data-testid="excluded-labels-textfield"
            />

            <TextInput
              label="Исключенные подстроки"
              placeholder="Введите подстроки через запятую"
              description="Merge Request с этими подстроками в названии/описании будут исключены"
              value={formData.excludedSubstrings}
              onChange={(event) =>
                handleInputChange('excludedSubstrings')(event.currentTarget.value)
              }
              data-testid="excluded-substrings-textfield"
            />
          </Stack>
        </Paper>

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Публикация Release Notes</Title>

            <TextInput
              label="URL публикации"
              placeholder="https://example.com/api/release-notes"
              value={formData.publishUrl}
              onChange={(event) => handleInputChange('publishUrl')(event.currentTarget.value)}
              data-testid="publish-url-textfield"
            />

            <TextInput
              label="Имя пользователя"
              placeholder="username (оставьте пустым для Bearer-токена)"
              value={formData.publishUsername}
              onChange={(event) => handleInputChange('publishUsername')(event.currentTarget.value)}
              data-testid="publish-username-textfield"
            />

            <TextInput
              label="Пароль / токен"
              placeholder="password или token"
              type="password"
              value={formData.publishPassword}
              onChange={(event) => handleInputChange('publishPassword')(event.currentTarget.value)}
              data-testid="publish-password-textfield"
            />
          </Stack>
        </Paper>

        <Group justify="center" gap="md">
          <Button variant="outline" onClick={handleUpdateMilestones} loading={isSyncing} data-testid="update-list-stage-btn">
            Обновить список этапов
          </Button>

          <Button type="submit" onClick={handleSave} loading={isLoading} disabled={isLoading} data-testid="save-settings-btn">
            Сохранить настройки
          </Button>
        </Group>
      </Stack>
    </Container>
  );
}
