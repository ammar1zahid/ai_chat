import { Repository } from 'typeorm';
import { MonthlyUsage } from '../domain/entities/MonthlyUsage';
import { AppDataSource } from '../../../shared/database/data-source';

export class MonthlyUsageRepository {
  private repository: Repository<MonthlyUsage>;

  constructor() {
    this.repository = AppDataSource.getRepository(MonthlyUsage);
  }

  async findByUserAndMonth(
    userId: string,
    year: number,
    month: number
  ): Promise<MonthlyUsage | null> {
    return this.repository.findOne({
      where: { userId, year, month },
    });
  }

  async findOrCreate(userId: string, year: number, month: number): Promise<MonthlyUsage> {
    let usage = await this.findByUserAndMonth(userId, year, month);

    if (!usage) {
      usage = this.repository.create({
        userId,
        year,
        month,
        freeMessagesUsed: 0,
        totalMessages: 0,
      });
      usage = await this.repository.save(usage);
    }

    return usage;
  }

  async save(usage: MonthlyUsage): Promise<MonthlyUsage> {
    return this.repository.save(usage);
  }

  async findByUserId(userId: string): Promise<MonthlyUsage[]> {
    return this.repository.find({
      where: { userId },
      order: { year: 'DESC', month: 'DESC' },
    });
  }
}
