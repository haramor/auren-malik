import { PrismaClient } from "@prisma/client";

const globalForDb = globalThis as unknown as { db: PrismaClient };

// Add logging to debug database connection issues
const createPrismaClient = () => {
  const client = new PrismaClient({
    log: ['error'],
  });

  return client;
};

export const db = globalForDb.db || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForDb.db = db;
