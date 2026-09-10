'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Stack, Text, Title } from '@mantine/core';
import { AppShellLayout } from '../components/AppShellLayout';
import { MilestonesApiService } from '../lib/milestones-api';

export default function HomePage() {
  const router = useRouter();
  const [message, setMessage] = useState('Загрузка milestones...');
  const [showEmpty, setShowEmpty] = useState(false);

  useEffect(() => {
    const redirect = async () => {
      try {
        const { milestones, lastSelectedMilestoneId } = await MilestonesApiService.list();
        if (lastSelectedMilestoneId) {
          const exists = milestones.some((m) => m.id === lastSelectedMilestoneId);
          if (exists) {
            router.replace(`/milestones/${lastSelectedMilestoneId}`);
            return;
          }
        }
        if (milestones.length > 0) {
          router.replace(`/milestones/${milestones[0].id}`);
          return;
        }
        setShowEmpty(true);
        setMessage('Нет milestones в базе. Синхронизируйте список из сайдбара.');
      } catch {
        setShowEmpty(true);
        setMessage('Не удалось загрузить milestones.');
      }
    };
    redirect();
  }, [router]);

  return (
    <AppShellLayout>
      <Stack gap="md">
        <Title order={2}>AI Release Notes</Title>
        <Text>{message}</Text>
        {showEmpty && (
          <Button
            onClick={async () => {
              try {
                const milestones = await MilestonesApiService.sync();
                if (milestones[0]) {
                  router.push(`/milestones/${milestones[0].id}`);
                }
              } catch (err) {
                setMessage(err instanceof Error ? err.message : 'Sync failed');
              }
            }}
          >
            Синхронизировать milestones
          </Button>
        )}
      </Stack>
    </AppShellLayout>
  );
}
