import { Request, Response } from 'express';
import { ChatService } from '../services/ChatService';
import { ValidationError } from '../../../shared/errors';

export class ChatController {
  private chatService: ChatService;

  constructor() {
    this.chatService = new ChatService();
  }

  sendMessage = async (req: Request, res: Response): Promise<void> => {
    const { userId, question } = req.body;

    if (!userId || typeof userId !== 'string') {
      throw new ValidationError('userId is required and must be a string');
    }

    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      throw new ValidationError('question is required and must be a non-empty string');
    }

    const response = await this.chatService.sendMessage(userId, question.trim());

    res.status(200).json({
      success: true,
      data: response,
    });
  };

  getChatHistory = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const history = await this.chatService.getChatHistory(userId, limit);

    res.status(200).json({
      success: true,
      data: history,
    });
  };

  getUsageInfo = async (req: Request, res: Response): Promise<void> => {
    const { userId } = req.params;

    if (!userId) {
      throw new ValidationError('userId is required');
    }

    const usageInfo = await this.chatService.getUsageInfo(userId);

    res.status(200).json({
      success: true,
      data: usageInfo,
    });
  };
}
