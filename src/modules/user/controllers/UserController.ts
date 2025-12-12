import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { ValidationError } from '../../../shared/errors';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  createUser = async (req: Request, res: Response): Promise<void> => {
    const { email, name } = req.body;

    if (!email || typeof email !== 'string') {
      throw new ValidationError('email is required and must be a string');
    }

    if (!name || typeof name !== 'string') {
      throw new ValidationError('name is required and must be a string');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ValidationError('Invalid email format');
    }

    const user = await this.userService.createUser(email, name);

    res.status(201).json({
      success: true,
      data: user,
    });
  };

  getUser = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    if (!id) {
      throw new ValidationError('User ID is required');
    }

    const user = await this.userService.getUserById(id);

    res.status(200).json({
      success: true,
      data: user,
    });
  };

  getAllUsers = async (_req: Request, res: Response): Promise<void> => {
    const users = await this.userService.getAllUsers();

    res.status(200).json({
      success: true,
      data: users,
    });
  };
}
