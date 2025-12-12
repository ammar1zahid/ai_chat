import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../../user/domain/entities/User';
import { SubscriptionTier, BillingCycle, SubscriptionStatus, TIER_CONFIG } from '../types';

@Entity('subscription_bundles')
export class SubscriptionBundle {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => User, user => user.subscriptions)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({
    type: 'enum',
    enum: SubscriptionTier,
  })
  tier!: SubscriptionTier;

  @Column({
    name: 'billing_cycle',
    type: 'enum',
    enum: BillingCycle,
  })
  billingCycle!: BillingCycle;

  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE,
  })
  status!: SubscriptionStatus;

  @Column({ name: 'max_messages', type: 'int' })
  maxMessages!: number;

  @Column({ name: 'used_messages', type: 'int', default: 0 })
  usedMessages!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ name: 'auto_renew', type: 'boolean', default: true })
  autoRenew!: boolean;

  @Column({ name: 'start_date', type: 'timestamp' })
  startDate!: Date;

  @Column({ name: 'end_date', type: 'timestamp' })
  endDate!: Date;

  @Column({ name: 'renewal_date', type: 'timestamp', nullable: true })
  renewalDate!: Date | null;

  @Column({ name: 'cancelled_at', type: 'timestamp', nullable: true })
  cancelledAt!: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Domain methods
  isActive(): boolean {
    return this.status === SubscriptionStatus.ACTIVE && new Date() < this.endDate;
  }

  hasRemainingQuota(): boolean {
    if (this.tier === SubscriptionTier.ENTERPRISE) {
      return true; // Unlimited
    }
    return this.usedMessages < this.maxMessages;
  }

  getRemainingQuota(): number {
    if (this.tier === SubscriptionTier.ENTERPRISE) {
      return Infinity;
    }
    return Math.max(0, this.maxMessages - this.usedMessages);
  }

  incrementUsage(): void {
    if (this.tier !== SubscriptionTier.ENTERPRISE) {
      this.usedMessages += 1;
    }
  }

  cancel(): void {
    this.autoRenew = false;
    this.cancelledAt = new Date();
    this.status = SubscriptionStatus.CANCELLED;
    this.renewalDate = null;
  }

  markPaymentFailed(): void {
    this.status = SubscriptionStatus.PAYMENT_FAILED;
    this.autoRenew = false;
  }

  renew(): SubscriptionBundle {
    const now = new Date();
    const durationMonths = this.billingCycle === BillingCycle.YEARLY ? 12 : 1;
    const tierConfig = TIER_CONFIG[this.tier];

    this.startDate = now;
    this.endDate = new Date(now);
    this.endDate.setMonth(this.endDate.getMonth() + durationMonths);

    this.renewalDate = new Date(this.endDate);
    this.usedMessages = 0;
    this.status = SubscriptionStatus.ACTIVE;
    this.price =
      this.billingCycle === BillingCycle.YEARLY
        ? tierConfig.yearlyPrice
        : tierConfig.monthlyPrice;

    return this;
  }
}
