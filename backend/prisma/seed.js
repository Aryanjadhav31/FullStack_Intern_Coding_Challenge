import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Password hashes
  const adminPassword = await bcrypt.hash('Admin@12345', 10);
  const ownerPassword = await bcrypt.hash('Owner@12345', 10);
  const userPassword = await bcrypt.hash('User@12345', 10);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@storerating.com' },
    update: {},
    create: {
      name: 'System Administrator Account',
      email: 'admin@storerating.com',
      password: adminPassword,
      address: '100 Admin Plaza, Central Headquarters, Metro City',
      role: Role.ADMIN,
    },
  });
  console.log('Created Admin:', admin.email);

  // 2. Create Store Owners
  const owner1 = await prisma.user.upsert({
    where: { email: 'owner.apex@storerating.com' },
    update: {},
    create: {
      name: 'Apex Retail Owner Account',
      email: 'owner.apex@storerating.com',
      password: ownerPassword,
      address: '45 Retail Boulevard, Commercial District, Metro City',
      role: Role.STORE_OWNER,
    },
  });

  const owner2 = await prisma.user.upsert({
    where: { email: 'owner.nexus@storerating.com' },
    update: {},
    create: {
      name: 'Nexus Tech Owner Account',
      email: 'owner.nexus@storerating.com',
      password: ownerPassword,
      address: '88 Innovation Parkway, Tech Park, Silicon Valley',
      role: Role.STORE_OWNER,
    },
  });
  console.log('Created Store Owners');

  // 3. Create Normal Users (Names must be 20-60 chars)
  const user1 = await prisma.user.upsert({
    where: { email: 'user.john@storerating.com' },
    update: {},
    create: {
      name: 'Johnathan Alexander Doe',
      email: 'user.john@storerating.com',
      password: userPassword,
      address: '12 Maple Avenue, Suburban Neighborhood, Metro City',
      role: Role.NORMAL_USER,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user.samantha@storerating.com' },
    update: {},
    create: {
      name: 'Samantha Elizabeth Smith',
      email: 'user.samantha@storerating.com',
      password: userPassword,
      address: '74 Oak Tree Lane, Lakeside Community, Riverdale',
      role: Role.NORMAL_USER,
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'user.michael@storerating.com' },
    update: {},
    create: {
      name: 'Michael Christopher Brown',
      email: 'user.michael@storerating.com',
      password: userPassword,
      address: '302 Pine Street, Downtown Apartment 4B, Metro City',
      role: Role.NORMAL_USER,
    },
  });
  console.log('Created Normal Users');

  // 4. Create Stores
  const store1 = await prisma.store.upsert({
    where: { email: 'contact@apexsuperstore.com' },
    update: { ownerId: owner1.id },
    create: {
      name: 'Apex Superstore Metro Plaza',
      email: 'contact@apexsuperstore.com',
      address: '100 Metro Mall Center, 2nd Floor, Downtown Metro City',
      ownerId: owner1.id,
    },
  });

  const store2 = await prisma.store.upsert({
    where: { email: 'info@nexuselectronics.com' },
    update: { ownerId: owner2.id },
    create: {
      name: 'Nexus Electronics & Gadgets',
      email: 'info@nexuselectronics.com',
      address: '500 Tech Galleria Suite 12, Innovation Way, Tech Park',
      ownerId: owner2.id,
    },
  });

  const store3 = await prisma.store.upsert({
    where: { email: 'hello@greenhorizonmarket.com' },
    update: {},
    create: {
      name: 'Green Horizon Organic Market',
      email: 'hello@greenhorizonmarket.com',
      address: '210 Farmstead Avenue, Organic Square, Riverdale',
      ownerId: null,
    },
  });
  console.log('Created Stores');

  // 5. Create Sample Ratings
  const ratingsData = [
    { userId: user1.id, storeId: store1.id, rating: 5 },
    { userId: user2.id, storeId: store1.id, rating: 4 },
    { userId: user3.id, storeId: store1.id, rating: 5 },
    { userId: user1.id, storeId: store2.id, rating: 3 },
    { userId: user2.id, storeId: store2.id, rating: 4 },
    { userId: user1.id, storeId: store3.id, rating: 5 },
  ];

  for (const r of ratingsData) {
    await prisma.rating.upsert({
      where: {
        userId_storeId: { userId: r.userId, storeId: r.storeId },
      },
      update: { rating: r.rating },
      create: r,
    });
  }
  console.log('Seeded ratings successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
