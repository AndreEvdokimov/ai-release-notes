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
        const response = await this.callLLM(prompt);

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
        const response = await this.callLLM(prompt);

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
        const response = await this.callLLM(prompt);

        return this.parseTechnicalExtractionResponse(response);
    }

    private buildCleaningPrompt(mr: MergeRequest): string {
        return `You are an expert software engineer analyzing a GitLab merge request for release notes generation.

IMPORTANT: Respond in RUSSIAN language only.

MERGE REQUEST DETAILS:
Iid: ${mr.iid || 'ID отсутствует'}
Title: ${mr.title || 'Заголовок отсутствует'}
Description: ${mr.description || 'Описание отсутствует'}
Labels: ${mr.labels?.join(', ') || 'Метки отсутствуют'}
Author: ${mr.author?.username || 'Автор неизвестен'}
State: ${mr.state || 'Статус неизвестен'}

ЗАДАЧА: Очистить и нормализовать данные merge request для release notes:

1. **Summary**: Создать краткое, понятное для пользователей описание (1-2 предложения)
2. **Technical Details**: Выделить технические термины, ссылки на код и внутренние заметки, которые следует исключить из пользовательских release notes
3. **User Impact**: Описать, что увидят или испытают пользователи от этого изменения
4. **Category**: Классифицировать как 'feature', 'bugfix', 'refactor', 'documentation' или 'other'

IMPORTANT: Return ONLY valid JSON without any markdown formatting, code blocks, or additional text.
Example response format:
{"summary": "краткое описание изменений", "technicalDetails": ["термин1", "термин2"], "userImpact": "описание влияния на пользователей", "category": "feature"}`;
    }

    private buildReleaseNotesPrompt(mrs: MergeRequest[]): string {
        const mrSummaries = mrs.map((mr, index) =>
            `MR ${index + 1}:
Iid: ${mr.iid}
Title: ${mr.title}
Description: ${mr.description?.substring(0, 200) || 'Описание отсутствует'}
Labels: ${mr.labels?.join(', ') || 'Метки отсутствуют'}
Author: ${mr.author?.username || 'Неизвестен'}`
        ).join('\n\n');

        return `You are generating release notes from the following merge requests.

IMPORTANT: Respond in RUSSIAN language only.

MERGE REQUESTS:
${mrSummaries}

ЗАДАЧА: Создать подробную сводку release notes со следующими разделами:

1. **Summary**: Общее описание релиза
2. **Features**: Новые функции, которые были добавлены
3. **Bug Fixes**: Проблемы, которые были решены
4. **Technical Changes**: Рефакторинг, улучшения производительности и т.д.
5. **Contributors**: Список контрибьюторов (уникальные имена пользователей)

Держите описания понятными для пользователей и избегайте технического жаргона где возможно.

IMPORTANT: Return ONLY valid JSON without any markdown formatting, code blocks, or additional text.
Example response format:
{"summary": "Сводка релиза", "features": ["Новая функция 1", "Новая функция 2"], "bugfixes": ["Исправлена ошибка 1"], "technical": ["Техническое изменение 1"], "contributors": ["user1", "user2"]}`;
    }

    private buildTechnicalExtractionPrompt(mr: MergeRequest): string {
        return `Analyze this merge request and extract technical details that should be excluded from user-facing release notes.

IMPORTANT: Respond in RUSSIAN language only.

MERGE REQUEST:
Iid: ${mr.iid}
Title: ${mr.title}
Description: ${mr.description}

Выделить и категоризировать:
1. **Technical Terms**: Термины программирования, названия фреймворков, технические концепции
2. **Code References**: Пути к файлам, названия классов, методов, хеши коммитов
3. **Internal Notes**: TODO, FIXME, внутренние обсуждения, детали реализации

IMPORTANT: Return ONLY valid JSON without any markdown formatting, code blocks, or additional text.
Example response format:
{"technicalTerms": ["термин1", "термин2"], "codeReferences": ["path/to/file.js", "ClassName.method()"], "internalNotes": ["TODO: что-то", "FIXME: проблема"]}`;
    }

    private async callLLM(prompt: string): Promise<string> {
        const response = await fetch(process.env.LLM_URL!, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.API_KEY!}`
            },
            body: JSON.stringify({
                model: process.env.LLM_MODEL!,
                messages: [
                    {
                        role: "developer",
                        content: prompt
                    }
                ],
                stream: false,  // Disable streaming to avoid 400 errors
                temperature: 0.1,  // Add temperature for consistency
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('LLM API Error Details:', {
                status: response.status,
                statusText: response.statusText,
                url: process.env.LLM_URL,
                model: process.env.LLM_MODEL,
                hasApiKey: !!process.env.API_KEY,
                errorBody: errorText
            });
            throw new Error(`LLM API error: ${response.status} ${response.statusText}. Details: ${errorText}`);
        }

        const data = await response.json();
        console.log('LLM API Response:', data);  // Debug logging

        // Handle GPUStack/OpenAI-compatible response format
        if (data.choices && data.choices[0] && data.choices[0].message) {
            return data.choices[0].message.content;
        }

        // Fallback for Ollama format
        return data.response || data.content || '';
    }

    private parseCleaningResponse(originalMr: MergeRequest, llmResponse: string): any {
        try {
            // Try to extract JSON from response (LLM might return markdown or extra text)
            const jsonMatch = llmResponse.match(/```json\s*(\{[\s\S]*?\})\s*```/) ||
                             llmResponse.match(/\{[\s\S]*\}/);

            const jsonString = jsonMatch ? jsonMatch[1] || jsonMatch[0] : llmResponse;
            const parsed = JSON.parse(jsonString.trim());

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
            console.warn('LLM Response was:', llmResponse);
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
            // Try to extract JSON from response (LLM might return markdown or extra text)
            const jsonMatch = llmResponse.match(/```json\s*(\{[\s\S]*?\})\s*```/) ||
                             llmResponse.match(/\{[\s\S]*\}/);

            const jsonString = jsonMatch ? jsonMatch[1] || jsonMatch[0] : llmResponse;
            const parsed = JSON.parse(jsonString.trim());

            return {
                summary: parsed.summary || '',
                features: parsed.features || [],
                bugfixes: parsed.bugfixes || [],
                technical: parsed.technical || [],
                contributors: parsed.contributors || []
            };
        } catch (error) {
            console.warn('Failed to parse LLM release notes response, using fallback');
            console.warn('LLM Response was:', llmResponse);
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
