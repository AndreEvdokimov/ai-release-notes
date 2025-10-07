/**
 * Query validation utilities
 */

export class QueryValidator {
    /**
     * Validate project ID
     */
    static validateProjectId(projectId: string | number | undefined): void {
        if (!projectId) {
            throw new Error('projectId is required');
        }
    }

    /**
     * Validate pagination parameters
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
     */
    static validateMaxPages(maxPages?: number): void {
        if (maxPages !== undefined && maxPages < 1) {
            throw new Error('maxPages must be >= 1');
        }
    }
}

