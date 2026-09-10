import { LlmService } from '../../../lib/llm/llm-service';

const mockInvoke = jest.fn();

jest.mock('@langchain/ollama', () => ({
  ChatOllama: jest.fn().mockImplementation(() => ({
    invoke: (...args: unknown[]) => mockInvoke(...args),
  })),
}));

jest.mock('@langchain/core/messages', () => ({
  SystemMessage: class {
    content: string;
    constructor(content: string) {
      this.content = content;
    }
  },
  HumanMessage: class {
    content: string;
    constructor(content: string) {
      this.content = content;
    }
  },
}));

describe('LlmService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shortens description via ChatOllama', async () => {
    mockInvoke.mockResolvedValue({ content: 'Short blurb' });

    const service = new LlmService({ baseUrl: 'http://llm.local', model: 'llama3.2' });
    const result = await service.shortenDescription('Title', 'Long description');

    expect(result).toBe('Short blurb');
    expect(mockInvoke).toHaveBeenCalled();
  });

  it('cleans technical details', async () => {
    mockInvoke.mockResolvedValue({ content: 'Clean text' });

    const service = new LlmService({ baseUrl: 'http://llm.local' });
    const result = await service.cleanTechnicalDetails('Title', 'tech dump');

    expect(result).toBe('Clean text');
  });
});
