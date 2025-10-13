import { Gitlab } from '@gitbeaker/node';
import { GitLabApiError, GitLabConfig, Logger } from '../types';
import { RateLimiter } from './RateLimiter';

/**
 * Error with response
 */
interface ErrorWithResponse {
  /** Response */
  response?: {
    /** Status */
    status?: number;
  };
  /** Code */
  code?: string;
}

/**
 * GitLab API client with rate limiting and retry logic
 */
export class GitLabClient {
  private readonly api: InstanceType<typeof Gitlab>;
  private readonly rateLimiter?: RateLimiter;
  private readonly retryAttempts: number;
  private readonly retryDelay: number;

  /**
   * Create GitLab API client
   * @param config GitLab API configuration
   * @param logger Logger instance for logging operations
   */
  constructor(
    config: GitLabConfig,
    private readonly logger: Logger
  ) {
    this.api = new Gitlab({
      host: config.host,
      token: config.token,
    });

    // Setup rate limiting if configured
    if (config.rateLimit) {
      this.rateLimiter = new RateLimiter(config.rateLimit.requests, config.rateLimit.period);
    }

    // Setup retry configuration
    this.retryAttempts = config.retry?.attempts ?? 1;
    this.retryDelay = config.retry?.delay ?? 1000;
  }

  /**
   * Execute operation with retry logic and rate limiting
   * @param operation Async operation function to execute
   * @param operationName Name of the operation for logging
   * @returns Promise resolving to operation result
   */
  async execute<T>(operation: () => Promise<T>, operationName: string): Promise<T> {
    const wrappedOperation = this.rateLimiter
      ? () => this.rateLimiter!.execute(operation)
      : operation;

    return this.executeWithRetry(wrappedOperation, operationName);
  }

  /**
   * Direct access to GitLab API for custom operations
   * @returns GitLab API client instance
   */
  get gitlab(): InstanceType<typeof Gitlab> {
    return this.api;
  }

  /**
   * Execute operation with retry logic
   * @param operation Async operation function to execute
   * @param operationName Name of the operation for logging
   * @returns Promise resolving to operation result
   */
  private async executeWithRetry<T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        this.logger.debug(`${operationName} (attempt ${attempt}/${this.retryAttempts})`);
        const result = await operation();
        return result;
      } catch (error) {
        lastError = error;
        this.logger.warn(`${operationName} failed (attempt ${attempt}):`, error);

        // Don't retry on last attempt or non-retryable errors
        if (attempt === this.retryAttempts || !this.isRetryable(error)) {
          break;
        }

        // Exponential backoff
        const delay = this.retryDelay * attempt;
        await this.delay(delay);
      }
    }

    // All retries failed
    throw GitLabApiError.fromError(lastError, operationName);
  }

  /**
   * Check if error is retryable
   * @param error Error to check
   * @returns True if error is retryable
   */
  private isRetryable(error: unknown): boolean {
    const errorWithResponse = error as ErrorWithResponse;
    const statusCode = errorWithResponse.response?.status;
    const errorCode = errorWithResponse.code;

    // Retry on 429 (Too Many Requests) or 5xx server errors
    if (statusCode && (statusCode === 429 || statusCode >= 500)) return true;

    // Retry on network errors
    const networkErrors = ['ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNREFUSED'];
    if (errorCode && networkErrors.includes(errorCode)) return true;

    return false;
  }

  /**
   * Delay execution for specified milliseconds
   * @param ms Milliseconds to delay
   * @returns Promise that resolves after delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
