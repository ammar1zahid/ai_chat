import { User } from '../domain/entities/User';
import { UserRepository } from '../repositories/UserRepository';
import { NotFoundError, ErrorCode } from '../../../shared/errors';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError('User not found', ErrorCode.USER_NOT_FOUND);
    }
    return user;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.userRepository.findByEmail(email);
  }

  async createUser(email: string, name: string): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      return existingUser;
    }
    return this.userRepository.create({ email, name });
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.findAll();
  }
}
