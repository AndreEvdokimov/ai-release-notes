import { NextRequest } from 'next/server';
import { GET } from '../../app/api/milestone/[id]/mergeRequests/route';
// import { GET as GETSingleMR } from '../../app/api/mergerequest/[id]/route';

// Mock dependencies
jest.mock('../../app/api/gitlab', () => ({
    gitlab: {
        isInitialized: true,
        milestones: {
            getMergeRequestsForMilestone: jest.fn()
        },
        mergeRequests: {
            getMergeRequest: jest.fn()
        }
    },
    initializeGitLab: jest.fn()
}));

jest.mock('../../lib/prisma', () => ({
    ProjectSettingsService: {
        getSettings: jest.fn()
    }
}));

jest.mock('../../app/api/gitlab/filters/MergeRequestFilter', () => ({
    MergeRequestFilter: {
        apply: jest.fn()
    }
}));

import { gitlab, initializeGitLab } from '../../app/api/gitlab';
import { ProjectSettingsService } from '../../lib/prisma';
import { MergeRequestFilter } from '../../app/api/gitlab/filters/MergeRequestFilter';

describe('/api/milestone/[id]/mergeRequests', () => {
    const mockMilestoneId = '123';
    const mockProjectId = '456';

    const mockMergeRequests = [
        { id: 1, title: 'Feature A', state: 'opened', labels: ['feature'] },
        { id: 2, title: 'Bug fix', state: 'merged', labels: ['bug'] },
        { id: 3, title: 'Hotfix', state: 'closed', labels: ['hotfix'] },
        { id: 4, title: 'WIP Feature', state: 'opened', labels: ['feature', 'wip'] }
    ];

    const mockFilteredMRs = [
        { id: 1, title: 'Feature A', state: 'opened', labels: ['feature'] },
        { id: 2, title: 'Bug fix', state: 'merged', labels: ['bug'] },
        { id: 3, title: 'Hotfix', state: 'closed', labels: ['hotfix'] }
    ];

    beforeEach(() => {
        jest.clearAllMocks();

        // Setup default mocks
        (ProjectSettingsService.getSettings as jest.Mock).mockResolvedValue({
            gitlabProjectId: mockProjectId,
            excludedLabels: 'wip',
            excludedSubstrings: 'draft'
        });

        (gitlab.milestones.getMergeRequestsForMilestone as jest.Mock).mockResolvedValue(mockMergeRequests);
        (MergeRequestFilter.apply as jest.Mock).mockReturnValue(mockFilteredMRs);
    });

    describe('GET /api/milestone/[id]/mergeRequests', () => {
        it('should return merge requests for milestone without state filter', async () => {
            const request = new NextRequest(`http://localhost/api/milestone/${mockMilestoneId}/mergeRequests`);
            const params = Promise.resolve({ id: mockMilestoneId });

            const response = await GET(request, { params });
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(gitlab.milestones.getMergeRequestsForMilestone).toHaveBeenCalledWith(mockProjectId, parseInt(mockMilestoneId));
            expect(MergeRequestFilter.apply).toHaveBeenCalledWith(mockMergeRequests, {
                excludedLabels: ['wip'],
                excludedSubstrings: ['draft'],
                excludedAuthors: [],
                excludedAssignees: [],
                excludedReviewers: [],
                createdAfter: undefined,
                createdBefore: undefined,
                updatedAfter: undefined,
                updatedBefore: undefined,
                caseSensitive: false
            });
            expect(data.items).toEqual(mockFilteredMRs);
            expect(data.summary.total).toBe(mockMergeRequests.length);
            expect(data.summary.filtered).toBe(mockFilteredMRs.length);
            expect(data.filters.state).toBe('all');
        });

        it('should filter merge requests by state', async () => {
            const request = new NextRequest(`http://localhost/api/milestone/${mockMilestoneId}/mergeRequests?state=opened`);
            const params = Promise.resolve({ id: mockMilestoneId });

            const response = await GET(request, { params });
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(gitlab.milestones.getMergeRequestsForMilestone).toHaveBeenCalledWith(mockProjectId, parseInt(mockMilestoneId));
            expect(MergeRequestFilter.apply).toHaveBeenCalledWith(
                mockMergeRequests.filter(mr => mr.state === 'opened'),
                {
                    excludedLabels: ['wip'],
                    excludedSubstrings: ['draft'],
                    excludedAuthors: [],
                    excludedAssignees: [],
                    excludedReviewers: [],
                    createdAfter: undefined,
                    createdBefore: undefined,
                    updatedAfter: undefined,
                    updatedBefore: undefined,
                    caseSensitive: false
                }
            );
            expect(data.filters.state).toBe('opened');
        });

        it('should filter merge requests by merged state', async () => {
            const request = new NextRequest(`http://localhost/api/milestone/${mockMilestoneId}/mergeRequests?state=merged`);
            const params = Promise.resolve({ id: mockMilestoneId });

            const response = await GET(request, { params });
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(MergeRequestFilter.apply).toHaveBeenCalledWith(
                mockMergeRequests.filter(mr => mr.state === 'merged'),
                {
                    excludedLabels: ['wip'],
                    excludedSubstrings: ['draft'],
                    excludedAuthors: [],
                    excludedAssignees: [],
                    excludedReviewers: [],
                    createdAfter: undefined,
                    createdBefore: undefined,
                    updatedAfter: undefined,
                    updatedBefore: undefined,
                    caseSensitive: false
                }
            );
            expect(data.filters.state).toBe('merged');
        });

        it('should return error for invalid state parameter', async () => {
            const request = new NextRequest(`http://localhost/api/milestone/${mockMilestoneId}/mergeRequests?state=invalid`);
            const params = Promise.resolve({ id: mockMilestoneId });

            const response = await GET(request, { params });
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toContain('Invalid state parameter');
        });

        it('should return error for invalid milestone ID', async () => {
            const request = new NextRequest(`http://localhost/api/milestone/invalid/mergeRequests`);
            const params = Promise.resolve({ id: 'invalid' });

            const response = await GET(request, { params });
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toBe('Invalid milestone ID');
        });

        it('should return error when GitLab project not configured', async () => {
            (ProjectSettingsService.getSettings as jest.Mock).mockResolvedValue(null);

            const request = new NextRequest(`http://localhost/api/milestone/${mockMilestoneId}/mergeRequests`);
            const params = Promise.resolve({ id: mockMilestoneId });

            const response = await GET(request, { params });
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toBe('GitLab project ID not configured');
        });

        it('should initialize GitLab if not initialized', async () => {
            (gitlab as any).isInitialized = false;

            const request = new NextRequest(`http://localhost/api/milestone/${mockMilestoneId}/mergeRequests`);
            const params = Promise.resolve({ id: mockMilestoneId });

            await GET(request, { params });

            expect(initializeGitLab).toHaveBeenCalledWith({
                host: process.env.GITLAB_HOST,
                token: process.env.GITLAB_TOKEN
            });
        });
    });

    // describe('/api/mergerequest/[id]', () => {
    //     const mockMRId = '42';
    //     const mockProjectId = '456';
    //     const mockMR = {
    //         id: 42,
    //         title: 'Test Merge Request',
    //         description: 'Test description',
    //         state: 'opened',
    //         author: { username: 'testuser' },
    //         labels: ['test'],
    //         created_at: '2024-01-01T00:00:00Z',
    //         updated_at: '2024-01-01T00:00:00Z'
    //     };
    //
    //     beforeEach(() => {
    //         jest.clearAllMocks();
    //         (gitlab.mergeRequests.getMergeRequest as jest.Mock).mockResolvedValue(mockMR);
    //         (ProjectSettingsService.getSettings as jest.Mock).mockResolvedValue({
    //             gitlabProjectId: mockProjectId,
    //             ollamaUrl: 'http://localhost:11434',
    //         });
    //     });
    //
    //     it('should return merge request data successfully', async () => {
    //         const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
    //         const params = Promise.resolve({ id: mockMRId });
    //
    //         const response = await GETSingleMR(request, { params });
    //         const data = await response.json();
    //
    //         expect(response.status).toBe(200);
    //         expect(data).toEqual(mockMR);
    //         expect(gitlab.mergeRequests.getMergeRequest).toHaveBeenCalledWith(mockProjectId, parseInt(mockMRId));
    //     });
    //
    //     it('should return error for invalid merge request ID', async () => {
    //         const request = new NextRequest(`http://localhost/api/mergerequest/abc`);
    //         const params = Promise.resolve({ id: 'abc' });
    //
    //         const response = await GETSingleMR(request, { params });
    //         const data = await response.json();
    //
    //         expect(response.status).toBe(400);
    //         expect(data.error).toBe('Invalid merge request ID');
    //     });
    //
    //     it('should return error when GitLab project not configured', async () => {
    //         (ProjectSettingsService.getSettings as jest.Mock).mockResolvedValue(null);
    //
    //         const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
    //         const params = Promise.resolve({ id: mockMRId });
    //
    //         const response = await GETSingleMR(request, { params });
    //         const data = await response.json();
    //
    //         expect(response.status).toBe(400);
    //         expect(data.error).toBe('GitLab project ID not configured');
    //     });
    //
    //     it('should return error when merge request not found', async () => {
    //         (gitlab.mergeRequests.getMergeRequest as jest.Mock).mockResolvedValue(null);
    //
    //         const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
    //         const params = Promise.resolve({ id: mockMRId });
    //
    //         const response = await GETSingleMR(request, { params });
    //         const data = await response.json();
    //
    //         expect(response.status).toBe(404);
    //         expect(data.error).toBe('Merge request not found');
    //     });
    //
    //     it('should handle GitLab API errors', async () => {
    //         const error = new Error('403 Forbidden');
    //         (gitlab.mergeRequests.getMergeRequest as jest.Mock).mockRejectedValue(error);
    //
    //         const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
    //         const params = Promise.resolve({ id: mockMRId });
    //
    //         const response = await GETSingleMR(request, { params });
    //         const data = await response.json();
    //
    //         expect(response.status).toBe(403);
    //         expect(data.error).toBe('Access denied to merge request');
    //     });
    // });
});
