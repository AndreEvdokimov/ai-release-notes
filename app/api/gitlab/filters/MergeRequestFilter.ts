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
        return (this.hasExcludedLabel(mr, settings) || this.hasExcludedSubstring(mr, settings));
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
}
