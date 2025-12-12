import { Repository, LessThan, MoreThan } from 'typeorm';
import { SubscriptionBundle } from '../domain/entities/SubscriptionBundle';
import { SubscriptionStatus } from '../domain/types';
import { AppDataSource } from '../../../shared/database/data-source';

export class SubscriptionRepository {
  private repository: Repository<SubscriptionBundle>;

  constructor() {
    this.repository = AppDataSource.getRepository(SubscriptionBundle);
  }

  async findById(id: string): Promise<SubscriptionBundle | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<SubscriptionBundle[]> {
    return this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByUserId(userId: string): Promise<SubscriptionBundle[]> {
    const now = new Date();
    return this.repository.find({
      where: {
        userId,
        status: SubscriptionStatus.ACTIVE,
        endDate: MoreThan(now),
      },
      order: { endDate: 'ASC' },
    });
  }

  async findActiveWithRemainingQuota(userId: string): Promise<SubscriptionBundle[]> {
    const activeSubscriptions = await this.findActiveByUserId(userId);
    return activeSubscriptions.filter(sub => sub.hasRemainingQuota());
  }

  async findSubscriptionsDueForRenewal(): Promise<SubscriptionBundle[]> {
    const now = new Date();
    return this.repository.find({
      where: {
        status: SubscriptionStatus.ACTIVE,
        autoRenew: true,
        endDate: LessThan(now),
      },
    });
  }

  async create(data: Partial<SubscriptionBundle>): Promise<SubscriptionBundle> {
    const subscription = this.repository.create(data);
    return this.repository.save(subscription);
  }

  async save(subscription: SubscriptionBundle): Promise<SubscriptionBundle> {
    return this.repository.save(subscription);
  }
}
