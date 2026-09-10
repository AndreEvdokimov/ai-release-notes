/**
 * Query validation utilities
 */

export class QueryValidator {
  /**
   * Validate project ID
   * @param projectId Project ID to validate
   * @throws Error if projectId is not provided
   */
  static validateProjectId(projectId: string | number | undefined): void {
    if (!projectId) {
      throw new Error('projectId is required');
    }
  }

  /**
   * Validate pagination parameters
   * @param perPage Items per page (1-100)
   * @param page Page number (>= 1)
   * @throws Error if parameters are out of valid range
   */
  static validatePagination(perPage?: number, page?: number): void {
    if (perPage !== undefined && (perPage < 1 || perPage > 100)) {
      throw new Error('perPage must be between 1 and 100');
    }

    if (page !== undefined && page < 1) {
      throw new Error('page must be >= 1');
    }
  }

  /**
   * Validate max pages parameter
   * @param maxPages Maximum number of pages to fetch
   * @throws Error if maxPages is less than 1
   */
  static validateMaxPages(maxPages?: number): void {
    if (maxPages !== undefined && maxPages < 1) {
      throw new Error('maxPages must be >= 1');
    }
  }
}
