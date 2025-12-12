import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ChatMessage } from '../../../chat/domain/entities/ChatMessage';
import { MonthlyUsage } from '../../../chat/domain/entities/MonthlyUsage';
import { SubscriptionBundle } from '../../../subscription/domain/entities/SubscriptionBundle';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => ChatMessage, chatMessage => chatMessage.user)
  chatMessages!: ChatMessage[];

  @OneToMany(() => MonthlyUsage, monthlyUsage => monthlyUsage.user)
  monthlyUsages!: MonthlyUsage[];

  @OneToMany(() => SubscriptionBundle, subscription => subscription.user)
  subscriptions!: SubscriptionBundle[];
}
