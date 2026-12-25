import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) {
  throw new Error('Set SEED_PASSWORD to at least 8 characters in .env before seeding users');
}
if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is not configured');
}

try {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const role of ['admin', 'staff', 'customer']) {
    const email = `${role}@brutaleats.test`;
    const user = (await User.findOne({ email })) || new User({ email });
    user.name = `Test ${role}`;
    user.role = role;
    await user.setPassword(password);
    await user.save();
    console.log(`Seeded ${email}`);
  }
} finally {
  await mongoose.disconnect();
}
