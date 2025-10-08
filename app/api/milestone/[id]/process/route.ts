import { NextRequest, NextResponse } from 'next/server';
import { gitlab, initializeGitLab } from '../../../gitlab';
import { ProjectSettingsService } from '../../../../../lib/prisma';
import { LLMService } from '../../../services/llm';
import { MergeRequestFilter } from '../../../gitlab/filters/MergeRequestFilter';

interface ProcessRequest {
    mergeRequestIds: number[];
}

interface ProcessedMR {
    id: number;
    original: any;
    cleaned: any;
    summary: string;
    technicalDetails: string[];
    userImpact: string;
    category: string;
}

export async function POST(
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

        const body: ProcessRequest = await request.json();

        if (!body.mergeRequestIds || !Array.isArray(body.mergeRequestIds)) {
            return NextResponse.json(
                { error: 'mergeRequestIds must be an array of numbers' },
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

        if (!settings.ollamaUrl) {
            return NextResponse.json(
                { error: 'Ollama URL not configured' },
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

        // Get all MRs for the milestone
        const allMRs = await gitlab.milestones.getMergeRequestsForMilestone(
            settings.gitlabProjectId,
            milestoneId
        );

        // Filter MRs by the requested IDs
        const requestedMRs = allMRs.filter(mr => body.mergeRequestIds.includes(mr.id));

        if (requestedMRs.length === 0) {
            return NextResponse.json(
                { error: 'No matching merge requests found for the provided IDs' },
                { status: 404 }
            );
        }

        // Initialize LLM service
        const llmService = new LLMService(settings.ollamaUrl);

        // Process each MR through LLM
        const processedMRs: ProcessedMR[] = [];
        const errors: { mrId: number; error: string }[] = [];

        for (const mr of requestedMRs) {
            try {
                const processed = await llmService.cleanMergeRequest(mr);
                processedMRs.push({
                    id: mr.id,
                    original: mr,
                    cleaned: processed.cleaned,
                    summary: processed.summary,
                    technicalDetails: processed.technicalDetails,
                    userImpact: processed.userImpact,
                    category: processed.category
                });
            } catch (error) {
                console.error(`Error processing MR ${mr.id}:`, error);
                errors.push({
                    mrId: mr.id,
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
            }
        }

        // Generate overall release notes summary
        let releaseNotes;
        try {
            releaseNotes = await llmService.generateReleaseNotes(requestedMRs);
        } catch (error) {
            console.error('Error generating release notes:', error);
            releaseNotes = {
                summary: 'Failed to generate release notes summary',
                features: [],
                bugfixes: [],
                technical: [],
                contributors: []
            };
        }

        return NextResponse.json({
            milestoneId,
            processedMRs,
            releaseNotes,
            errors,
            summary: {
                totalRequested: body.mergeRequestIds.length,
                successfullyProcessed: processedMRs.length,
                errors: errors.length
            }
        });

    } catch (error) {
        console.error('Error processing merge requests:', error);
        return NextResponse.json(
            { error: 'Failed to process merge requests' },
            { status: 500 }
        );
    }
}
