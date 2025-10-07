/**
 * Примеры использования GitLab API v2.0 в React
 */

import React, { useState, useEffect, useCallback } from 'react';
import { gitlab, initializeGitLab, MergeRequestResult, Milestone } from './index';
import { MergeRequestOrderBy, MergeRequestSort, MergeRequestState } from './types';

// ===== Инициализация (в _app.tsx или root компоненте) =====

export function initializeGitLabApi() {
    initializeGitLab({
        host: process.env.GITLAB_HOST!,
        token: process.env.GITLAB_TOKEN!,
        rateLimit: { requests: 100, period: 60000 },
        retry: { attempts: 3, delay: 1000 }
    });
}

// ===== React Hook для GitLab API =====

export function useGitLab() {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        if (!gitlab.isInitialized) {
            initializeGitLabApi();
        }
        setIsReady(gitlab.isInitialized);
    }, []);

    return {
        mergeRequests: gitlab.mergeRequests,
        milestones: gitlab.milestones,
        isReady
    };
}

// ===== Компонент: Селектор Milestone =====

interface MilestoneSelectorProps {
    projectId: string;
    onSelect: (milestoneId: string) => void;
}

export const MilestoneSelector: React.FC<MilestoneSelectorProps> = ({
    projectId,
    onSelect
}) => {
    const { milestones, isReady } = useGitLab();
    const [items, setItems] = useState<Milestone[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isReady && projectId) {
            loadMilestones();
        }
    }, [isReady, projectId]);

    const loadMilestones = async () => {
        setLoading(true);
        setError(null);

        try {
            const result = await milestones.getMilestones({
                projectId,
                state: MergeRequestState.Opened,
                perPage: 100
            });

            setItems(result.items);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load milestones');
        } finally {
            setLoading(false);
        }
    };

    if (!isReady) return <div>Initializing GitLab API...</div>;
    if (loading) return <div>Loading milestones...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <select onChange={(e) => onSelect(e.target.value)} className="milestone-select">
            <option value="">Select milestone</option>
            {items.map(milestone => (
                <option key={milestone.id} value={milestone.id}>
                    {milestone.title}
                </option>
            ))}
        </select>
    );
};

// ===== Компонент: Список Merge Requests =====

interface MergeRequestListProps {
    projectId: string;
    milestoneId?: string;
}

export const MergeRequestList: React.FC<MergeRequestListProps> = ({
    projectId,
    milestoneId
}) => {
    const { mergeRequests, isReady } = useGitLab();
    const [result, setResult] = useState<MergeRequestResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadMRs = useCallback(async () => {
        if (!isReady || !projectId) return;

        setLoading(true);
        setError(null);

        try {
            const mrResult = await mergeRequests.getMergeRequests({
                projectId,
                state: MergeRequestState.Opened,
                milestone: milestoneId,
                perPage: 50,
                maxPages: 3, // Ограничение на 3 страницы
                orderBy: MergeRequestOrderBy.UpdatedAt,
                sort: MergeRequestSort.Desc
            }, {
                // Фильтры
                excludedLabels: ['wontfix', 'duplicate', 'invalid'],
                excludedSubstrings: ['WIP:', 'DRAFT:', '[skip ci]']
            });

            setResult(mrResult);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load MRs');
        } finally {
            setLoading(false);
        }
    }, [isReady, projectId, milestoneId, mergeRequests]);

    useEffect(() => {
        loadMRs();
    }, [loadMRs]);

    if (!isReady) return <div>Initializing GitLab API...</div>;
    if (loading) return <div>Loading merge requests...</div>;
    if (error) return <div className="error">Error: {error}</div>;
    if (!result) return null;

    const { items, summary, pagination } = result;

    return (
        <div className="mr-list-container">
            {/* Статистика */}
            <div className="summary">
                <h3>Summary</h3>
                <div className="stats">
                    <span>Total: {summary.total}</span>
                    <span>Opened: {summary.opened}</span>
                    <span>Closed: {summary.closed}</span>
                    <span>Merged: {summary.merged}</span>
                    <span>After filters: {summary.filtered}</span>
                </div>
            </div>

            {/* Список MR */}
            <div className="mr-list">
                {items.map(mr => (
                    <div key={mr.id} className="mr-item">
                        <div className="mr-header">
                            <h4>
                                <a href={mr.web_url} target="_blank" rel="noopener noreferrer">
                                    {mr.title}
                                </a>
                            </h4>
                            <span className={`state state-${mr.state}`}>
                                {mr.state}
                            </span>
                        </div>

                        {mr.description && (
                            <p className="mr-description">{mr.description}</p>
                        )}

                        <div className="mr-meta">
                            <span>Author: {mr.author.name as string}</span>
                            <span>Updated: {new Date(mr.updated_at).toLocaleDateString()}</span>
                        </div>

                        {mr.labels && mr.labels.length > 0 && (
                            <div className="labels">
                                {mr.labels.map(label => (
                                    <span key={label} className="label">
                                        {label}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Пагинация */}
            {pagination.hasMore && (
                <div className="pagination-info">
                    Showing {items.length} of {pagination.totalItems} items
                    (loaded {pagination.currentPage} of {pagination.totalPages} pages)
                </div>
            )}
        </div>
    );
};

// ===== Advanced: Ручное управление загрузкой =====

export function useMergeRequests(projectId: string) {
    const { mergeRequests, isReady } = useGitLab();
    const [data, setData] = useState<MergeRequestResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const load = useCallback(async (maxPages = 5) => {
        if (!isReady) return;

        setLoading(true);
        setError(null);

        try {
            const result = await mergeRequests.getMergeRequests({
                projectId,
                state: MergeRequestState.Opened,
                maxPages,
                perPage: 100
            });

            setData(result);
        } catch (err) {
            setError(err as Error);
        } finally {
            setLoading(false);
        }
    }, [isReady, projectId, mergeRequests]);

    return { data, loading, error, load, isReady };
}

// ===== Пример использования с фильтрацией на клиенте =====

export const FilterableMRList: React.FC<{ projectId: string }> = ({ projectId }) => {
    const [excludedLabels, setExcludedLabels] = useState<string[]>(['bug']);
    const { data, loading, load } = useMergeRequests(projectId);

    useEffect(() => {
        load();
    }, [load]);

    if (loading) return <div>Loading...</div>;
    if (!data) return null;

    return (
        <div>
            <div className="filters">
                <label>
                    Exclude labels:
                    <input
                        type="text"
                        value={excludedLabels.join(', ')}
                        onChange={(e) => setExcludedLabels(
                            e.target.value.split(',').map(s => s.trim())
                        )}
                    />
                </label>
                <button onClick={() => load()}>Reload</button>
            </div>

            <div>
                Found {data.summary.filtered} merge requests
            </div>
        </div>
    );
};

// ===== CSS Стили (пример) =====

export const styles = `
.mr-list-container {
    padding: 20px;
}

.summary {
    background: #f5f5f5;
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 20px;
}

.stats {
    display: flex;
    gap: 15px;
}

.mr-item {
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    padding: 15px;
    margin-bottom: 10px;
}

.mr-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
}

.state {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
}

.state-opened {
    background: #28a745;
    color: white;
}

.state-merged {
    background: #6f42c1;
    color: white;
}

.labels {
    display: flex;
    gap: 5px;
    margin-top: 10px;
}

.label {
    background: #e1f5fe;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
}
`;
