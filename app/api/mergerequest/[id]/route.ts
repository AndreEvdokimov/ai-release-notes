import { NextRequest, NextResponse } from 'next/server';
import { gitlab, initializeGitLab } from '@/app/api/gitlab';
import { ProjectSettingsService } from '../../../../lib/prisma';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const mergeRequestId = parseInt(id, 10);

        if (isNaN(mergeRequestId)) {
            return NextResponse.json(
                { error: 'Invalid merge request ID' },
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
                    { error: 'GitLab configuration not found' },
                    { status: 500 }
                );
            }

            initializeGitLab({
                host: process.env.GITLAB_HOST,
                token: process.env.GITLAB_TOKEN,
            });
        }

        // Get merge request by ID from GitLab API
        const mergeRequest = await gitlab.mergeRequests.getMergeRequest(
            settings.gitlabProjectId,
            mergeRequestId
        );

        if (!mergeRequest) {
            return NextResponse.json(
                { error: 'Merge request not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(mergeRequest);

    } catch (error) {
        console.error('Error fetching merge request:', error);

        // Handle specific GitLab API errors
        if (error instanceof Error) {
            if (error.message.includes('404')) {
                return NextResponse.json(
                    { error: 'Merge request not found' },
                    { status: 404 }
                );
            }
            if (error.message.includes('403')) {
                return NextResponse.json(
                    { error: 'Access denied to merge request' },
                    { status: 403 }
                );
            }
        }

        return NextResponse.json(
            { error: 'Failed to fetch merge request' },
            { status: 500 }
        );
    }
}
