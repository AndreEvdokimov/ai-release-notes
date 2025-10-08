import React from 'react';
import { Box, Alert } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { MilestonePage } from '../../../components/MilestonePage';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function Page({ params }: PageProps) {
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

  return <MilestonePage milestoneId={milestoneId} />;
}
