// Seeds a default System Administrator account so there's a way to log in
// on a fresh database. Run with: npm run seed
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const name = process.env.SEED_ADMIN_NAME || 'System Administrator Default Account';
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@storerating.com';
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
  const address = process.env.SEED_ADMIN_ADDRESS || 'Head Office, Admin Building';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin account already exists for ${email}, skipping seed.`);
    return;
  }

  const hashed = await bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: {
      name,
      email,
      password: hashed,
      address,
      role: 'ADMIN',
    },
  });

  console.log('Seeded default admin account:');
  console.log(`  email: ${admin.email}`);
  console.log(`  password: ${password}  (change this after first login)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
