// Single shared Prisma client instance. Importing this everywhere avoids
// exhausting the PostgreSQL connection pool by opening a new client per file.
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;
