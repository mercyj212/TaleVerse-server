// scripts/seed-admin.js
import 'dotenv/config';
import mongoose from 'mongoose';
import { Admin } from '../src/models/Admin.js';

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB for seeding');

    const email = 'mercyjay501@gmail.com';
    const password = 'TaleVerse501';

    const existing = await Admin.findOne({ email });
    if (existing) {
      console.log('Admin already exists');
    } else {
      await Admin.create({ email, password });
      console.log('Admin created successfully');
    }

    await mongoose.disconnect();
    console.log('Finished');
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exit(1);
  }
};

seed();
