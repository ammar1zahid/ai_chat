export enum SubscriptionTier {
  BASIC = 'basic',
  PRO = 'pro',
  ENTERPRISE = 'enterprise',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
  PAYMENT_FAILED = 'payment_failed',
}

export const TIER_CONFIG: Record<
  SubscriptionTier,
  { maxMessages: number; monthlyPrice: number; yearlyPrice: number }
> = {
  [SubscriptionTier.BASIC]: {
    maxMessages: 10,
    monthlyPrice: 9.99,
    yearlyPrice: 99.99,
  },
  [SubscriptionTier.PRO]: {
    maxMessages: 100,
    monthlyPrice: 29.99,
    yearlyPrice: 299.99,
  },
  [SubscriptionTier.ENTERPRISE]: {
    maxMessages: -1, // Unlimited
    monthlyPrice: 99.99,
    yearlyPrice: 999.99,
  },
};
