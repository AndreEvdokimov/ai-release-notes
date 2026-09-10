'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { IconRefresh, IconSettings } from '@tabler/icons-react';
import { Badge, Button, NavLink, ScrollArea, Stack, Switch, Text, TextInput } from '@mantine/core';
import { MilestoneDto, MilestonesApiService } from '../../lib/milestones-api';

export interface MilestoneSidebarProps {
  onMilestonesLoaded?: (milestones: MilestoneDto[]) => void;
}

const OPEN_STATE = 'active';

function getStateBadge(state: string | null) {
  const isOpen = state === OPEN_STATE;
  return (
    <Badge color={isOpen ? 'green' : 'gray'} size="xs" variant="light">
      {isOpen ? 'Открыт' : state === 'closed' ? 'Закрыт' : (state ?? 'Неизвестно')}
    </Badge>
  );
}

export function MilestoneSidebar({ onMilestonesLoaded }: MilestoneSidebarProps) {
  const [milestones, setMilestones] = useState<MilestoneDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const loadMilestones = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await MilestonesApiService.list();
      setMilestones(data.milestones);
      onMilestonesLoaded?.(data.milestones);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load milestones');
    } finally {
      setIsLoading(false);
    }
  }, [onMilestonesLoaded]);

  useEffect(() => {
    loadMilestones();
  }, [loadMilestones]);

  const handleSync = async () => {
    setIsSyncing(true);
    setError(null);
    try {
      const synced = await MilestonesApiService.sync();
      setMilestones(synced);
      onMilestonesLoaded?.(synced);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync milestones');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSelect = async (milestone: MilestoneDto) => {
    try {
      await MilestonesApiService.select(milestone.id);
      router.push(`/milestones/${milestone.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select milestone');
    }
  };

  const filtered = milestones
    .filter((m) => m.title.toLowerCase().includes(filter.toLowerCase()))
    .filter((m) => !onlyOpen || m.state === OPEN_STATE);

  return (
    <Stack h="100%" gap="sm" p="sm">
      <Text fw={600}>Milestones</Text>

      <Button
        leftSection={<IconRefresh size={16} />}
        variant="light"
        size="xs"
        loading={isSyncing}
        onClick={handleSync}
        data-testid="sync-milestones"
      >
        Обновить
      </Button>

      <TextInput
        placeholder="Фильтр..."
        size="xs"
        value={filter}
        onChange={(e) => setFilter(e.currentTarget.value)}
        aria-label="Фильтр milestones"
      />

      <Switch
        label="Только открытые"
        size="xs"
        checked={onlyOpen}
        onChange={(e) => setOnlyOpen(e.currentTarget.checked)}
        data-testid="only-open-switch"
      />

      {error && (
        <Text c="red" size="sm" data-testid="sidebar-error">
          {error}
        </Text>
      )}

      {isLoading ? (
        <Text size="sm" c="dimmed">
          Загрузка...
        </Text>
      ) : filtered.length === 0 ? (
        <Text size="sm" c="dimmed" data-testid="empty-milestones">
          {milestones.length === 0
            ? 'Нет milestones. Нажмите «Обновить» для синхронизации.'
            : 'Нет milestones, соответствующих фильтру.'}
        </Text>
      ) : (
        <ScrollArea style={{ flex: 1 }}>
          <Stack gap={4}>
            {filtered.map((milestone) => (
              <NavLink
                key={milestone.id}
                label={milestone.title}
                rightSection={getStateBadge(milestone.state)}
                active={pathname === `/milestones/${milestone.id}`}
                onClick={() => handleSelect(milestone)}
                data-testid={`milestone-${milestone.id}`}
              />
            ))}
          </Stack>
        </ScrollArea>
      )}

      <Button
        component={Link}
        href="/setup"
        variant="subtle"
        leftSection={<IconSettings size={16} />}
        size="xs"
        data-testid="link-to-setup"
      >
        Настройки
      </Button>
    </Stack>
  );
}
