import { Router } from 'express';
import { SubscriptionController } from '../controllers/SubscriptionController';
import { asyncHandler } from '../../../shared/middleware';

const router = Router();
const subscriptionController = new SubscriptionController();

/**
 * @route POST /api/subscriptions
 * @desc Create a new subscription bundle
 * @body { userId: string, tier: 'basic' | 'pro' | 'enterprise', billingCycle: 'monthly' | 'yearly', autoRenew?: boolean }
 */
router.post('/', asyncHandler(subscriptionController.createSubscription));

/**
 * @route GET /api/subscriptions/:id
 * @desc Get a subscription by ID
 * @param id - Subscription ID
 */
router.get('/:id', asyncHandler(subscriptionController.getSubscription));

/**
 * @route GET /api/subscriptions/user/:userId
 * @desc Get all subscriptions for a user
 * @param userId - User ID
 * @query activeOnly - Optional, set to 'true' to only get active subscriptions
 */
router.get('/user/:userId', asyncHandler(subscriptionController.getUserSubscriptions));

/**
 * @route PATCH /api/subscriptions/:id
 * @desc Update a subscription (e.g., toggle auto-renew)
 * @param id - Subscription ID
 * @body { autoRenew?: boolean }
 */
router.patch('/:id', asyncHandler(subscriptionController.updateSubscription));

/**
 * @route POST /api/subscriptions/:id/cancel
 * @desc Cancel a subscription
 * @param id - Subscription ID
 */
router.post('/:id/cancel', asyncHandler(subscriptionController.cancelSubscription));

/**
 * @route POST /api/subscriptions/process-renewals
 * @desc Process all pending subscription renewals (admin endpoint)
 */
router.post('/process-renewals', asyncHandler(subscriptionController.processRenewals));

export default router;
