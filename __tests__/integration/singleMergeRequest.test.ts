import { NextRequest } from 'next/server';
import { GET } from '../../app/api/mergerequest/[id]/route';

// Mock dependencies
jest.mock('../../app/api/gitlab', () => ({
    gitlab: {
        isInitialized: true,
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

import { gitlab, initializeGitLab } from '../../app/api/gitlab';
import { ProjectSettingsService } from '../../lib/prisma';

describe('/api/mergerequest/[id]', () => {
    const mockMRId = '42';
    const mockProjectId = '456';
    const mockMR = {
        id: 42,
        title: 'Test Merge Request',
        description: 'Test description',
        state: 'opened',
        author: { username: 'testuser' },
        labels: ['test'],
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
    };

    beforeEach(() => {
        jest.clearAllMocks();
        (gitlab.mergeRequests.getMergeRequest as jest.Mock).mockResolvedValue(mockMR);
        (ProjectSettingsService.getSettings as jest.Mock).mockResolvedValue({
            gitlabProjectId: mockProjectId,
            ollamaUrl: 'http://localhost:11434',
        });
    });

    it('should return merge request data successfully', async () => {
        const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
        const params = Promise.resolve({ id: mockMRId });

        const response = await GET(request, { params });
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data).toEqual(mockMR);
        expect(gitlab.mergeRequests.getMergeRequest).toHaveBeenCalledWith(mockProjectId, parseInt(mockMRId));
    });

    it('should return error for invalid merge request ID', async () => {
        const request = new NextRequest(`http://localhost/api/mergerequest/abc`);
        const params = Promise.resolve({ id: 'abc' });

        const response = await GET(request, { params });
        const data = await response.json();

        expect(response.status).toBe(400);
        expect(data.error).toBe('Invalid merge request ID');
    });

    it('should return error when GitLab project not configured', async () => {
        (ProjectSettingsService.getSettings as jest.Mock).mockResolvedValue(null);

        const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
        const params = Promise.resolve({ id: mockMRId });

        const response = await GET(request, { params });
        const data = await response.json();

        expect(response.status).toBe(400);
        expect(data.error).toBe('GitLab project ID not configured');
    });

    it('should return error when merge request not found', async () => {
        (gitlab.mergeRequests.getMergeRequest as jest.Mock).mockResolvedValue(null);

        const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
        const params = Promise.resolve({ id: mockMRId });

        const response = await GET(request, { params });
        const data = await response.json();

        expect(response.status).toBe(404);
        expect(data.error).toBe('Merge request not found');
    });

    it('should handle GitLab API errors', async () => {
        const error = new Error('403 Forbidden');
        (gitlab.mergeRequests.getMergeRequest as jest.Mock).mockRejectedValue(error);

        const request = new NextRequest(`http://localhost/api/mergerequest/${mockMRId}`);
        const params = Promise.resolve({ id: mockMRId });

        const response = await GET(request, { params });
        const data = await response.json();

        expect(response.status).toBe(403);
        expect(data.error).toBe('Access denied to merge request');
    });
});
