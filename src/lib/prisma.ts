// Prisma client wrapper for the Promotion Altitude Risk Engine — AI +
// Benchmark Edition.  It exposes a singleton instance to avoid
// creating multiple connections during development.  For more
// information see https://www.prisma.io/docs/guides/database/troubleshooting-orm/help-articles/nextjs-prisma-client.

import { PrismaClient } from '@prisma/client';

declare global {
  // allow global var in node
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const prisma = global.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') global.prisma = prisma;

export default prisma;