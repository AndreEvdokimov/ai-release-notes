'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Text } from '@mantine/core';
import { InitialSetupPage } from '../../components/InitialSetupPage';
import type { InitialSetupFormData } from '../../components/InitialSetupPage/InitialSetupPage';
import { SettingsApiService } from '../../lib/settings-api';

export default function SetupPage() {
  const router = useRouter();
  const [initialData, setInitialData] = useState<InitialSetupFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Загружаем существующие настройки при монтировании компонента
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await SettingsApiService.getSettings();
        if (settings) {
          setInitialData({
            gitlabProjectId: settings.gitlabProjectId,
            ollamaUrl: settings.ollamaUrl,
            excludedLabels: settings.excludedLabels || '',
            excludedSubstrings: settings.excludedSubstrings || '',
          });
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSave = async (data: InitialSetupFormData) => {
    try {
      await SettingsApiService.saveSettings({
        gitlabProjectId: data.gitlabProjectId,
        ollamaUrl: data.ollamaUrl,
        excludedLabels: data.excludedLabels,
        excludedSubstrings: data.excludedSubstrings,
      });

      // После сохранения настроек перенаправляем на главную страницу
      router.push('/');
    } catch (error) {
      console.error('Error saving settings:', error);
      // TODO: Показать уведомление об ошибке пользователю
    }
  };

  const handleUpdateMilestones = () => {
    // TODO: Реализовать загрузку milestone из GitLab API
    console.log('Update milestones requested');
  };

  // Показываем индикатор загрузки пока настройки не загружены
  if (isLoading) {
    return (
      <Container size="sm" py="xl">
        <Text ta="center">Загрузка настроек...</Text>
      </Container>
    );
  }

  return (
    <InitialSetupPage
      initialData={initialData}
      onSave={handleSave}
      onUpdateMilestones={handleUpdateMilestones}
    />
  );
}
