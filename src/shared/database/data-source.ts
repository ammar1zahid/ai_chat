import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from '../config';
import { User } from '../../modules/user/domain/entities/User';
import { ChatMessage } from '../../modules/chat/domain/entities/ChatMessage';
import { MonthlyUsage } from '../../modules/chat/domain/entities/MonthlyUsage';
import { SubscriptionBundle } from '../../modules/subscription/domain/entities/SubscriptionBundle';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.name,
  synchronize: true, // just for testing, Set to false in production
  logging: config.nodeEnv === 'development',
  entities: [User, ChatMessage, MonthlyUsage, SubscriptionBundle],
  migrations: [],
  subscribers: [],
});

export const initializeDatabase = async (): Promise<DataSource> => {
  try {
    await AppDataSource.initialize();
    console.log('Database connection established successfully');
    return AppDataSource;
  } catch (error) {
    console.error('Error during database initialization:', error);
    throw error;
  }
};
