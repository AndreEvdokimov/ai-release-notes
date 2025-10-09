'use client';

import React, { useState, useEffect } from 'react';
import {
    Box, Title, Text, Card, Loader, Alert, Button, Group, Badge,
    Checkbox, Stack, Progress, Collapse, Accordion, ScrollArea,
    ActionIcon, Tooltip
} from '@mantine/core';
import {
    IconFlag, IconAlertCircle, IconRobot, IconCheck, IconX,
    IconRefresh, IconChevronDown, IconChevronRight, IconCode,
    IconUser, IconBug, IconSparkles, IconFileText
} from '@tabler/icons-react';

interface MergeRequest {
  id: number;
  title: string;
  description?: string;
  state: string;
  author?: { username: string };
  labels?: string[];
  created_at: string;
  updated_at: string;
  iid: number;
}

export function MergeRequestPage({ mrId: mrIid }: { mrId: number }) {
  const [mergeRequest, setMergeRequest] = useState<MergeRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadMergeRequest = async () => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch(`/api/mergerequest/${mrIid}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to load merge request');
      }

      const mrData = await response.json();
      setMergeRequest(mrData);
    } catch (err) {
      console.error('Error loading merge request:', err);
      setError(err instanceof Error ? err.message : 'Failed to load merge request');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMergeRequest();
  }, [mrIid]);
  if (loading) {
    return (
      <Box p="xl" style={{ display: 'flex', justifyContent: 'center' }}>
        <Loader size="lg" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p="xl">
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red">
          {error}
        </Alert>
      </Box>
    );
  }

  if (!mergeRequest) {
    return (
      <Box p="xl">
        <Alert icon={<IconAlertCircle size={16} />} title="Not Found" color="orange">
          Merge request #{mrIid} not found.
        </Alert>
      </Box>
    );
  }

  return (
    <Box p="md">
      <Group justify="space-between" align="flex-start" mb="md">
        <div>
          <Title order={2} mb="xs">
            {mergeRequest.title}
          </Title>
          <Group gap="xs">
            <Badge color={mergeRequest.state === 'opened' ? 'green' : 'gray'} size="sm">
              {mergeRequest.state}
            </Badge>
            {mergeRequest.labels?.map((label) => (
              <Badge key={label} variant="light" size="sm">
                {label}
              </Badge>
            ))}
          </Group>
        </div>
        <Stack align="flex-end" gap="xs">
          <Text size="sm" c="dimmed">
            #{mergeRequest.iid}
          </Text>
          <Group gap="xs">
            <IconUser size={16} />
            <Text size="sm">
              {mergeRequest.author?.username || 'Unknown'}
            </Text>
          </Group>
        </Stack>
      </Group>

      <Card withBorder mb="md">
        <Card.Section withBorder inheritPadding py="sm">
          <Title order={4}>Description</Title>
        </Card.Section>
        <Card.Section inheritPadding py="md">
          <ScrollArea h={400}>
            <Text style={{ whiteSpace: 'pre-wrap' }}>
              {mergeRequest.description || 'No description provided.'}
            </Text>
          </ScrollArea>
        </Card.Section>
      </Card>

      <Group grow>
        <Card withBorder>
          <Card.Section withBorder inheritPadding py="sm">
            <Title order={5}>Created</Title>
          </Card.Section>
          <Card.Section inheritPadding py="md">
            <Text size="sm">
              {new Date(mergeRequest.created_at).toLocaleString()}
            </Text>
          </Card.Section>
        </Card>

        <Card withBorder>
          <Card.Section withBorder inheritPadding py="sm">
            <Title order={5}>Updated</Title>
          </Card.Section>
          <Card.Section inheritPadding py="md">
            <Text size="sm">
              {new Date(mergeRequest.updated_at).toLocaleString()}
            </Text>
          </Card.Section>
        </Card>
      </Group>
    </Box>
  );


}