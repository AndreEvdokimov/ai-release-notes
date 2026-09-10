import { Types } from '@gitbeaker/node';
import { GitLabClient } from '../client/GitLabClient';
import { GitLabApiError, Milestone, MilestoneQuery, MilestoneResult } from '../types';
import { QueryValidator } from '../utils/validator';

/**
 * Service for managing GitLab milestones
 */
export class MilestoneService {
  /**
   * Create milestone service
   * @param client GitLab API client
   */
  constructor(private readonly client: GitLabClient) {}

  /**
   * Get milestones for a project
   * @param query Query parameters for milestone filtering
   * @returns Promise resolving to milestone result with items and summary
   */
  async getMilestones(query: MilestoneQuery): Promise<MilestoneResult> {
    // Validate query
    QueryValidator.validateProjectId(query.projectId);
    QueryValidator.validatePagination(query.perPage, query.page);

    // Fetch milestones
    const milestones = await this.client.execute<Types.MilestoneSchema[]>(
      () =>
        this.client.gitlab.ProjectMilestones.all(query.projectId, {
          state: query.state,
          perPage: query.perPage ?? 100,
          page: query.page ?? 1,
        }),
      'fetch milestones'
    );

    return {
      items: milestones,
      summary: this.createSummary(milestones),
    };
  }

  /**
   * Get single milestone by ID
   * @param projectId Project ID or path
   * @param milestoneId Milestone ID
   * @returns Promise resolving to milestone or null if not found
   */
  async getMilestone(projectId: string | number, milestoneId: number): Promise<Milestone | null> {
    QueryValidator.validateProjectId(projectId);

    try {
      return await this.client.execute(
        () => this.client.gitlab.ProjectMilestones.show(projectId, milestoneId),
        `fetch milestone ${milestoneId}`
      );
    } catch (error) {
      // Return null if milestone not found (404)
      if (error instanceof GitLabApiError && error.statusCode === 404) {
        console.error(error);
        return null;
      }
      throw error;
    }
  }

  /**
   * Create summary statistics
   * @param milestones Array of milestones to summarize
   * @returns Summary statistics object
   */
  private createSummary(milestones: Milestone[]) {
    let stateCount = null; 
    if (Array.isArray(milestones)) {
      stateCount = milestones.reduce(
        (acc, milestone) => {
          const state = milestone.state || 'unknown';
          acc[state] = (acc[state] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>
      );
  }
    return {
      total: milestones.length,
      active: stateCount?.active || 0,
      closed: stateCount?.closed || 0,
    };
  }
}
