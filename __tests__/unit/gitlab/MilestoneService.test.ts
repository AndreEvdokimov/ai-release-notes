import { MilestoneService } from '../../../app/api/gitlab/services/MilestoneService';
import { GitLabClient } from '../../../app/api/gitlab/client/GitLabClient';
import { GitLabConfig } from '../../../app/api/gitlab/types';
import { ConsoleLogger } from '../../../app/api/gitlab/client/Logger';

describe('MilestoneService', () => {
    let service: MilestoneService;
    let mockClient: jest.Mocked<GitLabClient>;
    let logger: ConsoleLogger;

    beforeEach(() => {
        logger = new ConsoleLogger();

        // Create mock client
        mockClient = {
            execute: jest.fn(),
            gitlab: {
                ProjectMilestones: {
                    all: jest.fn(),
                    show: jest.fn(),
                    mergeRequests: jest.fn()
                }
            }
        } as any;

        service = new MilestoneService(mockClient);
    });

    describe('getMilestones', () => {
        const mockMilestones = [
            { id: 1, title: 'v1.0', state: 'active' },
            { id: 2, title: 'v2.0', state: 'closed' },
            { id: 3, title: 'v3.0', state: 'active' }
        ];

        beforeEach(() => {
            mockClient.execute.mockResolvedValue(mockMilestones);
        });

        it('should fetch milestones with basic query', async () => {
            const result = await service.getMilestones({ projectId: '123' });

            expect(mockClient.execute).toHaveBeenCalledWith(
                expect.any(Function),
                'fetch milestones'
            );
            expect(result.items).toEqual(mockMilestones);
            expect(result.summary.total).toBe(3);
            expect(result.summary.active).toBe(2);
            expect(result.summary.closed).toBe(1);
        });

        it('should fetch milestones with state filter', async () => {
            await service.getMilestones({ projectId: '123', state: 'active' });

            expect(mockClient.execute).toHaveBeenCalled();
        });

        it('should validate query parameters', async () => {
            await expect(service.getMilestones({ projectId: '' }))
                .rejects.toThrow('projectId is required');
        });

        it('should validate pagination parameters', async () => {
            await expect(service.getMilestones({
                projectId: '123',
                perPage: 150
            })).rejects.toThrow('perPage must be between 1 and 100');
        });
    });

    describe('getMilestone', () => {
        it('should fetch single milestone successfully', async () => {
            const mockMilestone = { id: 1, title: 'v1.0', state: 'active' };
            mockClient.execute.mockResolvedValue(mockMilestone);

            const result = await service.getMilestone('123', 1);

            expect(result).toEqual(mockMilestone);
            expect(mockClient.execute).toHaveBeenCalledWith(
                expect.any(Function),
                'fetch milestone 1'
            );
        });

        it('should return null when milestone not found', async () => {
            mockClient.execute.mockRejectedValue({
                response: { status: 404 }
            });

            const result = await service.getMilestone('123', 999);

            expect(result).toBeNull();
        });
    });

    describe('getMergeRequestsForMilestone', () => {
        const mockMergeRequests = [
            { id: 1, title: 'Feature A', state: 'opened' },
            { id: 2, title: 'Bug fix', state: 'merged' },
            { id: 3, title: 'Hotfix', state: 'closed' }
        ];

        beforeEach(() => {
            mockClient.execute.mockResolvedValue(mockMergeRequests);
        });

        it('should fetch merge requests for milestone successfully', async () => {
            const result = await service.getMergeRequestsForMilestone('123', 1);

            expect(result).toEqual(mockMergeRequests);
            expect(mockClient.execute).toHaveBeenCalledWith(
                expect.any(Function),
                'fetch MRs for milestone 1'
            );
        });

        it('should validate projectId', async () => {
            await expect(service.getMergeRequestsForMilestone('', 1))
                .rejects.toThrow('projectId is required');
        });

        it('should call ProjectMilestones.mergeRequests with correct parameters', async () => {
            await service.getMergeRequestsForMilestone('123', 5);

            expect(mockClient.execute).toHaveBeenCalledWith(
                expect.any(Function),
                'fetch MRs for milestone 5'
            );

            // Verify the function passed to execute calls mergeRequests
            const executeCall = mockClient.execute.mock.calls[0][0];
            executeCall();

            expect(mockClient.gitlab.ProjectMilestones.mergeRequests)
                .toHaveBeenCalledWith('123', 5);
        });
    });
});
