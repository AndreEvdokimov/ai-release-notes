import { Types } from '@gitbeaker/node';
import { GitLabClient } from '../client/GitLabClient';
import { MilestoneQuery, MilestoneResult, Milestone, MergeRequest } from '../types';
import { QueryValidator } from '../utils/validator';

/**
 * Service for managing GitLab milestones
 */
export class MilestoneService {
    constructor(private readonly client: GitLabClient) {}

    /**
     * Get milestones for a project
     */
    async getMilestones(query: MilestoneQuery): Promise<MilestoneResult> {
        // Validate query
        QueryValidator.validateProjectId(query.projectId);
        QueryValidator.validatePagination(query.perPage, query.page);

        // Fetch milestones
        const milestones = await this.client.execute<Types.MilestoneSchema[]>(
            () => this.client.gitlab.ProjectMilestones.all(query.projectId, {
                state: query.state,
                perPage: query.perPage ?? 100,
                page: query.page ?? 1
            }),
            'fetch milestones'
        );

        return {
            items: milestones,
            summary: this.createSummary(milestones)
        };
    }

    /**
     * Get single milestone by ID
     */
    async getMilestone(
        projectId: string | number,
        milestoneId: number
    ): Promise<Milestone | null> {
        QueryValidator.validateProjectId(projectId);

        try {
            return await this.client.execute(
                () => this.client.gitlab.ProjectMilestones.show(projectId, milestoneId),
                `fetch milestone ${milestoneId}`
            );
        } catch (error) {
            // Return null if milestone not found (404)
            if ((error as any)?.response?.status === 404) {
                return null;
            }
            throw error;
        }
    }

    /**
     * Get merge requests for a specific milestone
     */
    async getMergeRequestsForMilestone(
        projectId: string | number,
        milestoneId: number
    ): Promise<MergeRequest[]> {
        QueryValidator.validateProjectId(projectId);

        return await this.client.execute<MergeRequest[]>(
            () => this.client.gitlab.ProjectMilestones.mergeRequests(projectId, milestoneId),
            `fetch MRs for milestone ${milestoneId}`
        );
    }

    /**
     * Create summary statistics
     */
    private createSummary(milestones: Milestone[]) {
        const stateCount = milestones.reduce((acc, milestone) => {
            const state = milestone.state || 'unknown';
            acc[state] = (acc[state] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return {
            total: milestones.length,
            active: stateCount.active || 0,
            closed: stateCount.closed || 0
        };
    }
}
