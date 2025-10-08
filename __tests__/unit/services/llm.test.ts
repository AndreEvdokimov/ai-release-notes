import { LLMService } from '../../../app/api/services/llm';
import { MergeRequest } from '../../../app/api/gitlab/types';

// Mock fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('LLMService', () => {
    let service: LLMService;
    const ollamaUrl = 'http://localhost:11434';

    beforeEach(() => {
        service = new LLMService(ollamaUrl);
        jest.clearAllMocks();
    });

    describe('cleanMergeRequest', () => {
        const mockMR: MergeRequest = {
            id: 1,
            title: 'Add new feature',
            description: 'This adds a new feature with some technical details',
            state: 'merged',
            author: { username: 'john_doe' },
            labels: ['feature', 'enhancement'],
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-02T00:00:00Z'
        } as any;

        const mockLLMResponse = JSON.stringify({
            summary: 'Added new feature for users',
            technicalDetails: ['API endpoint', 'database migration'],
            userImpact: 'Users can now use the new feature',
            category: 'feature'
        });

        beforeEach(() => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response: mockLLMResponse })
            });
        });

        it('should clean merge request data using LLM', async () => {
            const result = await service.cleanMergeRequest(mockMR);

            expect(mockFetch).toHaveBeenCalledWith(`${ollamaUrl}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: expect.stringContaining('Add new feature')
            });

            expect(result.cleaned.title).toBe('Added new feature for users'); // Title is updated with summary
            expect(result.summary).toBe('Added new feature for users');
            expect(result.technicalDetails).toEqual(['API endpoint', 'database migration']);
            expect(result.userImpact).toBe('Users can now use the new feature');
            expect(result.category).toBe('feature');
        });

        it('should handle LLM response parsing errors', async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response: 'invalid json' })
            });

            const result = await service.cleanMergeRequest(mockMR);

            expect(result.summary).toBe('Add new feature'); // Fallback to title
            expect(result.category).toBe('other'); // Default category
        });

        it('should handle fetch errors', async () => {
            mockFetch.mockRejectedValue(new Error('Network error'));

            await expect(service.cleanMergeRequest(mockMR)).rejects.toThrow('Network error');
        });
    });

    describe('generateReleaseNotes', () => {
        const mockMRs: MergeRequest[] = [
            {
                id: 1,
                title: 'Add feature A',
                description: 'Feature A description',
                author: { username: 'john' }
            } as any,
            {
                id: 2,
                title: 'Fix bug B',
                description: 'Bug B description',
                author: { username: 'jane' }
            } as any
        ];

        const mockLLMResponse = JSON.stringify({
            summary: 'Release with new features and bug fixes',
            features: ['Added feature A'],
            bugfixes: ['Fixed bug B'],
            technical: ['Updated dependencies'],
            contributors: ['john', 'jane']
        });

        beforeEach(() => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response: mockLLMResponse })
            });
        });

        it('should generate release notes for multiple MRs', async () => {
            const result = await service.generateReleaseNotes(mockMRs);

            expect(mockFetch).toHaveBeenCalledWith(`${ollamaUrl}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: expect.stringContaining('Add feature A')
            });

            expect(result.summary).toBe('Release with new features and bug fixes');
            expect(result.features).toEqual(['Added feature A']);
            expect(result.bugfixes).toEqual(['Fixed bug B']);
            expect(result.contributors).toEqual(['john', 'jane']);
        });
    });

    describe('extractTechnicalDetails', () => {
        const mockMR: MergeRequest = {
            id: 1,
            title: 'Implement feature',
            description: 'Added new API endpoint in src/api/feature.js with TODO: add tests'
        } as any;

        const mockLLMResponse = JSON.stringify({
            technicalTerms: ['API endpoint', 'JavaScript'],
            codeReferences: ['src/api/feature.js'],
            internalNotes: ['TODO: add tests']
        });

        beforeEach(() => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response: mockLLMResponse })
            });
        });

        it('should extract technical details from MR', async () => {
            const result = await service.extractTechnicalDetails(mockMR);

            expect(result.technicalTerms).toEqual(['API endpoint', 'JavaScript']);
            expect(result.codeReferences).toEqual(['src/api/feature.js']);
            expect(result.internalNotes).toEqual(['TODO: add tests']);
        });
    });

    describe('Ollama API integration', () => {
        it('should call Ollama with correct parameters', async () => {
            mockFetch.mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response: '{}' })
            });

            await service.cleanMergeRequest({ id: 1, title: 'Test' } as any);

            expect(mockFetch).toHaveBeenCalledWith(`${ollamaUrl}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: expect.stringContaining('"model":"llama2"')
            });
        });

        it('should handle Ollama API errors', async () => {
            mockFetch.mockResolvedValue({
                ok: false,
                status: 500,
                statusText: 'Internal Server Error'
            });

            await expect(service.cleanMergeRequest({ id: 1, title: 'Test' } as any))
                .rejects.toThrow('Ollama API error: 500 Internal Server Error');
        });

        it('should remove trailing slash from URL', () => {
            const serviceWithSlash = new LLMService('http://localhost:11434/');
            expect((serviceWithSlash as any).ollamaUrl).toBe('http://localhost:11434');
        });
    });
});
