import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User.js';
import Store from './src/models/Store.js';
import Rating from './src/models/Rating.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/store-rating-app';

async function seed() {
  console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
  await mongoose.connect(MONGODB_URI);

  console.log('Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Store.deleteMany({}),
    Rating.deleteMany({}),
  ]);

  console.log('Hashing passwords...');
  const adminPassword = await bcrypt.hash('Admin@12345', 10);
  const ownerPassword = await bcrypt.hash('Owner@12345', 10);
  const userPassword = await bcrypt.hash('User@12345', 10);

  // 1. Create Admin
  const admin = await User.create({
    name: 'Aryan Prakash Jadhav',
    email: 'admin@storerating.com',
    password: adminPassword,
    address: 'Pune, Maharashtra',
    role: 'ADMIN',
  });
  console.log('Created Admin:', admin.name, `(${admin.email})`);

  // 2. Create Store Owner
  const owner = await User.create({
    name: 'Atharva Jadhav',
    email: 'owner.apex@storerating.com',
    password: ownerPassword,
    address: 'Pune, Maharashtra',
    role: 'STORE_OWNER',
  });
  console.log('Created Store Owner:', owner.name, `(${owner.email})`);

  // 3. Create Customer
  const customer = await User.create({
    name: 'Aashish Jadhav',
    email: 'user.aashish@storerating.com',
    password: userPassword,
    address: 'Pune, Maharashtra',
    role: 'NORMAL_USER',
  });
  console.log('Created Customer:', customer.name, `(${customer.email})`);

  // 4. Create Store linked to Store Owner
  const store = await Store.create({
    name: 'Apex Electronics Store',
    email: 'contact@apexelectronics.com',
    address: 'Pune, Maharashtra',
    ownerId: owner._id,
  });
  console.log('Created Store:', store.name);

  // 5. Create Initial Rating
  await Rating.create({
    userId: customer._id,
    storeId: store._id,
    rating: 5,
  });
  console.log('Created Rating for Store.');

  console.log('Database seeding complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
