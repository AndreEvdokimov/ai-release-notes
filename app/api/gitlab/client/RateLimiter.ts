/**
 * Simple token bucket rate limiter
 */
export class RateLimiter {
    private timestamps: number[] = [];

    constructor(
        private readonly maxRequests: number,
        private readonly periodMs: number
    ) {}

    /**
     * Execute operation with rate limiting
     */
    async execute<T>(operation: () => Promise<T>): Promise<T> {
        await this.waitIfNeeded();

        // Reserve token
        const operationTimestamp = Date.now();
        this.timestamps.push(operationTimestamp);

        try {
            const result = await operation();
            // Success - keep token
            return result;
        } catch (error) {
            // Failure - release token
            const index = this.timestamps.indexOf(operationTimestamp);
            if (index > -1) {
                this.timestamps.splice(index, 1);
            }
            throw error;
        }
    }

    /**
     * Wait if rate limit would be exceeded
     */
    private async waitIfNeeded(): Promise<void> {
        const now = Date.now();
        const cutoff = now - this.periodMs;

        // Remove old timestamps
        this.timestamps = this.timestamps.filter(ts => ts > cutoff);

        // Check if we need to wait
        if (this.timestamps.length >= this.maxRequests) {
            const oldestTimestamp = this.timestamps[0];
            const waitMs = oldestTimestamp + this.periodMs - now;

            if (waitMs > 0) {
                await this.delay(waitMs);
                // Recursively check again after waiting
                return this.waitIfNeeded();
            }
        }
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => {
            if (typeof jest !== 'undefined') {
                // Use jest fake timers in tests
                setTimeout(resolve, ms);
            } else {
                // Use real timers in production
                setTimeout(resolve, ms);
            }
        });
    }

    /**
     * Reset rate limiter state
     */
    reset(): void {
        this.timestamps = [];
    }
}

