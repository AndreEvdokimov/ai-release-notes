/**
 * GitLab API Module - Simplified Architecture
 *
 * Clean, testable, and easy to use GitLab API client
 */

import { GitLabClient } from './client/GitLabClient';
import { defaultLogger } from './client/Logger';
import { MergeRequestService } from './services/MergeRequestService';
import { MilestoneService } from './services/MilestoneService';
import { GitLabConfig, Logger } from './types';

/**
 * Main GitLab API module (Singleton)
 */
export class GitLabModule {
  private static instance: GitLabModule | null = null;

  private client?: GitLabClient;
  private mrService?: MergeRequestService;
  private milestoneService?: MilestoneService;

  private constructor() {}

  /**
   * Get singleton instance
   * @returns GitLab module singleton instance
   */
  static getInstance(): GitLabModule {
    if (!this.instance) {
      this.instance = new GitLabModule();
    }
    return this.instance;
  }

  /**
   * Initialize GitLab module with configuration
   * @param config GitLab API configuration
   * @param logger Optional logger instance
   */
  initialize(config: GitLabConfig, logger?: Logger): void {
    const log = logger || defaultLogger;

    this.client = new GitLabClient(config, log);
    this.mrService = new MergeRequestService(this.client);
    this.milestoneService = new MilestoneService(this.client);
  }

  /**
   * Access to merge requests service
   * @returns Merge request service instance
   */
  get mergeRequests(): MergeRequestService {
    if (!this.mrService) {
      throw new Error('GitLab module not initialized. Call initialize() first.');
    }
    return this.mrService;
  }

  /**
   * Access to milestones service
   * @returns Milestone service instance
   */
  get milestones(): MilestoneService {
    if (!this.milestoneService) {
      throw new Error('GitLab module not initialized. Call initialize() first.');
    }
    return this.milestoneService;
  }

  /**
   * Check if module is initialized
   * @returns True if module is initialized
   */
  get isInitialized(): boolean {
    return !!this.client;
  }

  /**
   * Reset module (useful for testing)
   */
  static reset(): void {
    this.instance = null;
  }
}

// ===== Exports =====

// Global instance
export const gitlab = GitLabModule.getInstance();

// Initialization helper
/**
 * Initialize GitLab module globally
 * @param config GitLab API configuration
 * @param logger Optional logger instance
 */
export function initializeGitLab(config: GitLabConfig, logger?: Logger): void {
  gitlab.initialize(config, logger);
}

// Type exports
export type {
  GitLabConfig,
  MergeRequestQuery,
  MilestoneQuery,
  FilterSettings,
  MergeRequestResult,
  MilestoneResult,
  MergeRequest,
  Milestone,
  Logger,
} from './types';

export { GitLabApiError, MergeRequestState, MilestoneState } from './types';

// Component exports
export { GitLabClient } from './client/GitLabClient';
export { MergeRequestService } from './services/MergeRequestService';
export { MilestoneService } from './services/MilestoneService';
export { MergeRequestFilter } from './filters/MergeRequestFilter';
export { ConsoleLogger, SilentLogger, defaultLogger } from './client/Logger';
export { RateLimiter } from './client/RateLimiter';
