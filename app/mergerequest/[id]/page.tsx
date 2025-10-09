import React from 'react';
import { Box, Alert } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { MergeRequestPage } from '../../../components/MergeRequestPage';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function Page({params}: PageProps) {
    const { id } = await params;
    const mergeRequestId = parseInt(id, 10);

    if (mergeRequestId === undefined) {
        return (
        <Box p="xl">
            <Alert icon={<IconAlertCircle size={16} />} title="Invalid Merge Request ID" color="red">
                The merge request ID is *undefined*.
            </Alert>
        </Box>
        )
    }

    if (isNaN(mergeRequestId)) {
        return (
            <Box p="xl">
                <Alert icon={<IconAlertCircle size={16} />} title="Invalid Merge Request ID" color="red">
                    The merge request ID must be a valid number.
                </Alert>
            </Box>
        );
    }

    return <MergeRequestPage mrId={mergeRequestId} />;
}