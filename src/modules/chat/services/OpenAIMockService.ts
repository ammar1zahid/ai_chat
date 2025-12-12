import { config } from '../../../shared/config';

export interface MockOpenAIResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

const MOCK_RESPONSES = [
  "I'm here to help you with any questions you might have. What would you like to know?",
  'That\'s a great question! Let me explain it in detail...',
  'Based on my knowledge, I can provide you with the following information...',
  'Here are some key points to consider regarding your question...',
  'I understand your query. Here\'s what I can tell you about that topic...',
  'Let me break this down for you step by step...',
  'Thank you for asking! This is an interesting topic that I can help clarify...',
  'I\'d be happy to assist you with that. Here\'s my response...',
];

export class OpenAIMockService {
  private static generateMockId(): string {
    return 'chatcmpl-' + Math.random().toString(36).substring(2, 15);
  }

  private static estimateTokens(text: string): number {
    // Simple token estimation: ~4 characters per token
    return Math.ceil(text.length / 4);
  }

  private static getRandomResponse(): string {
    const randomIndex = Math.floor(Math.random() * MOCK_RESPONSES.length);
    return MOCK_RESPONSES[randomIndex] ?? MOCK_RESPONSES[0]!;
  }

  async generateResponse(question: string): Promise<MockOpenAIResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, config.openai.responseDelayMs));

    const responseContent = OpenAIMockService.getRandomResponse();
    const promptTokens = OpenAIMockService.estimateTokens(question);
    const completionTokens = OpenAIMockService.estimateTokens(responseContent);

    return {
      id: OpenAIMockService.generateMockId(),
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: 'gpt-4-mock',
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: responseContent,
          },
          finish_reason: 'stop',
        },
      ],
      usage: {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: promptTokens + completionTokens,
      },
    };
  }
}
