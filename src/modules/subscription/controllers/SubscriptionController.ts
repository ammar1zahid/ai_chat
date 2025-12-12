import { Request, Response } from 'express';
import {
  SubscriptionService,
  CreateSubscriptionDTO,
  UpdateSubscriptionDTO,
} from '../services/SubscriptionService';
import { SubscriptionTier, BillingCycle } from '../domain/types';
import { ValidationError } from '../../../shared/errors';

export class SubscriptionController {
  private subscriptionService: SubscriptionService;

  constructor() {
    this.subscriptionService = new SubscriptionService();
  }

  createSubscription = async (req: Request, res: Response): Promise<void> => {
    const { userId, tier, billingCycle, autoRenew } = req.body;

    if (!userId || typeof userId !== 'string') {
      throw new ValidationError('userId is required and must be a string');
    }

    if (!tier || !Object.values(SubscriptionTier).includes(tier)) {
      throw new ValidationError('tier is required and must be one of: basic, pro, enterprise', {
        validTiers: Object.values(SubscriptionTier),
      });
    }

    if (!billingCycle || !Object.values(BillingCycle).includes(billingCycle)) {
      throw new ValidationError('billingCycle is required and must be one of: monthly, yearly', {
        validCycles: Object.values(BillingCycle),
      });
    }

    const dto: CreateSubscriptionDTO = {
      userId,
      tier,
      billingCycle,
      autoRenew: autoRenew !== undefined ? Boolean(autoRenew) : true,
    };

    const subscription = await this.subscriptionService.createSubscription(dto);

    res.status(201).json({
      success: true,
      data: subscription,
    });
  };

  getSubscription = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    if (!id) {
      throw new ValidationError('Subscription ID is required');
    }

    const subscription = await this.subscriptionService.getSubscriptionById(id);

    res.status(200).json({
      success: true,
      data: subscription,
    });
  };

  getUserSubscriptions = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;
    const { activeOnly } = req.query;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const subscriptions =
      activeOnly === 'true'
        ? await this.subscriptionService.getActiveSubscriptions(userId)
        : await this.subscriptionService.getUserSubscriptions(userId);

    res.status(200).json({
      success: true,
      data: subscriptions,
    });
  };

  updateSubscription = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { autoRenew } = req.body;

    if (!id) {
      throw new ValidationError('Subscription ID is required');
    }

    const dto: UpdateSubscriptionDTO = {};
    if (autoRenew !== undefined) {
      dto.autoRenew = Boolean(autoRenew);
    }

    const subscription = await this.subscriptionService.updateSubscription(id, dto);

    res.status(200).json({
      success: true,
      data: subscription,
    });
  };

  cancelSubscription = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    if (!id) {
      throw new ValidationError('Subscription ID is required');
    }

    const subscription = await this.subscriptionService.cancelSubscription(id);

    res.status(200).json({
      success: true,
      data: subscription,
      message: 'Subscription cancelled. Access will remain until the end of the billing period.',
    });
  };

  processRenewals = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.subscriptionService.processAutoRenewals();

    res.status(200).json({
      success: true,
      data: result,
      message: `Processed ${result.renewed + result.failed} renewals. ${result.renewed} succeeded, ${result.failed} failed.`,
    });
  };
}
