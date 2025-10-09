import { MergeRequestService } from '../../../app/api/gitlab/services/MergeRequestService';
import { GitLabClient } from '../../../app/api/gitlab/client/GitLabClient';
import { GitLabConfig } from '../../../app/api/gitlab/types';
import { ConsoleLogger } from '../../../app/api/gitlab/client/Logger';

describe('MergeRequestService', () => {
    let service: MergeRequestService;
    let mockClient: jest.Mocked<GitLabClient>;
    let logger: ConsoleLogger;

    beforeEach(() => {
        logger = new ConsoleLogger();
        
        // Create mock client
        mockClient = {
            execute: jest.fn(),
            gitlab: {
                MergeRequests: {
                    all: jest.fn()
                }
            }
        } as any;

        service = new MergeRequestService(mockClient);
    });

    describe('getMergeRequests', () => {
        const mockMRs = [
            { id: 1, title: 'MR 1', state: 'opened' },
            { id: 2, title: 'MR 2', state: 'closed' }
        ];

        beforeEach(() => {
            mockClient.execute.mockResolvedValue(mockMRs);
        });

        it('should fetch MRs with basic query', async () => {
            const result = await service.getMergeRequests({ projectId: '123' });

            expect(mockClient.execute).toHaveBeenCalledWith(
                expect.any(Function),
                'fetch MRs page 1'
            );
            expect(result.items).toEqual(mockMRs);
            expect(result.summary.total).toBe(2);
        });

        it('should apply filters when filterSettings provided', async () => {
            const filterSettings = {
                excludedLabels: ['bug'],
                excludedSubstrings: ['WIP']
            };

            const result = await service.getMergeRequests(
                { projectId: '123' },
                filterSettings
            );

            expect(result.items).toBeDefined();
        });

        it('should handle pagination correctly', async () => {
            const firstPage = Array(100).fill(mockMRs[0]);
            const secondPage = [mockMRs[1]];

            mockClient.execute
                .mockResolvedValueOnce(firstPage)
                .mockResolvedValueOnce(secondPage);

            const result = await service.getMergeRequests({
                projectId: '123',
                perPage: 100
            });

            expect(result.items).toHaveLength(101);
            expect(mockClient.execute).toHaveBeenCalledTimes(2);
        });

        it('should validate query parameters', async () => {
            await expect(service.getMergeRequests({ projectId: '' }))
                .rejects.toThrow('projectId is required');
        });

        it('should validate pagination parameters', async () => {
            await expect(service.getMergeRequests({
                projectId: '123',
                perPage: 150
            })).rejects.toThrow('perPage must be between 1 and 100');
        });
    });

    describe('getMergeRequest', () => {
        const mockMR = {
            id: 42,
            title: 'Test MR',
            description: 'Test description',
            state: 'opened',
            author: { username: 'testuser' },
            labels: ['test'],
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z'
        };

        beforeEach(() => {
            // Add show method to mock
            (mockClient.gitlab.MergeRequests as any).show = jest.fn();
        });

        it('should fetch single merge request successfully', async () => {
            mockClient.execute.mockResolvedValue(mockMR);

            const result = await service.getMergeRequest('123', 42);

            expect(result).toEqual(mockMR);
            expect(mockClient.execute).toHaveBeenCalledWith(
                expect.any(Function),
                'fetch MR 42'
            );
        });

        it('should validate projectId', async () => {
            await expect(service.getMergeRequest('', 42))
                .rejects.toThrow('projectId is required');
        });

        it('should return null for 404 errors', async () => {
            const error = new Error('404 Project Not Found');
            mockClient.execute.mockRejectedValue(error);

            const result = await service.getMergeRequest('123', 42);

            expect(result).toBeNull();
        });

        it('should throw other errors', async () => {
            const error = new Error('500 Internal Server Error');
            mockClient.execute.mockRejectedValue(error);

            await expect(service.getMergeRequest('123', 42))
                .rejects.toThrow(error);
        });
    });
});
