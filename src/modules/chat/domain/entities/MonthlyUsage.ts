import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from '../../../user/domain/entities/User';

@Entity('monthly_usage')
@Unique(['userId', 'year', 'month'])
export class MonthlyUsage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @ManyToOne(() => User, user => user.monthlyUsages)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ type: 'int' })
  year!: number;

  @Column({ type: 'int' })
  month!: number;

  @Column({ name: 'free_messages_used', type: 'int', default: 0 })
  freeMessagesUsed!: number;

  @Column({ name: 'total_messages', type: 'int', default: 0 })
  totalMessages!: number;

  // Domain methods
  canUseFreeMessage(freeLimit: number): boolean {
    return this.freeMessagesUsed < freeLimit;
  }

  incrementFreeUsage(): void {
    this.freeMessagesUsed += 1;
    this.totalMessages += 1;
  }

  incrementPaidUsage(): void {
    this.totalMessages += 1;
  }
}
