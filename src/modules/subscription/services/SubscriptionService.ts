import { SubscriptionBundle } from '../domain/entities/SubscriptionBundle';
import {
  SubscriptionTier,
  BillingCycle,
  SubscriptionStatus,
  TIER_CONFIG,
} from '../domain/types';
import { SubscriptionRepository } from '../repositories/SubscriptionRepository';
import { UserService } from '../../user/services/UserService';
import {
  NotFoundError,
  ValidationError,
  PaymentError,
  ErrorCode,
} from '../../../shared/errors';

export interface CreateSubscriptionDTO {
  userId: string;
  tier: SubscriptionTier;
  billingCycle: BillingCycle;
  autoRenew?: boolean;
}

export interface UpdateSubscriptionDTO {
  autoRenew?: boolean;
}

export class SubscriptionService {
  private subscriptionRepository: SubscriptionRepository;
  private userService: UserService;

  constructor() {
    this.subscriptionRepository = new SubscriptionRepository();
    this.userService = new UserService();
  }

  async createSubscription(dto: CreateSubscriptionDTO): Promise<SubscriptionBundle> {
    // Validate user exists
    await this.userService.getUserById(dto.userId);

    // Validate tier
    if (!Object.values(SubscriptionTier).includes(dto.tier)) {
      throw new ValidationError('Invalid subscription tier', {
        validTiers: Object.values(SubscriptionTier),
      });
    }

    const tierConfig = TIER_CONFIG[dto.tier];
    const now = new Date();
    const durationMonths = dto.billingCycle === BillingCycle.YEARLY ? 12 : 1;

    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + durationMonths);

    const price =
      dto.billingCycle === BillingCycle.YEARLY
        ? tierConfig.yearlyPrice
        : tierConfig.monthlyPrice;

    const subscription = await this.subscriptionRepository.create({
      userId: dto.userId,
      tier: dto.tier,
      billingCycle: dto.billingCycle,
      status: SubscriptionStatus.ACTIVE,
      maxMessages: tierConfig.maxMessages,
      usedMessages: 0,
      price,
      autoRenew: dto.autoRenew ?? true,
      startDate: now,
      endDate,
      renewalDate: new Date(endDate),
    });

    return subscription;
  }

  async getSubscriptionById(id: string): Promise<SubscriptionBundle> {
    const subscription = await this.subscriptionRepository.findById(id);
    if (!subscription) {
      throw new NotFoundError('Subscription not found', ErrorCode.SUBSCRIPTION_NOT_FOUND);
    }
    return subscription;
  }

  async getUserSubscriptions(userId: string): Promise<SubscriptionBundle[]> {
    await this.userService.getUserById(userId);
    return this.subscriptionRepository.findByUserId(userId);
  }

  async getActiveSubscriptions(userId: string): Promise<SubscriptionBundle[]> {
    await this.userService.getUserById(userId);
    return this.subscriptionRepository.findActiveByUserId(userId);
  }

  async updateSubscription(id: string, dto: UpdateSubscriptionDTO): Promise<SubscriptionBundle> {
    const subscription = await this.getSubscriptionById(id);

    if (dto.autoRenew !== undefined) {
      subscription.autoRenew = dto.autoRenew;
      if (dto.autoRenew && subscription.status === SubscriptionStatus.ACTIVE) {
        subscription.renewalDate = new Date(subscription.endDate);
      }
    }

    return this.subscriptionRepository.save(subscription);
  }

  async cancelSubscription(id: string): Promise<SubscriptionBundle> {
    const subscription = await this.getSubscriptionById(id);

    if (subscription.status === SubscriptionStatus.CANCELLED) {
      throw new ValidationError(
        'Subscription is already cancelled',
        { subscriptionId: id }
      );
    }

    subscription.cancel();
    return this.subscriptionRepository.save(subscription);
  }

  async processAutoRenewals(): Promise<{ renewed: number; failed: number }> {
    const subscriptionsDue = await this.subscriptionRepository.findSubscriptionsDueForRenewal();
    let renewed = 0;
    let failed = 0;

    for (const subscription of subscriptionsDue) {
      try {
        const paymentSuccess = await this.simulatePayment(subscription);

        if (paymentSuccess) {
          subscription.renew();
          renewed++;
        } else {
          subscription.markPaymentFailed();
          failed++;
        }

        await this.subscriptionRepository.save(subscription);
      } catch (error) {
        console.error(`Failed to process renewal for subscription ${subscription.id}:`, error);
        failed++;
      }
    }

    return { renewed, failed };
  }

  private async simulatePayment(_subscription: SubscriptionBundle): Promise<boolean> {
    // Simulate payment with 80% success rate
    await new Promise(resolve => setTimeout(resolve, 100));
    return Math.random() > 0.2;
  }

  async getSubscriptionWithRemainingQuota(userId: string): Promise<SubscriptionBundle | null> {
    const subscriptions = await this.subscriptionRepository.findActiveWithRemainingQuota(userId);

    if (subscriptions.length === 0) {
      return null;
    }

    // Return the subscription with the smallest remaining quota (to exhaust older bundles first)
    // For enterprise, always put at the end
    const sorted = subscriptions.sort((a, b) => {
      if (a.tier === SubscriptionTier.ENTERPRISE) return 1;
      if (b.tier === SubscriptionTier.ENTERPRISE) return -1;
      return a.getRemainingQuota() - b.getRemainingQuota();
    });

    return sorted[0] ?? null;
  }

  async deductFromSubscription(subscriptionId: string): Promise<SubscriptionBundle> {
    const subscription = await this.getSubscriptionById(subscriptionId);

    if (!subscription.isActive()) {
      throw new ValidationError('Subscription is not active');
    }

    if (!subscription.hasRemainingQuota()) {
      throw new PaymentError('Subscription quota exhausted', {
        subscriptionId,
        usedMessages: subscription.usedMessages,
        maxMessages: subscription.maxMessages,
      });
    }

    subscription.incrementUsage();
    return this.subscriptionRepository.save(subscription);
  }
}
