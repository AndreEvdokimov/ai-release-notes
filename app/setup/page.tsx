'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container, Text } from '@mantine/core';
import { InitialSetupPage } from '../../components/InitialSetupPage';
import type { InitialSetupFormData } from '../../components/InitialSetupPage/InitialSetupPage';
import { MilestonesApiService } from '../../lib/milestones-api';
import { SettingsApiService } from '../../lib/settings-api';

export default function SetupPage() {
  const router = useRouter();
  const [initialData, setInitialData] = useState<InitialSetupFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasExistingSettings, setHasExistingSettings] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await SettingsApiService.getSettings();
        if (settings) {
          setHasExistingSettings(true);
          setInitialData({
            gitlabProjectId: settings.gitlabProjectId,
            ollamaUrl: settings.ollamaUrl,
            excludedLabels: settings.excludedLabels || '',
            excludedSubstrings: settings.excludedSubstrings || '',
            llmModel: settings.llmModel || '',
            publishUrl: settings.publishUrl || '',
            publishUsername: settings.publishUsername || '',
            publishPassword: settings.publishPassword || '',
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
        llmModel: data.llmModel || undefined,
        publishUrl: data.publishUrl || undefined,
        publishUsername: data.publishUsername || undefined,
        publishPassword: data.publishPassword || undefined,
      });

      router.push('/');
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const handleUpdateMilestones = async () => {
    await MilestonesApiService.sync();
  };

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
      showBackToMilestones={hasExistingSettings}
    />
  );
}
