import { MergeRequest } from '../gitlab/types';

/**
 * LLM Service for processing Merge Requests
 */
export class LLMService {
    private ollamaUrl: string;

    constructor(ollamaUrl: string) {
        this.ollamaUrl = ollamaUrl.replace(/\/$/, ''); // Remove trailing slash
    }

    /**
     * Clean and normalize merge request data using LLM
     */
    async cleanMergeRequest(mr: MergeRequest): Promise<{
        cleaned: MergeRequest;
        summary: string;
        technicalDetails: string[];
        userImpact: string;
        category: 'feature' | 'bugfix' | 'refactor' | 'documentation' | 'other';
    }> {
        const prompt = this.buildCleaningPrompt(mr);
        const response = await this.callOllama(prompt);

        return this.parseCleaningResponse(mr, response);
    }

    /**
     * Generate release notes summary for multiple MRs
     */
    async generateReleaseNotes(mrs: MergeRequest[]): Promise<{
        summary: string;
        features: string[];
        bugfixes: string[];
        technical: string[];
        contributors: string[];
    }> {
        const prompt = this.buildReleaseNotesPrompt(mrs);
        const response = await this.callOllama(prompt);

        return this.parseReleaseNotesResponse(response);
    }

    /**
     * Extract technical details that should be excluded from user-facing content
     */
    async extractTechnicalDetails(mr: MergeRequest): Promise<{
        technicalTerms: string[];
        codeReferences: string[];
        internalNotes: string[];
    }> {
        const prompt = this.buildTechnicalExtractionPrompt(mr);
        const response = await this.callOllama(prompt);

        return this.parseTechnicalExtractionResponse(response);
    }

    private buildCleaningPrompt(mr: MergeRequest): string {
        return `You are an expert software engineer analyzing a GitLab merge request for release notes generation.

MERGE REQUEST DETAILS:
Title: ${mr.title || 'No title'}
Description: ${mr.description || 'No description'}
Labels: ${mr.labels?.join(', ') || 'No labels'}
Author: ${mr.author?.username || 'Unknown'}
State: ${mr.state || 'Unknown'}

TASK: Clean and normalize this merge request data for release notes:

1. **Summary**: Create a concise, user-friendly summary (1-2 sentences)
2. **Technical Details**: Identify technical terms, code references, and internal notes that should be excluded from user-facing content
3. **User Impact**: Describe what users will see or experience from this change
4. **Category**: Classify as 'feature', 'bugfix', 'refactor', 'documentation', or 'other'

Format your response as JSON:
{
  "summary": "concise summary text",
  "technicalDetails": ["term1", "term2", "reference1"],
  "userImpact": "user impact description",
  "category": "feature|bugfix|refactor|documentation|other"
}`;
    }

    private buildReleaseNotesPrompt(mrs: MergeRequest[]): string {
        const mrSummaries = mrs.map((mr, index) =>
            `MR ${index + 1}:
Title: ${mr.title}
Description: ${mr.description?.substring(0, 200) || 'No description'}
Labels: ${mr.labels?.join(', ') || 'None'}
Author: ${mr.author?.username || 'Unknown'}`
        ).join('\n\n');

        return `You are generating release notes from the following merge requests.

MERGE REQUESTS:
${mrSummaries}

TASK: Create a comprehensive release notes summary with the following sections:

1. **Summary**: Overall description of the release
2. **Features**: New features added
3. **Bug Fixes**: Issues resolved
4. **Technical Changes**: Refactoring, performance improvements, etc.
5. **Contributors**: List of contributors (unique usernames)

Keep descriptions user-friendly and avoid technical jargon where possible.
Format as JSON with arrays of strings for each section.`;
    }

    private buildTechnicalExtractionPrompt(mr: MergeRequest): string {
        return `Analyze this merge request and extract technical details that should be excluded from user-facing release notes.

MERGE REQUEST:
Title: ${mr.title}
Description: ${mr.description}

Identify and categorize:
1. **Technical Terms**: Programming terms, framework names, technical concepts
2. **Code References**: File paths, class names, method names, commit hashes
3. **Internal Notes**: TODOs, FIXMEs, internal discussions, implementation details

Format as JSON:
{
  "technicalTerms": ["term1", "term2"],
  "codeReferences": ["path/to/file.js", "ClassName.method()"],
  "internalNotes": ["TODO: something", "FIXME: issue"]
}`;
    }

    private async callOllama(prompt: string): Promise<string> {
        const response = await fetch(`${this.ollamaUrl}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama2', // Default model, can be configured
                prompt,
                stream: false,
                options: {
                    temperature: 0.1, // Low temperature for consistent results
                    top_p: 0.9,
                    num_predict: 1000
                }
            }),
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return data.response || '';
    }

    private parseCleaningResponse(originalMr: MergeRequest, llmResponse: string): any {
        try {
            const parsed = JSON.parse(llmResponse);

            return {
                cleaned: {
                    ...originalMr,
                    title: parsed.summary || originalMr.title,
                    // Keep original description but mark it as processed
                    _processed: true
                },
                summary: parsed.summary || '',
                technicalDetails: parsed.technicalDetails || [],
                userImpact: parsed.userImpact || '',
                category: parsed.category || 'other'
            };
        } catch (error) {
            // Fallback if JSON parsing fails
            console.warn('Failed to parse LLM cleaning response, using fallback');
            return {
                cleaned: originalMr,
                summary: originalMr.title || 'No summary available',
                technicalDetails: [],
                userImpact: 'Changes implemented',
                category: 'other'
            };
        }
    }

    private parseReleaseNotesResponse(llmResponse: string): any {
        try {
            const parsed = JSON.parse(llmResponse);

            return {
                summary: parsed.summary || '',
                features: parsed.features || [],
                bugfixes: parsed.bugfixes || [],
                technical: parsed.technical || [],
                contributors: parsed.contributors || []
            };
        } catch (error) {
            console.warn('Failed to parse LLM release notes response, using fallback');
            return {
                summary: 'Release with multiple improvements',
                features: [],
                bugfixes: [],
                technical: [],
                contributors: []
            };
        }
    }

    private parseTechnicalExtractionResponse(llmResponse: string): any {
        try {
            const parsed = JSON.parse(llmResponse);
            return {
                technicalTerms: parsed.technicalTerms || [],
                codeReferences: parsed.codeReferences || [],
                internalNotes: parsed.internalNotes || []
            };
        } catch (error) {
            console.warn('Failed to parse LLM technical extraction response, using fallback');
            return {
                technicalTerms: [],
                codeReferences: [],
                internalNotes: []
            };
        }
    }
}
