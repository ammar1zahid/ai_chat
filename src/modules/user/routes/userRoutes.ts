import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { asyncHandler } from '../../../shared/middleware';

const router = Router();
const userController = new UserController();

/**
 * @route POST /api/users
 * @desc Create a new user
 * @body { email: string, name: string }
 */
router.post('/', asyncHandler(userController.createUser));

/**
 * @route GET /api/users/:id
 * @desc Get a user by ID
 * @param id - User ID
 */
router.get('/:id', asyncHandler(userController.getUser));

/**
 * @route GET /api/users
 * @desc Get all users
 */
router.get('/', asyncHandler(userController.getAllUsers));

export default router;
