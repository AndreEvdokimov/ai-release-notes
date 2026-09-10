'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Group, Paper, Stack, Text, Textarea, Title } from '@mantine/core';
import { ReleaseNotesApiService, ReleaseNotesVersionDto } from '../../lib/release-notes-api';

export interface FinalReleaseNotesPanelProps {
  milestoneId: string;
  canPublish?: boolean;
}

export function FinalReleaseNotesPanel({
  milestoneId,
  canPublish = false,
}: FinalReleaseNotesPanelProps) {
  const [markdown, setMarkdown] = useState('');
  const [versions, setVersions] = useState<ReleaseNotesVersionDto[]>([]);
  const [currentVersionId, setCurrentVersionId] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const [current, versionList] = await Promise.all([
      ReleaseNotesApiService.get(milestoneId),
      ReleaseNotesApiService.listVersions(milestoneId),
    ]);
    setMarkdown(current.currentVersion?.markdown ?? '');
    setCurrentVersionId(current.currentVersion?.id ?? null);
    setVersions(versionList);
  }, [milestoneId]);

  useEffect(() => {
    refresh().catch((err) => {
      setError(err instanceof Error ? err.message : 'Failed to load release notes');
    });
  }, [refresh]);

  const run = async (action: () => Promise<void>) => {
    setIsBusy(true);
    setError(null);
    setMessage(null);
    try {
      await action();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Paper p="md" withBorder mt="xl" data-testid="final-release-notes">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={3}>Итоговый документ</Title>
          <Group>
            <Button
              loading={isBusy}
              onClick={() =>
                run(async () => {
                  await ReleaseNotesApiService.generate(milestoneId);
                  setMessage('Документ сформирован');
                })
              }
              data-testid="generate-release-notes"
            >
              Сформировать итоговый выпуск
            </Button>
            <Button
              variant="light"
              loading={isBusy}
              onClick={() =>
                run(async () => {
                  await ReleaseNotesApiService.save(milestoneId, markdown);
                  setMessage('Изменения сохранены');
                })
              }
              data-testid="save-release-notes"
            >
              Сохранить
            </Button>
            <Button
              variant="outline"
              loading={isBusy}
              disabled={!canPublish}
              onClick={() =>
                run(async () => {
                  await ReleaseNotesApiService.publish(milestoneId);
                  setMessage('Документ опубликован');
                })
              }
              data-testid="publish-release-notes"
            >
              Опубликовать
            </Button>
          </Group>
        </Group>

        {!canPublish && (
          <Text size="sm" c="dimmed">
            Укажите URL публикации на странице настроек, чтобы включить отправку.
          </Text>
        )}

        {message && (
          <Text c="teal" size="sm" data-testid="rn-success">
            {message}
          </Text>
        )}
        {error && (
          <Text c="red" size="sm" data-testid="rn-panel-error">
            {error}
          </Text>
        )}

        <Textarea
          label="Markdown"
          minRows={12}
          value={markdown}
          onChange={(e) => setMarkdown(e.currentTarget.value)}
          data-testid="release-notes-markdown"
        />

        <div>
          <Text fw={600} mb="xs">
            История версий
          </Text>
          {versions.length === 0 ? (
            <Text size="sm" c="dimmed">
              Версий пока нет
            </Text>
          ) : (
            <Stack gap="xs">
              {versions.map((version) => (
                <Group key={version.id} justify="space-between">
                  <Group gap="xs">
                    <Badge color={version.source === 'generated' ? 'blue' : 'grape'}>
                      {version.source}
                    </Badge>
                    <Text size="sm">{new Date(version.createdAt).toLocaleString()}</Text>
                    {version.id === currentVersionId && <Badge color="teal">current</Badge>}
                  </Group>
                  <Button
                    size="xs"
                    variant="subtle"
                    disabled={version.id === currentVersionId || isBusy}
                    onClick={() =>
                      run(async () => {
                        await ReleaseNotesApiService.restore(milestoneId, version.id);
                        setMessage('Версия восстановлена');
                      })
                    }
                    data-testid={`restore-version-${version.id}`}
                  >
                    Восстановить
                  </Button>
                </Group>
              ))}
            </Stack>
          )}
        </div>
      </Stack>
    </Paper>
  );
}
