import { Router } from 'express';
import { ChatController } from '../controllers/ChatController';
import { asyncHandler } from '../../../shared/middleware';

const router = Router();
const chatController = new ChatController();

/**
 * @route POST /api/chat/message
 * @desc Send a message and get AI response
 * @body { userId: string, question: string }
 */
router.post('/message', asyncHandler(chatController.sendMessage));

/**
 * @route GET /api/chat/history/:userId
 * @desc Get chat history for a user
 * @param userId - User ID
 * @query limit - Optional limit for number of messages
 */
router.get('/history/:userId', asyncHandler(chatController.getChatHistory));

/**
 * @route GET /api/chat/usage/:userId
 * @desc Get usage info for a user
 * @param userId - User ID
 */
router.get('/usage/:userId', asyncHandler(chatController.getUsageInfo));

export default router;
