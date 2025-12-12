import dotenv from 'dotenv';

dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    name: process.env.DB_NAME || 'ai_chat_db',
  },
  openai: {
    responseDelayMs: parseInt(process.env.OPENAI_RESPONSE_DELAY_MS || '1000', 10),
  },
  freeMessagesPerMonth: 3,
};
