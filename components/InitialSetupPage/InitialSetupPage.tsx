import React, { useEffect, useState } from 'react';
import { Button, Container, Group, Paper, Stack, TextInput, Title } from '@mantine/core';

export interface InitialSetupFormData {
  gitlabProjectId: string;
  ollamaUrl: string;
  excludedLabels: string;
  excludedSubstrings: string;
  selectedMilestoneId?: number;
}

export interface InitialSetupPageProps {
  initialData?: InitialSetupFormData | null;
  onSave?: (data: InitialSetupFormData) => Promise<void> | void;
  onUpdateMilestones?: () => void;
}

export function InitialSetupPage({
  initialData,
  onSave,
  onUpdateMilestones,
}: InitialSetupPageProps = {}) {
  const [formData, setFormData] = useState<InitialSetupFormData>({
    gitlabProjectId: '',
    ollamaUrl: 'http://localhost:11434',
    excludedLabels: '',
    excludedSubstrings: '',
    selectedMilestoneId: undefined,
  });

  // Обновляем форму при получении initialData
  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: keyof InitialSetupFormData) => (value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    // Проверяем обязательные поля
    return formData.gitlabProjectId.trim() !== '' && formData.ollamaUrl.trim() !== '';
  };

  const handleSave = async () => {
    // Валидация перед сохранением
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

  const handleUpdateMilestones = () => {
    if (onUpdateMilestones) {
      onUpdateMilestones();
    }
  };

  return (
    <Container size="sm" py="xl">
      <Stack gap="xl">
        <Title order={1} ta="center">
          Настройка проекта
        </Title>

        <Paper p="md" withBorder>
          <Stack gap="md">
            <Title order={3}>Основные настройки</Title>

            <TextInput
              label="ID проекта GitLab"
              placeholder="Введите ID проекта GitLab"
              required
              value={formData.gitlabProjectId}
              onChange={(event) => handleInputChange('gitlabProjectId')(event.currentTarget.value)}
            />

            <TextInput
              label="URL сервиса Ollama"
              placeholder="http://localhost:11434"
              required
              value={formData.ollamaUrl}
              onChange={(event) => handleInputChange('ollamaUrl')(event.currentTarget.value)}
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
            />

            <TextInput
              label="Исключенные подстроки"
              placeholder="Введите подстроки через запятую"
              description="Merge Request с этими подстроками в названии/описании будут исключены"
              value={formData.excludedSubstrings}
              onChange={(event) =>
                handleInputChange('excludedSubstrings')(event.currentTarget.value)
              }
            />
          </Stack>
        </Paper>

        <Group justify="center" gap="md">
          <Button variant="outline" onClick={handleUpdateMilestones}>
            Обновить список этапов
          </Button>

          <Button type="submit" onClick={handleSave} loading={isLoading} disabled={isLoading}>
            Сохранить настройки
          </Button>
        </Group>
      </Stack>
    </Container>
  );
}
