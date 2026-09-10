'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { IconEdit } from '@tabler/icons-react';
import { Badge, Button, Group, Paper, Progress, Stack, Text, Title } from '@mantine/core';
import { MergeRequestDto, MergeRequestsApiService } from '../../lib/merge-requests-api';

export interface ReleaseNotesPageProps {
  milestoneId: string;
  milestoneTitle?: string;
  children?: React.ReactNode;
}

export function ReleaseNotesPage({ milestoneId, milestoneTitle, children }: ReleaseNotesPageProps) {
  const [mergeRequests, setMergeRequests] = useState<MergeRequestDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedCount, setProcessedCount] = useState(0);
  const [totalToProcess, setTotalToProcess] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const mrs = await MergeRequestsApiService.list(milestoneId);
      setMergeRequests(mrs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load merge requests');
    } finally {
      setIsLoading(false);
    }
  }, [milestoneId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSync = async () => {
    setIsSyncing(true);
    setError(null);
    try {
      const mrs = await MergeRequestsApiService.sync(milestoneId);
      setMergeRequests(mrs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    setError(null);
    setProcessedCount(0);
    try {
      const pending = await MergeRequestsApiService.listPendingForProcess(milestoneId);
      setTotalToProcess(pending.length);
      for (let i = 0; i < pending.length; i += 1) {
        const updated = await MergeRequestsApiService.processOne(milestoneId, pending[i].id);
        setMergeRequests((prev) => prev.map((mr) => (mr.id === updated.id ? updated : mr)));
        setProcessedCount(i + 1);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExclude = async (id: string, excluded: boolean) => {
    const updated = await MergeRequestsApiService.patch(id, { excluded });
    setMergeRequests((prev) => prev.map((mr) => (mr.id === updated.id ? updated : mr)));
  };

  const handleClean = async (id: string) => {
    const updated = await MergeRequestsApiService.patch(id, { action: 'clean' });
    setMergeRequests((prev) => prev.map((mr) => (mr.id === updated.id ? updated : mr)));
  };

  const progressValue =
    totalToProcess > 0 ? Math.round((processedCount / totalToProcess) * 100) : 0;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={2}>{milestoneTitle || 'Release Notes'}</Title>
          <Text c="dimmed" size="sm">
            Milestone ID: {milestoneId}
          </Text>
        </div>
        <Group>
          <Button
            variant="light"
            loading={isSyncing}
            onClick={handleSync}
            data-testid="sync-merge-requests"
          >
            Синхронизировать MR
          </Button>
          <Button
            loading={isProcessing}
            onClick={handleProcess}
            data-testid="process-merge-requests"
          >
            Запустить обработку
          </Button>
        </Group>
      </Group>

      {isProcessing && (
        <Stack gap={4}>
          <Text size="sm">
            Обработано {processedCount} / {totalToProcess}
          </Text>
          <Progress value={progressValue} data-testid="process-progress" />
        </Stack>
      )}

      {error && (
        <Text c="red" data-testid="rn-error">
          {error}
        </Text>
      )}

      {isLoading ? (
        <Text>Загрузка merge requests...</Text>
      ) : mergeRequests.length === 0 ? (
        <Text c="dimmed" data-testid="empty-mrs">
          Нет merge requests в базе. Нажмите «Синхронизировать MR».
        </Text>
      ) : (
        <Stack gap="md">
          {mergeRequests.map((mr) => (
            <Paper key={mr.id} p="md" withBorder data-testid={`mr-card-${mr.id}`}>
              <Group justify="space-between" mb="sm">
                <Group>
                  <Text fw={600}>
                    !{mr.gitlabIid} {mr.title}
                  </Text>
                  {mr.excluded && <Badge color="gray">Исключён</Badge>}
                </Group>
                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="light"
                    color={mr.excluded ? 'teal' : 'red'}
                    onClick={() => handleExclude(mr.id, !mr.excluded)}
                  >
                    {mr.excluded ? 'Вернуть' : 'Исключить'}
                  </Button>
                  <Button
                    size="xs"
                    variant="light"
                    disabled={mr.excluded}
                    onClick={() => handleClean(mr.id)}
                  >
                    Очистить
                  </Button>
                  <Button
                    component={Link}
                    href={`/merge-requests/${mr.id}/edit`}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="xs"
                    variant="filled"
                    leftSection={<IconEdit size={14} />}
                    data-testid={`edit-mr-${mr.id}`}
                  >
                    Редактировать описание
                  </Button>
                </Group>
              </Group>
              <Text size="sm" c="dimmed" data-testid={`short-desc-preview-${mr.id}`}>
                {mr.shortDescription || 'Краткое описание ещё не задано'}
              </Text>
            </Paper>
          ))}
        </Stack>
      )}

      {children}
    </Stack>
  );
}
