import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from '../config.js';
import { Place, Review, User } from '../models/index.js';

const places = JSON.parse(fs.readFileSync(new URL('../../data/places.json', import.meta.url), 'utf8'));

await mongoose.connect(config.mongoUri);

// Idempotent: upsert places by numeric id, only insert seed reviews for places that have none.
for (const { reviews = [], ...place } of places) {
  await Place.updateOne({ id: place.id }, { $set: place }, { upsert: true });
  if (reviews.length && !(await Review.exists({ placeId: place.id }))) {
    await Review.insertMany(
      reviews.map((r) => ({ placeId: place.id, name: r.name, avatar: r.avatar, rating: r.rating, text: r.text, helpfulCount: r.helpfulCount, dateLabel: r.date }))
    );
  }
}

const ensureUser = async (name, email, password, role) => {
  if (await User.exists({ email })) return console.log(`exists: ${email}`);
  await User.create({ name, email, role, passwordHash: await bcrypt.hash(password, 12), savedIds: role === 'user' ? [1, 3] : [] });
  console.log(`created ${role}: ${email}`);
};

await ensureUser('LocAI Admin', process.env.SEED_ADMIN_EMAIL || 'admin@locai.dev', process.env.SEED_ADMIN_PASSWORD || 'Admin@12345', 'admin');
await ensureUser('Poonam', process.env.SEED_DEMO_EMAIL || 'poonam@example.com', process.env.SEED_DEMO_PASSWORD || 'Demo@12345', 'user');

console.log(`Seeded ${places.length} places`);
await mongoose.disconnect();
