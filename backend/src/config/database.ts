import path from 'path';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.util';

// PrismaClient is attached to the `global` object in development to prevent
// exhausting your database connection limit.
const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Test database connection
export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected successfully');
  } catch (error) {
    if (process.env.NODE_ENV !== 'production' && process.env.DATABASE_URL?.includes('localhost:5432')) {
      logger.info('Attempting to start embedded PostgreSQL for local development...');
      try {
        // @ts-ignore
        const { default: EmbeddedPostgres } = await import('embedded-postgres');
        const dbDir = path.resolve(__dirname, '../../.pgdata');
        const pg = new EmbeddedPostgres({
          databaseDir: dbDir,
          user: 'postgres',
          password: 'change_me',
          port: 5432,
          persistent: true,
          initdbFlags: ['--encoding=UTF8', '--locale=C'],
        });
        try { await pg.initialise(); } catch {}
        await pg.start();
        try { await pg.createDatabase('apsacs'); } catch {}
        await prisma.$connect();
        logger.info('✅ Embedded Database connected successfully');
        return;
      } catch (embeddedErr) {
        logger.error('Failed to start embedded PostgreSQL:', embeddedErr);
      }
    }
    logger.error('❌ Database connection failed:', error);
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
  logger.info('Database disconnected');
};