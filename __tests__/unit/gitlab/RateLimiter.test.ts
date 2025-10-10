import { RateLimiter } from '../../../app/api/gitlab/client/RateLimiter';

describe('RateLimiter', () => {
    let rateLimiter: RateLimiter;

    beforeEach(() => {
        // Create rate limiter: max 2 requests per 1000ms
        rateLimiter = new RateLimiter(2, 1000);
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('execute', () => {
        it('should allow operations within rate limit', async () => {
            const mockOperation = jest.fn().mockResolvedValue('success');

            const result1 = await rateLimiter.execute(mockOperation);
            const result2 = await rateLimiter.execute(mockOperation);

            expect(result1).toBe('success');
            expect(result2).toBe('success');
            expect(mockOperation).toHaveBeenCalledTimes(2);
            expect(rateLimiter['timestamps']).toHaveLength(2);
        });

        it('should eventually allow operations after rate limit period', async () => {
            const mockOperation = jest.fn().mockResolvedValue('success');

            // Execute operations up to the limit
            await rateLimiter.execute(mockOperation);
            await rateLimiter.execute(mockOperation);

            // Should have reached the limit
            expect(rateLimiter['timestamps']).toHaveLength(2);

            // Advance time beyond the rate limit window
            jest.advanceTimersByTime(1000);

            // Should be able to execute another operation
            await rateLimiter.execute(mockOperation);

            // Should have cleaned up old timestamps and added new one
            expect(rateLimiter['timestamps'].length).toBeGreaterThanOrEqual(1);
        });

        it('should release token on failed operations', async () => {
            const mockSuccessOperation = jest.fn().mockResolvedValue('success');
            const mockFailOperation = jest.fn().mockRejectedValue(new Error('API Error'));

            // Execute successful operation
            await rateLimiter.execute(mockSuccessOperation);
            expect(rateLimiter['timestamps']).toHaveLength(1);

            // Execute failed operation - token should be released
            await expect(rateLimiter.execute(mockFailOperation)).rejects.toThrow('API Error');
            expect(rateLimiter['timestamps']).toHaveLength(1); // Token was released

            // Next successful operation should work immediately
            await rateLimiter.execute(mockSuccessOperation);
            expect(rateLimiter['timestamps']).toHaveLength(2);
        });

        it('should handle successful operations correctly', async () => {
            const mockOperation = jest.fn().mockResolvedValue('success');

            await rateLimiter.execute(mockOperation);

            // Token should be recorded for successful operation
            expect(rateLimiter['timestamps']).toHaveLength(1);
            expect(mockOperation).toHaveBeenCalledTimes(1);
        });

        it('should clean up old timestamps', async () => {
            const mockOperation = jest.fn().mockResolvedValue('success');

            // Execute operations at different times
            await rateLimiter.execute(mockOperation);
            jest.advanceTimersByTime(500);
            await rateLimiter.execute(mockOperation);

            // Should have 2 timestamps
            expect(rateLimiter['timestamps']).toHaveLength(2);

            // Advance time beyond the rate limit window
            jest.advanceTimersByTime(600); // Total: 1100ms > 1000ms window

            // Next operation should trigger cleanup
            await rateLimiter.execute(mockOperation);

            // Should only keep recent timestamps
            expect(rateLimiter['timestamps'].length).toBeLessThanOrEqual(2);
        });
    });

    describe('waitIfNeeded', () => {
        it('should not wait when under limit', async () => {
            const startTime = Date.now();
            await rateLimiter['waitIfNeeded']();
            const endTime = Date.now();

            // Should complete immediately
            expect(endTime - startTime).toBeLessThan(10);
        });

        it('should wait when over limit', async () => {
            // Fill up the rate limiter
            rateLimiter['timestamps'] = [Date.now(), Date.now()];

            const waitPromise = rateLimiter['waitIfNeeded']();

            // Should wait for cleanup period
            jest.advanceTimersByTime(1000);
            await waitPromise;

            // Should have cleaned up old timestamps
            expect(rateLimiter['timestamps']).toHaveLength(0);
        });
    });
});
