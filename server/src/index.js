import mongoose from 'mongoose';
import { config } from './config.js';
import { createApp } from './app.js';

if (config.isProd && config.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}

await mongoose.connect(config.mongoUri);
console.log('MongoDB connected');

const server = createApp().listen(config.port, () => console.log(`LocAI API on http://localhost:${config.port}`));

const shutdown = () => server.close(() => mongoose.disconnect().then(() => process.exit(0)));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
