import "server-only";
import { PrismaClient } from "@prisma/client";

const cache = globalThis as typeof globalThis & { hirelyDb?: PrismaClient };

export const db = cache.hirelyDb ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") cache.hirelyDb = db;
