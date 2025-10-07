import { GitLabClient } from '../../../app/api/gitlab/client/GitLabClient';
import { GitLabConfig, GitLabApiError } from '../../../app/api/gitlab/types';
import { ConsoleLogger } from '../../../app/api/gitlab/client/Logger';

// Mock @gitbeaker/node
jest.mock('@gitbeaker/node', () => ({
    Gitlab: jest.fn().mockImplementation(() => ({
        MergeRequests: {
            all: jest.fn()
        },
        ProjectMilestones: {
            all: jest.fn()
        }
    }))
}));

describe('GitLabClient', () => {
    let client: GitLabClient;
    let config: GitLabConfig;
    let logger: ConsoleLogger;

    beforeEach(() => {
        config = {
            host: 'https://gitlab.example.com',
            token: 'test-token',
            rateLimit: { requests: 10, period: 1000 },
            retry: { attempts: 2, delay: 100 }
        };
        logger = new ConsoleLogger();
        client = new GitLabClient(config, logger);
    });

    describe('executeWithRetry', () => {
        it('should execute operation successfully on first attempt', async () => {
            const mockOperation = jest.fn().mockResolvedValue('success');

            const result = await client.executeWithRetry(mockOperation, 'test-operation');

            expect(result).toBe('success');
            expect(mockOperation).toHaveBeenCalledTimes(1);
        });

        it('should retry on retryable errors', async () => {
            const mockOperation = jest.fn()
                .mockRejectedValueOnce({ response: { status: 500 } }) // retryable
                .mockResolvedValueOnce('success');

            const result = await client.executeWithRetry(mockOperation, 'test-operation');

            expect(result).toBe('success');
            expect(mockOperation).toHaveBeenCalledTimes(2);
        });

        it('should throw GitLabApiError after all retries', async () => {
            const mockOperation = jest.fn()
                .mockRejectedValue({ response: { status: 500 } });

            await expect(client.executeWithRetry(mockOperation, 'test-operation'))
                .rejects.toThrow(GitLabApiError);

            expect(mockOperation).toHaveBeenCalledTimes(2); // 2 attempts
        });

        it('should not retry on non-retryable errors', async () => {
            const mockOperation = jest.fn()
                .mockRejectedValue({ response: { status: 400 } }); // not retryable

            await expect(client.executeWithRetry(mockOperation, 'test-operation'))
                .rejects.toThrow(GitLabApiError);

            expect(mockOperation).toHaveBeenCalledTimes(1); // only 1 attempt
        });
    });
});
