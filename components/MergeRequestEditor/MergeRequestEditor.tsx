'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { IconArrowLeft, IconExternalLink } from '@tabler/icons-react';
import {
  Anchor,
  Badge,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { MergeRequestDto, MergeRequestsApiService } from '../../lib/merge-requests-api';

export interface MergeRequestEditorProps {
  mergeRequestId: string;
}

export function MergeRequestEditor({ mergeRequestId }: MergeRequestEditorProps) {
  const [mergeRequest, setMergeRequest] = useState<MergeRequestDto | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { mergeRequest: mr, milestoneTitle: title } =
        await MergeRequestsApiService.getById(mergeRequestId);
      setMergeRequest(mr);
      setMilestoneTitle(title);
      setDraft(mr.shortDescription || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load merge request');
    } finally {
      setIsLoading(false);
    }
  }, [mergeRequestId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await MergeRequestsApiService.patch(mergeRequestId, {
        shortDescription: draft,
      });
      setMergeRequest(updated);
      setMessage('Описание сохранено');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save description');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClean = async () => {
    setIsCleaning(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await MergeRequestsApiService.patch(mergeRequestId, { action: 'clean' });
      setMergeRequest(updated);
      setDraft(updated.shortDescription || '');
      setMessage('Описание очищено с помощью LLM');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clean description');
    } finally {
      setIsCleaning(false);
    }
  };

  const handleToggleExclude = async () => {
    if (!mergeRequest) return;
    setError(null);
    try {
      const updated = await MergeRequestsApiService.patch(mergeRequestId, {
        excluded: !mergeRequest.excluded,
      });
      setMergeRequest(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update merge request');
    }
  };

  if (isLoading) {
    return (
      <Group justify="center" p="xl">
        <Loader />
      </Group>
    );
  }

  if (!mergeRequest) {
    return (
      <Stack p="xl">
        {error && (
          <Text c="red" data-testid="mr-editor-error">
            {error}
          </Text>
        )}
        <Text c="dimmed">Merge request не найден.</Text>
      </Stack>
    );
  }

  return (
    <Stack p="xl" maw={900} mx="auto" gap="md">
      <Group justify="space-between" align="flex-start">
        <div>
          <Anchor
            component={Link}
            href={`/milestones/${mergeRequest.milestoneId}`}
            size="sm"
            data-testid="back-to-milestone"
          >
            <Group gap={4}>
              <IconArrowLeft size={14} />
              <Text size="sm">
                {milestoneTitle ? `К milestone «${milestoneTitle}»` : 'К milestone'}
              </Text>
            </Group>
          </Anchor>
          <Title order={2} mt="xs">
            !{mergeRequest.gitlabIid} {mergeRequest.title}
          </Title>
          {mergeRequest.excluded && <Badge color="gray">Исключён</Badge>}
        </div>
        {mergeRequest.webUrl && (
          <Anchor href={mergeRequest.webUrl} target="_blank" rel="noopener noreferrer" size="sm">
            <Group gap={4}>
              <Text size="sm">Открыть в GitLab</Text>
              <IconExternalLink size={14} />
            </Group>
          </Anchor>
        )}
      </Group>

      {message && (
        <Text c="teal" size="sm" data-testid="mr-editor-success">
          {message}
        </Text>
      )}
      {error && (
        <Text c="red" size="sm" data-testid="mr-editor-error">
          {error}
        </Text>
      )}

      <Paper p="md" withBorder>
        <Textarea
          label="Исходное описание"
          value={mergeRequest.originalDescription || ''}
          readOnly
          minRows={6}
        />
      </Paper>

      <Paper p="md" withBorder>
        <Textarea
          label="Краткое описание"
          description="Это описание попадёт в итоговый Release Notes документ"
          value={draft}
          onChange={(e) => setDraft(e.currentTarget.value)}
          minRows={6}
          disabled={mergeRequest.excluded}
          data-testid="short-description-input"
        />
        <Group mt="sm">
          <Button
            onClick={handleSave}
            loading={isSaving}
            disabled={mergeRequest.excluded}
            data-testid="save-short-description"
          >
            Сохранить
          </Button>
          <Button
            variant="light"
            onClick={handleClean}
            loading={isCleaning}
            disabled={mergeRequest.excluded}
            data-testid="clean-short-description"
          >
            Очистить с помощью LLM
          </Button>
          <Button
            variant="subtle"
            color={mergeRequest.excluded ? 'teal' : 'red'}
            onClick={handleToggleExclude}
            data-testid="toggle-exclude"
          >
            {mergeRequest.excluded ? 'Вернуть в выпуск' : 'Исключить из выпуска'}
          </Button>
        </Group>
      </Paper>
    </Stack>
  );
}
