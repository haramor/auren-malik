import { PrismaClient } from "@prisma/client";

const globalForDb = globalThis as unknown as { db: PrismaClient };

// Add logging to debug database connection issues
const createPrismaClient = () => {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

  // Add connection debugging
  if (process.env.NODE_ENV === 'development') {
    console.log('🔍 Creating Prisma client with DATABASE_URL:', 
      process.env.DATABASE_URL ? 'Set' : 'Not set');
  }

  return client;
};

export const db = globalForDb.db || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
