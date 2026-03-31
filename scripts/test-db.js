import 'dotenv/config';
import mongoose from 'mongoose';

const uri = process.env.MONGO_URI;
console.log('MONGO_URI loaded:', uri ? 'YES' : 'NO - CHECK .env FILE');
console.log('Connecting to Atlas...');

try {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 10000,
  });
  console.log('SUCCESS - MongoDB connected');
  await mongoose.disconnect();
  process.exit(0);
} catch (err) {
  console.error('\nFAILED');
  console.error('Error name:', err.name);
  console.error('Error code:', err.code);
  console.error('Error message:', err.message);
  if (err.reason?.servers) {
    for (const [host, desc] of err.reason.servers.entries()) {
      console.error('Server:', host, '| error:', desc?.error?.message || 'unknown');
    }
  }
  process.exit(1);
}
