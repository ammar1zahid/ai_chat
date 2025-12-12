import { ChatMessage } from '../domain/entities/ChatMessage';
import { ChatMessageRepository } from '../repositories/ChatMessageRepository';
import { MonthlyUsageRepository } from '../repositories/MonthlyUsageRepository';
import { OpenAIMockService } from './OpenAIMockService';
import { SubscriptionService } from '../../subscription/services/SubscriptionService';
import { UserService } from '../../user/services/UserService';
import { config } from '../../../shared/config';
import { QuotaExceededError, ErrorCode } from '../../../shared/errors';

export interface ChatResponseDTO {
  id: string;
  question: string;
  answer: string;
  tokens: {
    prompt: number;
    completion: number;
    total: number;
  };
  usedFreeQuota: boolean;
  subscriptionId: string | null;
  createdAt: Date;
}

export interface UsageInfoDTO {
  freeMessagesUsed: number;
  freeMessagesRemaining: number;
  totalMessagesThisMonth: number;
  activeSubscriptions: {
    id: string;
    tier: string;
    remainingQuota: number;
    expiresAt: Date;
  }[];
}

export class ChatService {
  private chatMessageRepository: ChatMessageRepository;
  private monthlyUsageRepository: MonthlyUsageRepository;
  private openAIMockService: OpenAIMockService;
  private subscriptionService: SubscriptionService;
  private userService: UserService;

  constructor() {
    this.chatMessageRepository = new ChatMessageRepository();
    this.monthlyUsageRepository = new MonthlyUsageRepository();
    this.openAIMockService = new OpenAIMockService();
    this.subscriptionService = new SubscriptionService();
    this.userService = new UserService();
  }

  async sendMessage(userId: string, question: string): Promise<ChatResponseDTO> {
    // Validate user exists
    await this.userService.getUserById(userId);

    // Get current month/year for quota tracking
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    // Get or create monthly usage record
    const monthlyUsage = await this.monthlyUsageRepository.findOrCreate(userId, year, month);

    let usedFreeQuota = false;
    let subscriptionId: string | null = null;

    // Check if user can use free quota
    if (monthlyUsage.canUseFreeMessage(config.freeMessagesPerMonth)) {
      usedFreeQuota = true;
    } else {
      // Try to find an active subscription with remaining quota
      const subscription = await this.subscriptionService.getSubscriptionWithRemainingQuota(userId);

      if (!subscription) {
        throw new QuotaExceededError(
          'Free quota exceeded and no active subscription with remaining messages',
          ErrorCode.FREE_QUOTA_EXCEEDED,
          {
            freeMessagesUsed: monthlyUsage.freeMessagesUsed,
            freeMessagesLimit: config.freeMessagesPerMonth,
            suggestion: 'Please purchase a subscription bundle to continue using the service',
          }
        );
      }

      subscriptionId = subscription.id;
    }

    // Generate mocked OpenAI response
    const openAIResponse = await this.openAIMockService.generateResponse(question);
    const answerContent = openAIResponse.choices[0]?.message.content ?? '';

    // Create chat message record
    const chatMessage = await this.chatMessageRepository.create({
      userId,
      question,
      answer: answerContent,
      promptTokens: openAIResponse.usage.prompt_tokens,
      completionTokens: openAIResponse.usage.completion_tokens,
      totalTokens: openAIResponse.usage.total_tokens,
      subscriptionId,
      usedFreeQuota,
    });

    // Update usage tracking
    if (usedFreeQuota) {
      monthlyUsage.incrementFreeUsage();
    } else {
      monthlyUsage.incrementPaidUsage();
      // Deduct from subscription
      if (subscriptionId) {
        await this.subscriptionService.deductFromSubscription(subscriptionId);
      }
    }

    await this.monthlyUsageRepository.save(monthlyUsage);

    return {
      id: chatMessage.id,
      question: chatMessage.question,
      answer: chatMessage.answer,
      tokens: {
        prompt: chatMessage.promptTokens,
        completion: chatMessage.completionTokens,
        total: chatMessage.totalTokens,
      },
      usedFreeQuota,
      subscriptionId,
      createdAt: chatMessage.createdAt,
    };
  }

  async getChatHistory(userId: string, limit?: number): Promise<ChatMessage[]> {
    await this.userService.getUserById(userId);
    return this.chatMessageRepository.findByUserId(userId, limit);
  }

  async getUsageInfo(userId: string): Promise<UsageInfoDTO> {
    await this.userService.getUserById(userId);

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const monthlyUsage = await this.monthlyUsageRepository.findOrCreate(userId, year, month);
    const activeSubscriptions = await this.subscriptionService.getActiveSubscriptions(userId);

    const subscriptionInfo = activeSubscriptions.map(sub => ({
      id: sub.id,
      tier: sub.tier,
      remainingQuota: sub.getRemainingQuota(),
      expiresAt: sub.endDate,
    }));

    return {
      freeMessagesUsed: monthlyUsage.freeMessagesUsed,
      freeMessagesRemaining: Math.max(
        0,
        config.freeMessagesPerMonth - monthlyUsage.freeMessagesUsed
      ),
      totalMessagesThisMonth: monthlyUsage.totalMessages,
      activeSubscriptions: subscriptionInfo,
    };
  }
}
