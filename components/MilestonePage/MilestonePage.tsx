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
}

interface ProcessedMR {
    id: number;
    original: MergeRequest;
    cleaned: MergeRequest;
    summary: string;
    technicalDetails: string[];
    userImpact: string;
    category: 'feature' | 'bugfix' | 'refactor' | 'documentation' | 'other';
}

interface ReleaseNotes {
    summary: string;
    features: string[];
    bugfixes: string[];
    technical: string[];
    contributors: string[];
}

interface MilestonePageProps {
    milestoneId: number;
}

export function MilestonePage({ milestoneId }: MilestonePageProps) {
    const [mergeRequests, setMergeRequests] = useState<MergeRequest[]>([]);
    const [selectedMRs, setSelectedMRs] = useState<Set<number>>(new Set());
    const [processedResults, setProcessedResults] = useState<ProcessedMR[]>([]);
    const [releaseNotes, setReleaseNotes] = useState<ReleaseNotes | null>(null);
    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);

    // Load merge requests on mount
    useEffect(() => {
        loadMergeRequests();
    }, [milestoneId]);

    const loadMergeRequests = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await fetch(`/api/milestone/${milestoneId}/mergeRequests`);
            if (!response.ok) {
                throw new Error('Failed to load merge requests');
            }

            const data = await response.json();
            setMergeRequests(data.items || []);
        } catch (err) {
            console.error('Error loading merge requests:', err);
            setError(err instanceof Error ? err.message : 'Failed to load merge requests');
        } finally {
            setLoading(false);
        }
    };

    const processSelectedMRs = async () => {
        if (selectedMRs.size === 0) return;

        try {
            setProcessing(true);
            setError(null);
            setProgress(0);

            const response = await fetch(`/api/milestone/${milestoneId}/process`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mergeRequestIds: Array.from(selectedMRs)
                })
            });

            if (!response.ok) {
                throw new Error('Failed to process merge requests');
            }

            const data = await response.json();

            setProcessedResults(data.processedMRs || []);
            setReleaseNotes(data.releaseNotes || null);

            // Show any processing errors
            if (data.errors && data.errors.length > 0) {
                console.warn('Processing errors:', data.errors);
            }

        } catch (err) {
            console.error('Error processing merge requests:', err);
            setError(err instanceof Error ? err.message : 'Failed to process merge requests');
        } finally {
            setProcessing(false);
            setProgress(100);
        }
    };

    const toggleMRSelection = (mrId: number) => {
        const newSelected = new Set(selectedMRs);
        if (newSelected.has(mrId)) {
            newSelected.delete(mrId);
        } else {
            newSelected.add(mrId);
        }
        setSelectedMRs(newSelected);
    };

    const selectAllMRs = () => {
        setSelectedMRs(new Set(mergeRequests.map(mr => mr.id)));
    };

    const clearSelection = () => {
        setSelectedMRs(new Set());
    };

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'feature': return <IconSparkles size={16} />;
            case 'bugfix': return <IconBug size={16} />;
            case 'refactor': return <IconCode size={16} />;
            case 'documentation': return <IconFileText size={16} />;
            default: return <IconFlag size={16} />;
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'feature': return 'blue';
            case 'bugfix': return 'red';
            case 'refactor': return 'orange';
            case 'documentation': return 'green';
            default: return 'gray';
        }
    };

    if (loading) {
        return (
            <Box p="xl" style={{ textAlign: 'center' }}>
                <Loader size="xl" />
                <Text mt="md">Loading merge requests...</Text>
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

    return (
        <Box>
            {/* Header */}
            <Box mb="lg">
                <Title order={2} mb="xs">
                    <IconFlag size={24} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Release Notes - Milestone #{milestoneId}
                </Title>
                <Text c="dimmed">
                    Generate AI-powered release notes from merge requests
                </Text>
            </Box>

            {/* Merge Requests Section */}
            <Card withBorder mb="lg">
                <Group justify="space-between" mb="md">
                    <Title order={3}>Merge Requests ({mergeRequests.length})</Title>
                    <Group>
                        <Button variant="light" onClick={selectAllMRs}>
                            Select All
                        </Button>
                        <Button variant="light" onClick={clearSelection}>
                            Clear
                        </Button>
                        <Button
                            leftSection={<IconRobot size={16} />}
                            loading={processing}
                            onClick={processSelectedMRs}
                            disabled={selectedMRs.size === 0}
                        >
                            Process Selected ({selectedMRs.size})
                        </Button>
                        <ActionIcon variant="light" onClick={loadMergeRequests}>
                            <IconRefresh size={16} />
                        </ActionIcon>
                    </Group>
                </Group>

                {processing && (
                    <Box mb="md">
                        <Text size="sm" c="dimmed" mb="xs">
                            Processing merge requests with AI...
                        </Text>
                        <Progress value={progress} animated />
                    </Box>
                )}

                <ScrollArea h={700}>
                    <Stack gap="xs">
                        {mergeRequests.map((mr) => (
                            <Card key={mr.id} withBorder p="sm">
                                <Group justify="space-between" align="flex-start">
                                    <Box style={{ flex: 1 }}>
                                        <Group mb="xs">
                                            <Checkbox
                                                checked={selectedMRs.has(mr.id)}
                                                onChange={() => toggleMRSelection(mr.id)}
                                            />
                                            <Text fw={500} lineClamp={1}>
                                                {mr.title}
                                            </Text>
                                            <Badge size="sm" variant="light">
                                                {mr.state}
                                            </Badge>
                                        </Group>

                                        {mr.description && (
                                            <Text size="sm" c="dimmed" lineClamp={2} mb="xs">
                                                {mr.description}
                                            </Text>
                                        )}

                                        <Group gap="xs">
                                            <Text size="xs" c="dimmed">
                                                Author: {mr.author?.username || 'Unknown'}
                                            </Text>
                                            {mr.labels && mr.labels.length > 0 && (
                                                <Group gap={4}>
                                                    {mr.labels.slice(0, 3).map((label) => (
                                                        <Badge key={label} size="xs" variant="dot">
                                                            {label}
                                                        </Badge>
                                                    ))}
                                                </Group>
                                            )}
                                        </Group>
                                    </Box>
                                </Group>
                            </Card>
                        ))}
                    </Stack>
                </ScrollArea>
            </Card>

            {/* Processed Results Section */}
            {processedResults.length > 0 && (
                <Card withBorder mb="lg">
                    <Title order={3} mb="md">
                        AI Processed Results ({processedResults.length})
                    </Title>

                    <Accordion multiple>
                        {processedResults.map((processed) => (
                            <Accordion.Item key={processed.id} value={`mr-${processed.id}`}>
                                <Accordion.Control>
                                    <Group>
                                        {getCategoryIcon(processed.category)}
                                        <Text fw={500}>{processed.original.title}</Text>
                                        <Badge
                                            size="sm"
                                            color={getCategoryColor(processed.category)}
                                            variant="light"
                                        >
                                            {processed.category}
                                        </Badge>
                                    </Group>
                                </Accordion.Control>
                                <Accordion.Panel>
                                    <Stack gap="md">
                                        <Box>
                                            <Text fw={500} mb="xs">AI Summary:</Text>
                                            <Text>{processed.summary}</Text>
                                        </Box>

                                        <Box>
                                            <Text fw={500} mb="xs">User Impact:</Text>
                                            <Text>{processed.userImpact}</Text>
                                        </Box>

                                        {processed.technicalDetails.length > 0 && (
                                            <Box>
                                                <Text fw={500} mb="xs">Technical Details Removed:</Text>
                                                <Group gap={4}>
                                                    {processed.technicalDetails.map((detail, index) => (
                                                        <Badge key={index} size="sm" variant="outline">
                                                            {detail}
                                                        </Badge>
                                                    ))}
                                                </Group>
                                            </Box>
                                        )}
                                    </Stack>
                                </Accordion.Panel>
                            </Accordion.Item>
                        ))}
                    </Accordion>
                </Card>
            )}

            {/* Release Notes Section */}
            {releaseNotes && (
                <Card withBorder>
                    <Title order={3} mb="md">
                        Release Notes Summary
                    </Title>

                    <Stack gap="md">
                        <Box>
                            <Text fw={500} mb="xs">Overall Summary:</Text>
                            <Text>{releaseNotes.summary}</Text>
                        </Box>

                        {releaseNotes.features.length > 0 && (
                            <Box>
                                <Text fw={500} mb="xs">✨ Features:</Text>
                                <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                                    {releaseNotes.features.map((feature, index) => (
                                        <li key={index}>{feature}</li>
                                    ))}
                                </ul>
                            </Box>
                        )}

                        {releaseNotes.bugfixes.length > 0 && (
                            <Box>
                                <Text fw={500} mb="xs">🐛 Bug Fixes:</Text>
                                <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                                    {releaseNotes.bugfixes.map((fix, index) => (
                                        <li key={index}>{fix}</li>
                                    ))}
                                </ul>
                            </Box>
                        )}

                        {releaseNotes.technical.length > 0 && (
                            <Box>
                                <Text fw={500} mb="xs">🔧 Technical Changes:</Text>
                                <ul style={{ margin: 0, paddingLeft: '1.5rem' }}>
                                    {releaseNotes.technical.map((change, index) => (
                                        <li key={index}>{change}</li>
                                    ))}
                                </ul>
                            </Box>
                        )}

                        {releaseNotes.contributors.length > 0 && (
                            <Box>
                                <Text fw={500} mb="xs">👥 Contributors:</Text>
                                <Group gap={4} mt="xs">
                                    {releaseNotes.contributors.map((contributor, index) => (
                                        <Badge key={index} variant="light">
                                            {contributor}
                                        </Badge>
                                    ))}
                                </Group>
                            </Box>
                        )}
                    </Stack>
                </Card>
            )}
        </Box>
    );
}
