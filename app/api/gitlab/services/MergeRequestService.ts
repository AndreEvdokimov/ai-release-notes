import { GitLabClient } from '../client/GitLabClient';
import { MergeRequestFilter } from '../filters/MergeRequestFilter';
import {
  FilterSettings,
  MergeRequest,
  MergeRequestOrderBy,
  MergeRequestQuery,
  MergeRequestResult,
  MergeRequestSort,
} from '../types';
import { QueryValidator } from '../utils/validator';

/**
 * Service for managing GitLab merge requests
 */
export class MergeRequestService {
  /**
   * Create merge request service
   * @param client GitLab API client
   */
  constructor(private readonly client: GitLabClient) {}

  /**
   * Get merge requests with optional filtering
   * @param query Query parameters for merge request filtering
   * @param filterSettings Optional filter settings to apply
   * @returns Promise resolving to merge request result with items, summary and pagination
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
      pagination: this.createPagination(allMRs, query),
    };
  }

  /**
   * Fetch merge requests from GitLab API
   * @param query Query parameters for merge request filtering
   * @returns Promise resolving to array of merge requests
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
        orderBy: query.orderBy ?? MergeRequestOrderBy.CreatedAt,
        sort: query.sort ?? MergeRequestSort.Desc,
        perPage,
        page: currentPage,
      };

      /** Page of merge requests */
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
   * @param original Original array of merge requests
   * @param filtered Filtered array of merge requests
   * @returns Summary statistics object
   */
  private createSummary(original: MergeRequest[], filtered: MergeRequest[]) {
    const stateCount = original.reduce(
      (acc, mr) => {
        acc[mr.state] = (acc[mr.state] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      total: original.length,
      opened: stateCount.opened || 0,
      closed: stateCount.closed || 0,
      merged: stateCount.merged || 0,
      filtered: filtered.length,
    };
  }

  /**
   * Create pagination metadata
   * @param items Array of merge requests
   * @param query Query parameters used for fetching
   * @returns Pagination metadata object
   */
  private createPagination(items: MergeRequest[], query: MergeRequestQuery) {
    const perPage = query.perPage ?? 100;
    const maxPages = query.maxPages ?? Infinity;

    // Compute how many pages we've actually fetched
    const pagesFetched = items.length > 0 ? Math.ceil(items.length / perPage) : 0;

    // currentPage represents the last page we've loaded
    // If we loaded 2 pages, we're "on" page 2
    const currentPage = pagesFetched;

    // We don't know the actual total pages, so we set it to what we've fetched
    const totalPages = pagesFetched;

    // Determine if there are more pages available
    // We can only know this if we've reached maxPages limit AND the last page was full
    const hasMore = pagesFetched >= maxPages && items.length % perPage === 0;

    return {
      currentPage, // Last page we've loaded
      totalPages, // Pages loaded so far (we don't know total)
      totalItems: items.length,
      hasMore,
    };
  }
}
