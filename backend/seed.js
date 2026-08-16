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
    name: 'System Administrator Account',
    email: 'admin@storerating.com',
    password: adminPassword,
    address: '100 Admin Plaza, Central Headquarters, Metro City',
    role: 'ADMIN',
  });
  console.log('Created Admin:', admin.email);

  // 2. Create Store Owners
  const owner1 = await User.create({
    name: 'Apex Retail Owner Account',
    email: 'owner.apex@storerating.com',
    password: ownerPassword,
    address: '45 Retail Boulevard, Commercial District, Metro City',
    role: 'STORE_OWNER',
  });

  const owner2 = await User.create({
    name: 'Nexus Tech Owner Account',
    email: 'owner.nexus@storerating.com',
    password: ownerPassword,
    address: '88 Innovation Parkway, Tech Park, Silicon Valley',
    role: 'STORE_OWNER',
  });
  console.log('Created Store Owners');

  // 3. Create Customers (Names must be 20-60 chars)
  const user1 = await User.create({
    name: 'Johnathan Alexander Doe',
    email: 'user.john@storerating.com',
    password: userPassword,
    address: '12 Maple Avenue, Suburban Neighborhood, Metro City',
    role: 'NORMAL_USER',
  });

  const user2 = await User.create({
    name: 'Samantha Elizabeth Smith',
    email: 'user.samantha@storerating.com',
    password: userPassword,
    address: '74 Oak Tree Lane, Lakeside Community, Riverdale',
    role: 'NORMAL_USER',
  });

  const user3 = await User.create({
    name: 'Michael Christopher Brown',
    email: 'user.michael@storerating.com',
    password: userPassword,
    address: '302 Pine Street, Downtown Apartment 4B, Metro City',
    role: 'NORMAL_USER',
  });
  console.log('Created Customers');

  // 4. Create Stores
  const store1 = await Store.create({
    name: 'Apex Superstore Metro Plaza',
    email: 'contact@apexsuperstore.com',
    address: '100 Metro Mall Center, 2nd Floor, Downtown Metro City',
    ownerId: owner1._id,
  });

  const store2 = await Store.create({
    name: 'Nexus Electronics & Gadgets',
    email: 'info@nexuselectronics.com',
    address: '500 Tech Galleria Suite 12, Innovation Way, Tech Park',
    ownerId: owner2._id,
  });

  const store3 = await Store.create({
    name: 'Green Horizon Organic Market',
    email: 'hello@greenhorizonmarket.com',
    address: '210 Farmstead Avenue, Organic Square, Riverdale',
    ownerId: null,
  });
  console.log('Created Stores');

  // 5. Create Ratings
  const ratingsData = [
    { userId: user1._id, storeId: store1._id, rating: 5 },
    { userId: user2._id, storeId: store1._id, rating: 4 },
    { userId: user3._id, storeId: store1._id, rating: 5 },
    { userId: user1._id, storeId: store2._id, rating: 3 },
    { userId: user2._id, storeId: store2._id, rating: 4 },
    { userId: user1._id, storeId: store3._id, rating: 5 },
  ];

  await Rating.insertMany(ratingsData);
  console.log('Seeded ratings successfully.');

  console.log('Database seeding complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding error:', err);
  process.exit(1);
});
