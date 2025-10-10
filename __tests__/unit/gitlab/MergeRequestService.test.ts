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
                perPage: 100,
                maxPages: 2
            });

            expect(result.items).toHaveLength(101);
            expect(mockClient.execute).toHaveBeenCalledTimes(2);

            // Check pagination metadata
            expect(result.pagination.currentPage).toBe(2); // Last page loaded (we loaded up to page 2)
            expect(result.pagination.totalPages).toBe(2);   // Pages loaded so far
            expect(result.pagination.totalItems).toBe(101);
            expect(result.pagination.hasMore).toBe(false); // maxPages reached but last page not full
        });

        it('should detect hasMore when maxPages reached and last page full', async () => {
            const fullPage = Array(100).fill(mockMRs[0]); // Exactly perPage items

            mockClient.execute.mockResolvedValue(fullPage);

            const result = await service.getMergeRequests({
                projectId: '123',
                perPage: 100,
                maxPages: 1 // Only allow 1 page
            });

            expect(result.items).toHaveLength(100);
            expect(result.pagination.currentPage).toBe(1);
            expect(result.pagination.totalPages).toBe(1);
            expect(result.pagination.totalItems).toBe(100);
            expect(result.pagination.hasMore).toBe(true); // maxPages reached AND last page full
        });

        it('should not set hasMore when under maxPages', async () => {
            const partialPage = Array(50).fill(mockMRs[0]); // Less than perPage

            mockClient.execute.mockResolvedValue(partialPage);

            const result = await service.getMergeRequests({
                projectId: '123',
                perPage: 100,
                maxPages: 5 // Allow more pages
            });

            expect(result.items).toHaveLength(50);
            expect(result.pagination.currentPage).toBe(1);
            expect(result.pagination.totalPages).toBe(1);
            expect(result.pagination.totalItems).toBe(50);
            expect(result.pagination.hasMore).toBe(false); // Under maxPages limit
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

            await expect(service.getMergeRequests({
                projectId: '123',
                maxPages: 0
            })).rejects.toThrow('maxPages must be >= 1');
        });
    });
});
