import React from 'react';
import { Box, Title, Text, Card, Loader, Alert } from '@mantine/core';
import { IconFlag, IconAlertCircle } from '@tabler/icons-react';

interface MilestonePageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MilestonePage({ params }: MilestonePageProps) {
  const { id } = await params;
  const milestoneId = parseInt(id, 10);

  if (isNaN(milestoneId)) {
    return (
      <Box p="xl">
        <Alert icon={<IconAlertCircle size={16} />} title="Invalid Milestone ID" color="red">
          The milestone ID must be a valid number.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box mb="lg">
        <Title order={2} mb="xs">
          <IconFlag size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
          Release Notes - Milestone #{milestoneId}
        </Title>
        <Text c="dimmed">
          Release notes will be generated for this milestone
        </Text>
      </Box>

      {/* Content Placeholder */}
      <Card withBorder p="xl">
        <Box style={{ textAlign: 'center' }}>
          <IconFlag size={48} color="var(--mantine-color-blue-6)" />
          <Title order={3} mt="md" mb="sm">
            Coming Soon
          </Title>
          <Text c="dimmed">
            Release notes generation for Milestone #{milestoneId} will be implemented here.
            This will include AI-powered analysis of merge requests and automatic changelog generation.
          </Text>
        </Box>
      </Card>
    </Box>
  );
}
