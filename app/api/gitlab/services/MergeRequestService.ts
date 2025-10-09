import { GitLabClient } from '../client/GitLabClient';
import { MergeRequestQuery, MergeRequestResult, FilterSettings, MergeRequest, MergeRequestOrderBy, MergeRequestSort } from '../types';
import { MergeRequestFilter } from '../filters/MergeRequestFilter';
import { QueryValidator } from '../utils/validator';

/**
 * Service for managing GitLab merge requests
 */
export class MergeRequestService {
    constructor(private readonly client: GitLabClient) {}

    /**
     * Get a single merge request by ID
     */
    async getMergeRequest(
        projectId: string | number,
        mergeRequestId: number
    ): Promise<MergeRequest | null> {
        QueryValidator.validateProjectId(projectId);

        try {
            return await this.client.execute<MergeRequest>(
                () => this.client.gitlab.MergeRequests.show(projectId, mergeRequestId),
                `fetch MR ${mergeRequestId}`
            );
        } catch (error) {
            // Return null for not found errors
            if (error instanceof Error && error.message.includes('404')) {
                return null;
            }
            throw error;
        }
    }

    /**
     * Get merge requests with optional filtering
     */
    async getMergeRequests(
        query: MergeRequestQuery,
        filterSettings?: FilterSettings
    ): Promise<MergeRequestResult> {
        // Validate query
        QueryValidator.validateProjectId(query.projectId);
        QueryValidator.validatePagination(query.perPage);
        QueryValidator.validateMaxPages(query.maxPages);

        // Fetch merge requests
        const allMRs = await this.fetchMergeRequests(query);

        // Apply filters
        const filteredMRs = MergeRequestFilter.apply(allMRs, filterSettings);

        // Return result with summary
        return {
            items: filteredMRs,
            summary: this.createSummary(allMRs, filteredMRs),
            pagination: this.createPagination(allMRs, query)
        };
    }

    /**
     * Fetch merge requests from GitLab API
     */
    private async fetchMergeRequests(query: MergeRequestQuery): Promise<MergeRequest[]> {
        const perPage = query.perPage ?? 100;
        const maxPages = query.maxPages ?? Infinity;
        const allMRs: MergeRequest[] = [];

        let currentPage = 1;

        while (currentPage <= maxPages) {
            const params = {
                projectId: query.projectId,
                state: query.state,
                labels: query.labels?.join(','),
                milestone: query.milestone,
                createdAfter: query.createdAfter?.toISOString(),
                updatedAfter: query.updatedAfter?.toISOString(),
                orderBy: query.orderBy ??  MergeRequestOrderBy.CreatedAt,
                sort: query.sort ?? MergeRequestSort.Desc,
                perPage,
                page: currentPage,
            };

            /** Страница, содержащая MRs */
            const mrsPage: MergeRequest[] = await this.client.execute<MergeRequest[]>(
                () => this.client.gitlab.MergeRequests.all(params),
                `fetch MRs page ${currentPage}`
            );

            allMRs.push(...mrsPage);

            // Stop if this was the last page
            if (mrsPage.length < perPage) break;
            
            currentPage++;
        }

        return allMRs;
    }

    /**
     * Create summary statistics
     */
    private createSummary(original: MergeRequest[], filtered: MergeRequest[]) {
        const stateCount = original.reduce((acc, mr) => {
            acc[mr.state] = (acc[mr.state] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            total: original.length,
            opened: stateCount.opened || 0,
            closed: stateCount.closed || 0,
            merged: stateCount.merged || 0,
            filtered: filtered.length
        };
    }

    /**
     * Create pagination metadata
     */
    private createPagination(items: MergeRequest[], query: MergeRequestQuery) {
        const perPage = query.perPage ?? 100;
        const totalPages = Math.ceil(items.length / perPage);

        return {
            currentPage: 1,
            totalPages,
            totalItems: items.length,
            hasMore: totalPages > 1
        };
    }
}
