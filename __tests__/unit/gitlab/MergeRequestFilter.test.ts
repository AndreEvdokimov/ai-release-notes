import { MergeRequestFilter } from '../../../app/api/gitlab/filters/MergeRequestFilter';
import { FilterSettings } from '../../../app/api/gitlab/types';

describe('MergeRequestFilter', () => {
    describe('Label filtering', () => {
        const mockMRs = [
            {
                id: 1,
                title: 'Feature MR',
                labels: ['enhancement', 'frontend'],
                description: 'New feature'
            },
            {
                id: 2,
                title: 'Bug fix',
                labels: ['bug', 'urgent'],
                description: 'Critical bug'
            },
            {
                id: 3,
                title: 'Documentation',
                labels: ['documentation'],
                description: 'Update docs'
            }
        ] as any[];

        it('should filter out MRs with excluded labels', () => {
            const settings: FilterSettings = {
                excludedLabels: ['bug']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(2);
            expect(result.map(mr => mr.id)).toEqual([1, 3]);
        });

        it('should handle case-insensitive label matching', () => {
            const settings: FilterSettings = {
                excludedLabels: ['BUG'],
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(2);
            expect(result.map(mr => mr.id)).toEqual([1, 3]);
        });

        it('should handle partial label matching', () => {
            const settings: FilterSettings = {
                excludedLabels: ['doc']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(2);
            expect(result.map(mr => mr.id)).toEqual([1, 2]);
        });

        it('should handle case-sensitive matching when specified', () => {
            const mockMRsWithCase = [
                {
                    id: 1,
                    title: 'Test',
                    labels: ['bug'],
                    description: ''
                },
                {
                    id: 2,
                    title: 'Test2',
                    labels: ['BUG'],
                    description: ''
                }
            ] as any[];

            const settings: FilterSettings = {
                excludedLabels: ['bug'],
                caseSensitive: true
            };

            const result = MergeRequestFilter.apply(mockMRsWithCase, settings);

            expect(result).toHaveLength(1); // Should not filter because case doesn't match
        });
    });

    describe('Substring filtering', () => {
        const mockMRs = [
            {
                id: 1,
                title: 'Feature implementation',
                labels: [],
                description: 'Normal feature'
            },
            {
                id: 2,
                title: 'WIP: Work in progress',
                labels: [],
                description: 'Not ready yet'
            },
            {
                id: 3,
                title: 'Bug fix',
                labels: [],
                description: 'DRAFT implementation'
            }
        ] as any[];

        it('should filter out MRs with excluded substrings in title', () => {
            const settings: FilterSettings = {
                excludedSubstrings: ['WIP']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(2);
            expect(result.map(mr => mr.id)).toEqual([1, 3]);
        });

        it('should filter out MRs with excluded substrings in description', () => {
            const settings: FilterSettings = {
                excludedSubstrings: ['DRAFT']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(2);
            expect(result.map(mr => mr.id)).toEqual([1, 2]);
        });

        it('should handle case-insensitive substring matching', () => {
            const settings: FilterSettings = {
                excludedSubstrings: ['wip']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(2);
            expect(result.map(mr => mr.id)).toEqual([1, 3]);
        });

        it('should handle case-sensitive matching when specified', () => {
            const settings: FilterSettings = {
                excludedSubstrings: ['wip'],
                caseSensitive: true
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(3); // Case doesn't match, so no filtering
        });
    });

    describe('Combined filtering', () => {
        const mockMRs = [
            {
                id: 1,
                title: 'Normal feature',
                labels: ['feature'],
                description: 'Implementation'
            },
            {
                id: 2,
                title: 'WIP feature',
                labels: ['feature'],
                description: 'Work in progress'
            },
            {
                id: 3,
                title: 'Bug fix',
                labels: ['bug'],
                description: 'Fix critical issue'
            }
        ] as any[];

        it('should apply both label and substring filters', () => {
            const settings: FilterSettings = {
                excludedLabels: ['bug'],
                excludedSubstrings: ['WIP']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(1);
            expect(result[0].id).toBe(1);
        });
    });

    describe('Edge cases', () => {
        it('should handle MRs without labels', () => {
            const mockMR = {
                id: 1,
                title: 'Test',
                labels: [],
                description: 'Test'
            } as any;

            const settings: FilterSettings = {
                excludedLabels: ['bug']
            };

            const result = MergeRequestFilter.apply([mockMR], settings);

            expect(result).toHaveLength(1);
        });

        it('should handle MRs without title/description', () => {
            const mockMR = {
                id: 1,
                title: undefined,
                labels: ['feature'],
                description: undefined
            } as any;

            const settings: FilterSettings = {
                excludedSubstrings: ['WIP']
            };

            const result = MergeRequestFilter.apply([mockMR], settings);

            expect(result).toHaveLength(1);
        });

        it('should return empty array when all MRs are filtered', () => {
            const mockMRs = [
                { id: 1, title: 'Test', labels: ['bug'], description: '' },
                { id: 2, title: 'Test2', labels: ['bug'], description: '' }
            ] as any[];

            const settings: FilterSettings = {
                excludedLabels: ['bug']
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toHaveLength(0);
        });

        it('should return original array when no filters applied', () => {
            const mockMRs = [
                { id: 1, title: 'Test', labels: ['feature'], description: '' },
                { id: 2, title: 'Test2', labels: ['bug'], description: '' }
            ] as any[];

            const settings: FilterSettings = {
                excludedLabels: [],
                excludedSubstrings: []
            };

            const result = MergeRequestFilter.apply(mockMRs, settings);

            expect(result).toEqual(mockMRs);
        });

        it('should return original array when settings undefined', () => {
            const mockMRs = [
                { id: 1, title: 'Test', labels: ['feature'], description: '' }
            ] as any[];

            const result = MergeRequestFilter.apply(mockMRs);

            expect(result).toEqual(mockMRs);
        });
    });
});
