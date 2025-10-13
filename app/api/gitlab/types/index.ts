// GitLab API Types - Simplified & Improved

import { Types } from '@gitbeaker/node';

// ===== Configuration =====

/** GitLab API Configuration */
export interface GitLabConfig {
  /** Server host URL */
  host: string;
  /** Access token for API */
  token: string;
  /** Rate limiting configuration */
  rateLimit?: {
    /** Number of requests */
    requests: number;
    /** Time period in milliseconds */
    period: number;
  };
  /** Maximum retry attempts */
  retry?: {
    /** Number of retry attempts */
    attempts: number;
    /** Delay between retries in milliseconds */
    delay: number;
  };
}

/** Merge request state */
export enum MergeRequestState {
  /** Merge request is open */
  Opened = 'opened',
  /** Merge request is closed */
  Closed = 'closed',
  /** Merge request is merged */
  Merged = 'merged',
}

/** Merge request ordering field */
export enum MergeRequestOrderBy {
  /** Order by creation date */
  CreatedAt = 'created_at',
  /** Order by last update date */
  UpdatedAt = 'updated_at',
}

/** Merge request sort order */
export enum MergeRequestSort {
  /** Ascending order */
  Asc = 'asc',
  /** Descending order */
  Desc = 'desc',
}
/** Query for fetching merge requests */
export interface MergeRequestQuery {
  /** Project ID */
  projectId: string | number;
  state?: MergeRequestState;
  /** Labels filter */
  labels?: string[];
  /** Milestone filter */
  milestone?: string;
  /** Created after date */
  createdAfter?: Date;
  /** Updated after date */
  updatedAfter?: Date;
  /** Field to order by */
  orderBy?: MergeRequestOrderBy;
  /** Sort direction */
  sort?: MergeRequestSort;
  /** Items per page */
  perPage?: number;
  /** Maximum number of pages to fetch */
  maxPages?: number;
}

/** Milestone state */
export enum MilestoneState {
  /** Milestone is active */
  Active = 'active',
  /** Milestone is closed */
  Closed = 'closed',
}

/** Query for fetching milestones */
export interface MilestoneQuery {
  /** Project ID */
  projectId: string | number;
  /** State filter */
  state?: MilestoneState;
  /** Items per page */
  perPage?: number;
  /** Page number */
  page?: number;
}

/** Filter settings */
export interface FilterSettings {
  /** Labels to exclude */
  excludedLabels?: string[];
  /** Substrings to exclude */
  excludedSubstrings?: string[];
  /** Case sensitive matching */
  caseSensitive?: boolean;
}

// ===== Result Types =====
/** Result of merge request query */
export interface MergeRequestResult {
  /** Merge requests */
  items: Types.MergeRequestSchema[];
  /** Summary statistics */
  summary: {
    /** Total count */
    total: number;
    /** Opened count */
    opened: number;
    /** Closed count */
    closed: number;
    /** Merged count */
    merged: number;
    /** Filtered count */
    filtered: number;
  };
  /** Pagination info */
  pagination: {
    /** Last page loaded (we have loaded data up to and including this page) */
    currentPage: number;
    /** Number of pages loaded (we don't know the total number of pages in the API) */
    totalPages: number;
    /** Total number of items */
    totalItems: number;
    /** Whether there are more pages to load (only if maxPages limit reached and last page was full) */
    hasMore: boolean;
  };
}

/** Result of milestone query */
export interface MilestoneResult {
  /** Milestones */
  items: Types.MilestoneSchema[];
  /** Summary statistics */
  summary: {
    /** Total count */
    total: number;
    /** Active count */
    active: number;
    /** Closed count */
    closed: number;
  };
}

// ===== Error Types =====
/**
 * Custom error class for GitLab API operations
 */
export class GitLabApiError extends Error {
  /**
   * Create a GitLab API error
   * @param message Error message
   * @param operation Name of the operation that failed
   * @param statusCode HTTP status code from the API response
   * @param originalError Original error that was caught
   */
  constructor(
    message: string,
    public readonly operation: string,
    public readonly statusCode?: number,
    public readonly originalError?: unknown
  ) {
    super(message);
    this.name = 'GitLabApiError';
  }

  /**
   * Create a GitLabApiError from any error
   * @param error Original error to wrap
   * @param operation Name of the operation that failed
   * @returns GitLabApiError instance
   */
  static fromError(error: unknown, operation: string): GitLabApiError {
    if (error instanceof GitLabApiError) return error;

    const message = error instanceof Error ? error.message : String(error);
    const statusCode = (error as any)?.response?.status;

    return new GitLabApiError(message, operation, statusCode, error);
  }
}

// ===== Logger Interface =====
/**
 * Logger interface for GitLab API operations
 */
export interface Logger {
  /**
   * Log debug message
   * @param message Debug message
   * @param args Additional arguments to log
   */
  debug: (message: string, ...args: unknown[]) => void;

  /**
   * Log info message
   * @param message Info message
   * @param args Additional arguments to log
   */
  info: (message: string, ...args: unknown[]) => void;

  /**
   * Log warning message
   * @param message Warning message
   * @param args Additional arguments to log
   */
  warn: (message: string, ...args: unknown[]) => void;

  /**
   * Log error message
   * @param message Error message
   * @param args Additional arguments to log
   */
  error: (message: string, ...args: unknown[]) => void;
}

// ===== Utility Types =====
/** Merge request */
export type MergeRequest = Types.MergeRequestSchema;
/** Milestone */
export type Milestone = Types.MilestoneSchema;
