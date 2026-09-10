import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatOllama } from '@langchain/ollama';

export interface LlmServiceOptions {
  baseUrl: string;
  model?: string | null;
}

export class LlmService {
  private readonly model: ChatOllama;

  constructor(options: LlmServiceOptions) {
    this.model = new ChatOllama({
      baseUrl: options.baseUrl,
      model: options.model || process.env.OLLAMA_MODEL || 'llama3.2',
    });
  }
  
  // http://git.basegroup.ru/testing/e2e-tests/merge_requests/2321/diffs#244640c2aa014d2042860119008d72da8d3dd869
  // http://git.basegroup.ru/testing/e2e-tests/blob/ad2f5a44da6efdc4d55ce42036064908f62c4bad/bg/scripts/llmsummarize/llm-sunnarize.ts

  async shortenDescription(title: string, description: string): Promise<string> {
    if (description === "") {
      throw new Error();
    }

    const response = await this.model.invoke([
      new SystemMessage(
        'You shorten GitLab merge request descriptions for release notes. ' +
          'Return concise Markdown suitable for end users. No preamble.'
      ),
      new HumanMessage(
        `Title: ${title}\n\nDescription:\n${description})'}\n\nWrite a short release-notes blurb.`
      ),
    ]);

    return this.extractText(response);
  }

  async cleanTechnicalDetails(title: string, description: string): Promise<string> {
    if (description === "") {
      throw new Error();
    }
    
    const response = await this.model.invoke([
      new SystemMessage(
        'You clean technical details from merge request descriptions for release notes. ' +
          'Remove implementation noise, keep user-facing value. Return Markdown only.'
      ),
      new HumanMessage(
        `Title: ${title}\n\nDescription:\n${description})'}\n\nClean technical details.`
      ),
    ]);

    return this.extractText(response);
  }

  private extractText(response: { content: unknown }): string {
    if (typeof response.content === 'string') {
      return response.content.trim();
    }
    if (Array.isArray(response.content)) {
      return response.content
        .map((part) =>
          typeof part === 'object' && part && 'text' in part ? String(part.text) : ''
        )
        .join('')
        .trim();
    }
    return String(response.content ?? '').trim();
  }
}

export function createLlmService(options: LlmServiceOptions): LlmService {
  return new LlmService(options);
}
