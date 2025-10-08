'use client'

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Button,
  Loader,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  Title,
  Alert,
  Badge,
  Group
} from '@mantine/core';
import { IconFlag, IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { MilestoneResult } from '../../app/api/gitlab/types';

export interface MilestoneSidebarProps {
  /** Callback when a milestone is selected */
  onMilestoneSelect?: (milestoneId: number) => void;
}

/**
 * Sidebar component for displaying and selecting GitLab milestones
 */
export function MilestoneSidebar({ onMilestoneSelect }: MilestoneSidebarProps) {
  const router = useRouter();
  const [milestones, setMilestones] = useState<MilestoneResult | null>(null);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Load milestones on component mount
  useEffect(() => {
    loadMilestones();
    loadSelectedMilestone();
  }, []);

  /**
   * Load milestones from API route
   */
  const loadMilestones = async () => {
    try {
      setError(null);
      setLoading(true);

      // Fetch milestones from API route
      const response = await fetch('/api/milestones');
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch milestones');
      }

      const result: MilestoneResult = await response.json();

      setMilestones(result);
    } catch (err) {
      console.error('Error loading milestones:', err);
      setError(err instanceof Error ? err.message : 'Failed to load milestones');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load previously selected milestone from database
   */
  const loadSelectedMilestone = async () => {
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("api/settings")
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to load selected milestone");
      }

      const result = await response.json();
      if (result.settings?.selectedMilestoneId) {
        setSelectedMilestoneId(result.settings.selectedMilestoneId);
      }

    } catch (err) {
      console.error('Error loading milestones:', err);
      setError(err instanceof Error ? err.message : "Failed to load selected milestone");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Save selected milestone to database
   */
  const saveSelectedMilestone = async (milestoneId: number | null) => {
    try {
      const response = await fetch("api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ selectedMilestoneId: milestoneId || undefined }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save selected milestone");
      }
    } catch (err) {
      console.error('Failed to save selected milestone:', err);
    }
  };

  /**
   * Handle milestone selection
   */
  const handleMilestoneSelect = (milestoneId: number) => {
    setSelectedMilestoneId(milestoneId);
    saveSelectedMilestone(milestoneId);

    // Call external callback if provided
    if (onMilestoneSelect) {
      onMilestoneSelect(milestoneId);
    }

    // Navigate to release notes page
    router.push(`/milestone/${milestoneId}`);
  };

  /**
   * Refresh milestones
   */
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMilestones();
    setRefreshing(false);
  };

  /**
   * Get state badge color
   */
  const getStateColor = (state: string) => {
    switch (state) {
      case 'active':
        return 'blue';
      case 'closed':
        return 'green';
      default:
        return 'gray';
    }
  };

  /**
   * Filter milestones by status
   */
  const getFilteredMilestones = () => {
    if (!milestones?.items) return [];
    if (filterStatus === 'all') return milestones.items;
    return milestones.items.filter(milestone => milestone.state === filterStatus);
  };

  if (loading) {
    return (
      <Box p="md">
        <Stack align="center" gap="sm">
          <Loader size="sm" />
          <Text size="sm" c="dimmed">Loading milestones...</Text>
        </Stack>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p="md">
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red" variant="light">
          {error}
        </Alert>
        <Button
          leftSection={<IconRefresh size={16} />}
          variant="light"
          size="sm"
          mt="sm"
          onClick={handleRefresh}
          loading={refreshing}
          fullWidth
        >
          Retry
        </Button>
      </Box>
    );
  }

  if (!milestones || milestones.items.length === 0) {
    return (
      <Box p="md">
        <Alert icon={<IconFlag size={16} />} title="No Milestones" color="blue" variant="light">
          No milestones found for this project.
        </Alert>
        <Button
          leftSection={<IconRefresh size={16} />}
          variant="light"
          size="sm"
          mt="sm"
          onClick={handleRefresh}
          loading={refreshing}
          fullWidth
        >
          Refresh
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box p="md" style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}>
        <Group justify="space-between" align="center">
          <Title order={4} size="sm">
            Milestones ({milestones.summary.total})
          </Title>
          <Button
            variant="subtle"
            size="xs"
            leftSection={<IconRefresh size={14} />}
            onClick={handleRefresh}
            loading={refreshing}
            disabled={refreshing}
          >
            Refresh
          </Button>
        </Group>

        {/* Filter Buttons */}
        <Group gap="xs" mt="xs">
          <Button
            color="blue"
            size="sm"
            variant={filterStatus === 'active' ? 'filled' : 'light'}
            onClick={() => setFilterStatus('active')}
          >
            Active: {milestones.summary.active}
          </Button>
          <Button
            color="green"
            size="sm"
            variant={filterStatus === 'closed' ? 'filled' : 'light'}
            onClick={() => setFilterStatus('closed')}
          >
            Closed: {milestones.summary.closed}
          </Button>
          <Button
            color="gray"
            size="sm"
            variant={filterStatus === 'all' ? 'filled' : 'light'}
            onClick={() => setFilterStatus('all')}
          >
            All: {milestones.summary.total}
          </Button>
        </Group>
      </Box>

      {/* Milestones List */}
      <ScrollArea h="calc(100vh - 200px)">
        <Stack gap={0}>
          {getFilteredMilestones().map((milestone) => (
            <NavLink
              key={milestone.id}
              label={milestone.title || `Milestone ${milestone.id}`}
              description={
                milestone.due_date
                  ? `Due: ${new Date(milestone.due_date).toLocaleDateString()}`
                  : undefined
              }
              leftSection={<IconFlag size={16} />}
              rightSection={
                <Badge color={getStateColor(milestone.state || 'unknown')} size="xs" variant="dot">
                  {milestone.state || 'unknown'}
                </Badge>
              }
              active={selectedMilestoneId === milestone.id}
              onClick={() => handleMilestoneSelect(milestone.id)}
              style={{ borderRadius: 0 }}
            />
          ))}
        </Stack>
      </ScrollArea>
    </Box>
  );
}
