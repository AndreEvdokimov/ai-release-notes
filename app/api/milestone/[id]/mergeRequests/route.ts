import { NextRequest, NextResponse } from 'next/server';
import { gitlab, initializeGitLab } from '../../../gitlab';
import { ProjectSettingsService } from '../../../../../lib/prisma';
import { MergeRequestFilter } from '../../../gitlab/filters/MergeRequestFilter';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const milestoneId = parseInt(id, 10);

        if (isNaN(milestoneId)) {
            return NextResponse.json(
                { error: 'Invalid milestone ID' },
                { status: 400 }
            );
        }

        // Parse query parameters
        const { searchParams } = new URL(request.url);
        const state = searchParams.get('state');

        // Validate state parameter
        const validStates = ['opened', 'closed', 'merged', 'locked'] as const;
        type ValidState = typeof validStates[number];

        if (state && !validStates.includes(state as ValidState)) {
            return NextResponse.json(
                { error: `Invalid state parameter. Must be one of: ${validStates.join(', ')}` },
                { status: 400 }
            );
        }

        // Get project settings
        const settings = await ProjectSettingsService.getSettings();

        if (!settings?.gitlabProjectId) {
            return NextResponse.json(
                { error: 'GitLab project ID not configured' },
                { status: 400 }
            );
        }

        // Initialize GitLab API if not initialized
        if (!gitlab.isInitialized) {
            if (!process.env.GITLAB_HOST || !process.env.GITLAB_TOKEN) {
                return NextResponse.json(
                    { error: 'GitLab configuration not found. Please check environment variables.' },
                    { status: 500 }
                );
            }

            initializeGitLab({
                host: process.env.GITLAB_HOST,
                token: process.env.GITLAB_TOKEN,
            });
        }

        // Get merge requests for the milestone
        let mergeRequests = await gitlab.milestones.getMergeRequestsForMilestone(
            settings.gitlabProjectId,
            milestoneId
        );

        // Apply state filter if specified
        if (state) {
            mergeRequests = mergeRequests.filter(mr => mr.state === state);
        }

        // Apply user filters
        const filterSettings = {
            excludedLabels: settings.excludedLabels ? settings.excludedLabels.split(',') : [],
            excludedSubstrings: settings.excludedSubstrings ? settings.excludedSubstrings.split(',') : [],
            excludedAuthors: settings.excludedAuthors ? settings.excludedAuthors.split(',') : [],
            excludedAssignees: settings.excludedAssignees ? settings.excludedAssignees.split(',') : [],
            excludedReviewers: settings.excludedReviewers ? settings.excludedReviewers.split(',') : [],
            createdAfter: settings.createdAfter || undefined,
            createdBefore: settings.createdBefore || undefined,
            updatedAfter: settings.updatedAfter || undefined,
            updatedBefore: settings.updatedBefore || undefined,
            caseSensitive: settings.caseSensitive || false
        };

        const filteredMRs = MergeRequestFilter.apply(mergeRequests, filterSettings);

        return NextResponse.json({
            items: filteredMRs,
            summary: {
                total: mergeRequests.length,
                filtered: filteredMRs.length,
                excludedByState: state ? 0 : 0, // Will be calculated later if needed
                excludedByUserFilters: mergeRequests.length - filteredMRs.length
            },
            filters: {
                state: state || 'all',
                excludedLabels: filterSettings.excludedLabels,
                excludedSubstrings: filterSettings.excludedSubstrings,
                excludedAuthors: filterSettings.excludedAuthors,
                excludedAssignees: filterSettings.excludedAssignees,
                excludedReviewers: filterSettings.excludedReviewers,
                createdAfter: filterSettings.createdAfter,
                createdBefore: filterSettings.createdBefore,
                updatedAfter: filterSettings.updatedAfter,
                updatedBefore: filterSettings.updatedBefore,
                caseSensitive: filterSettings.caseSensitive
            }
        });

    } catch (error) {
        console.error('Error fetching merge requests for milestone:', error);
        return NextResponse.json(
            { error: 'Failed to fetch merge requests' },
            { status: 500 }
        );
    }
}
