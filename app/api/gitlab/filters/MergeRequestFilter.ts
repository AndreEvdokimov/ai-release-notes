import { MergeRequest, FilterSettings } from '../types';

/**
 * Filter merge requests based on labels and substrings
 */
export class MergeRequestFilter {
    /**
     * Apply filters to merge requests
     */
    static apply(
        mergeRequests: MergeRequest[],
        settings?: FilterSettings
    ): MergeRequest[] {
        if (!settings) return mergeRequests;

        return mergeRequests.filter(mr => {
            return !this.shouldExclude(mr, settings);
        });
    }

    /**
     * Check if MR should be excluded
     */
    private static shouldExclude(mr: MergeRequest, settings: FilterSettings): boolean {
        return (
            this.hasExcludedLabel(mr, settings) ||
            this.hasExcludedSubstring(mr, settings) ||
            this.hasExcludedAuthor(mr, settings) ||
            this.hasExcludedAssignee(mr, settings) ||
            this.hasExcludedReviewer(mr, settings) ||
            this.isOutsideDateRange(mr, settings)
        );
    }

    /**
     * Check if MR has any excluded labels
     */
    private static hasExcludedLabel(mr: MergeRequest, settings: FilterSettings): boolean {
        const caseSensitive = settings.caseSensitive ?? false;
        
        if (!mr.labels?.length || !settings.excludedLabels?.length) return false;

        return settings.excludedLabels.some(excludedLabel => {
            const pattern = caseSensitive ? excludedLabel : excludedLabel.toLowerCase();
    
            return mr.labels?.some(mrLabel => {
                const label = caseSensitive ? mrLabel : mrLabel.toLowerCase();
                return label.includes(pattern);
            });
        });
    }

    /**
     * Check if MR has any excluded substrings in title or description
     */
    private static hasExcludedSubstring(mr: MergeRequest, settings: FilterSettings): boolean {
        let text = `${mr.title || ""} ${mr.description || ""}`;
        const caseSensitive = settings.caseSensitive ?? false;
        text = caseSensitive ? text : text.toLowerCase();

        if (!text.trim() || !settings.excludedSubstrings?.length) return false;

        return settings.excludedSubstrings.some(substring => {
            const pattern = caseSensitive ? substring : substring.toLowerCase();
            return text.includes(pattern);
        });
    }

    /**
     * Check if MR author is excluded
     */
    private static hasExcludedAuthor(mr: MergeRequest, settings: FilterSettings): boolean {
        if (!settings.excludedAuthors?.length || !mr.author?.username) return false;

        const caseSensitive = settings.caseSensitive ?? false;
        const authorUsername = typeof mr.author.username === 'string'
            ? (caseSensitive ? mr.author.username : mr.author.username.toLowerCase())
            : '';

        return settings.excludedAuthors.some(excludedAuthor => {
            const pattern = caseSensitive ? excludedAuthor : excludedAuthor.toLowerCase();
            return authorUsername.includes(pattern);
        });
    }

    /**
     * Check if MR assignee is excluded
     */
    private static hasExcludedAssignee(mr: MergeRequest, settings: FilterSettings): boolean {
        if (!settings.excludedAssignees?.length || !mr.assignee?.username) return false;

        const caseSensitive = settings.caseSensitive ?? false;
        const assigneeUsername = typeof mr.assignee.username === 'string'
            ? (caseSensitive ? mr.assignee.username : mr.assignee.username.toLowerCase())
            : '';

        return settings.excludedAssignees.some(excludedAssignee => {
            const pattern = caseSensitive ? excludedAssignee : excludedAssignee.toLowerCase();
            return assigneeUsername.includes(pattern);
        });
    }

    /**
     * Check if MR has excluded reviewers
     */
    private static hasExcludedReviewer(mr: MergeRequest, settings: FilterSettings): boolean {
        if (!settings.excludedReviewers?.length || !mr.reviewers?.length) return false;

        const caseSensitive = settings.caseSensitive ?? false;

        return mr.reviewers.some(reviewer => {
            if (!reviewer?.username || typeof reviewer.username !== 'string') return false;
            const reviewerUsername = caseSensitive ? reviewer.username : reviewer.username.toLowerCase();

            return settings.excludedReviewers!.some(excludedReviewer => {
                const pattern = caseSensitive ? excludedReviewer : excludedReviewer.toLowerCase();
                return reviewerUsername.includes(pattern);
            });
        });
    }

    /**
     * Check if MR is outside the allowed date range
     */
    private static isOutsideDateRange(mr: MergeRequest, settings: FilterSettings): boolean {
        if (!mr.created_at && !mr.updated_at) return false;

        // Check creation date
        if (mr.created_at) {
            const createdAt = new Date(mr.created_at);

            if (settings.createdAfter && createdAt <= new Date(settings.createdAfter)) {
                return true;
            }
            if (settings.createdBefore && createdAt >= new Date(settings.createdBefore)) {
                return true;
            }
        }

        // Check update date
        if (mr.updated_at) {
            const updatedAt = new Date(mr.updated_at);

            if (settings.updatedAfter && updatedAt < new Date(settings.updatedAfter)) {
                return true;
            }
            if (settings.updatedBefore && updatedAt > new Date(settings.updatedBefore)) {
                return true;
            }
        }

        return false;
    }
}
