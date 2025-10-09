'use client';

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Box, Title, Text, Card, Loader, Alert, Button, Group, Badge,
    Checkbox, Stack, Progress, Collapse, Accordion, ScrollArea,
    ActionIcon, Tooltip, TextInput, Select, MultiSelect
} from '@mantine/core';
import {
    IconFlag, IconAlertCircle, IconRobot, IconCheck, IconX,
    IconRefresh, IconChevronDown, IconChevronRight, IconCode,
    IconUser, IconBug, IconSparkles, IconFileText
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';

interface MergeRequest {
    id: number;
    iid: number;
    title: string;
    description?: string;
    state: string;
    author?: { username: string };
    labels?: string[];
    created_at: string;
    updated_at: string;
    web_url: string;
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
    const router = useRouter();
    const [selectedMRs, setSelectedMRs] = useState<Set<number>>(new Set());
    const [processedResults, setProcessedResults] = useState<ProcessedMR[]>([]);
    const [releaseNotes, setReleaseNotes] = useState<ReleaseNotes | null>(null);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [processError, setProcessError] = useState<string | null>(null);

    // Filter states
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [labelFilters, setLabelFilters] = useState<string[]>([]);

    // Clear selections when milestone changes
    useEffect(() => {
        setSelectedMRs(new Set());
        setProcessedResults([]);
        setReleaseNotes(null);
    }, [milestoneId]);

    // Load merge requests with React Query caching
    const {
        data: mergeRequests = [],
        isLoading,
        error,
        refetch,
        isRefetching
    } = useQuery({
        queryKey: ['milestone', milestoneId, 'mergeRequests'],
        queryFn: async () => {
            const response = await fetch(`/api/milestone/${milestoneId}/mergeRequests`);
            if (!response.ok) {
                throw new Error('Failed to load merge requests');
            }
            const data = await response.json();
            return data.items || [];
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes
        retry: 1,
        refetchOnWindowFocus: false,
    });

    // Filter merge requests based on current filters
    const getFilteredMRs = () => {
        return mergeRequests.filter((mr: any) => {
            // Text search filter
            if (searchText) {
                const searchLower = searchText.toLowerCase();
                const matchesTitle = mr.title?.toLowerCase().includes(searchLower);
                const matchesDescription = mr.description?.toLowerCase().includes(searchLower);
                if (!matchesTitle && !matchesDescription) return false;
            }

            // Status filter
            if (statusFilter && mr.state !== statusFilter) {
                return false;
            }

            // Label filters
            if (labelFilters.length > 0) {
                const hasMatchingLabel = labelFilters.some(filterLabel =>
                    mr.labels?.includes(filterLabel)
                );
                if (!hasMatchingLabel) return false;
            }

            return true;
        });
    };

    // Get unique labels from all MRs for filter dropdown
    const getUniqueLabels = (): string[] => {
        const allLabels = mergeRequests.flatMap((mr: any) => mr.labels || []);
        return Array.from(new Set(allLabels as string[])).sort();
    };

    // Clear all filters
    const clearFilters = () => {
        setSearchText('');
        setStatusFilter(null);
        setLabelFilters([]);
    };

    const processSelectedMRs = async () => {
        if (selectedMRs.size === 0) return;

        try {
            setProcessing(true);
            setProcessError(null);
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
            setProcessError(err instanceof Error ? err.message : 'Failed to process merge requests');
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
        setSelectedMRs(new Set(getFilteredMRs().map((mr: any) => mr.id)));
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

    if (isLoading) {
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
                    {error.message || 'Failed to load merge requests'}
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
                        <ActionIcon
                            variant="light"
                            onClick={() => refetch()}
                            loading={isRefetching}
                        >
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

                {/* Filters */}
                <Card withBorder mb="md">
                    <Card.Section withBorder inheritPadding py="sm">
                        <Group justify="space-between" align="center">
                            <Title order={4}>Фильтры Merge Requests</Title>
                            <Button
                                variant="light"
                                size="xs"
                                onClick={clearFilters}
                                disabled={!searchText && !statusFilter && labelFilters.length === 0}
                            >
                                Очистить фильтры
                            </Button>
                        </Group>
                    </Card.Section>
                    <Card.Section inheritPadding py="md">
                        <Stack gap="md">
                            <TextInput
                                placeholder="Поиск по названию или описанию..."
                                value={searchText}
                                onChange={(event) => setSearchText(event.currentTarget.value)}
                                leftSection={<IconCode size={16} />}
                            />

                            <Group grow>
                                <Select
                                    placeholder="Статус"
                                    value={statusFilter}
                                    onChange={setStatusFilter}
                                    data={[
                                        { value: 'opened', label: 'Открытые' },
                                        { value: 'closed', label: 'Закрытые' },
                                        { value: 'merged', label: 'Слитые' },
                                    ]}
                                    clearable
                                />

                                <MultiSelect
                                    placeholder="Лейблы"
                                    value={labelFilters}
                                    onChange={setLabelFilters}
                                    data={getUniqueLabels().map(label => ({ value: label, label }))}
                                    searchable
                                    clearable
                                />
                            </Group>

                            <Group justify="space-between">
                                <Text size="sm" c="dimmed">
                                    Показано: {getFilteredMRs().length} из {mergeRequests.length} MR
                                </Text>
                                {labelFilters.length > 0 && (
                                    <Group gap="xs">
                                        <Text size="sm">Активные лейблы:</Text>
                                        {labelFilters.map(label => (
                                            <Badge key={label} size="sm" variant="light">
                                                {label}
                                            </Badge>
                                        ))}
                                    </Group>
                                )}
                            </Group>
                        </Stack>
                    </Card.Section>
                </Card>

                <ScrollArea h={500}>
                    <Stack gap="xs">
                        {getFilteredMRs().map((mr: any) => (
                            <Card key={mr.id} withBorder p="sm">
                                <Group justify="space-between" align="flex-start">
                                    <Box style={{ flex: 1 }}>
                                        <Group mb="xs">
                                            <Checkbox
                                                checked={selectedMRs.has(mr.id)}
                                                onChange={() => toggleMRSelection(mr.id)}
                                            />
                                            <Text fw={500} lineClamp={1}>
                                            [{mr.iid}] {mr.title}
                                            </Text>
                                            <Badge size="sm" variant="light">
                                                {mr.state}
                                            </Badge>
                                            <Button size="xs" variant="light" color="green"
                                            onClick={()=> router.push(`/mergerequest/${mr.iid}`)}
>                                                Description
                                            </Button>
                                            <Button size="xs" variant="light" color="green"
                                            onClick={()=> window.open(mr.web_url, '_blank')}
>                                                Open in service
                                            </Button>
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
                                                    {mr.labels.slice(0, 3).map((label: string) => (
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

            {/* Processing Error */}
            {processError && (
                <Alert icon={<IconAlertCircle size={16} />} title="Processing Error" color="red" mb="lg">
                    {processError}
                </Alert>
            )}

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
