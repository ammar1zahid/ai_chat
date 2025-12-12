import { Repository } from 'typeorm';
import { ChatMessage } from '../domain/entities/ChatMessage';
import { AppDataSource } from '../../../shared/database/data-source';

export class ChatMessageRepository {
  private repository: Repository<ChatMessage>;

  constructor() {
    this.repository = AppDataSource.getRepository(ChatMessage);
  }

  async findById(id: string): Promise<ChatMessage | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByUserId(userId: string, limit?: number): Promise<ChatMessage[]> {
    return this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async create(data: Partial<ChatMessage>): Promise<ChatMessage> {
    const message = this.repository.create(data);
    return this.repository.save(message);
  }

  async countByUserIdAndMonth(userId: string, year: number, month: number): Promise<number> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    return this.repository
      .createQueryBuilder('message')
      .where('message.user_id = :userId', { userId })
      .andWhere('message.created_at >= :startDate', { startDate })
      .andWhere('message.created_at <= :endDate', { endDate })
      .getCount();
  }
}
