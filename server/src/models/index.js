import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    savedIds: { type: [Number], default: [] },
    prefs: {
      city: { type: String, default: 'Hyderabad, India' },
      budget: { type: Number, default: 1500, min: 0 },
      interests: { type: [String], default: [] },
      language: { type: String, default: 'English' },
      emailAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Places keep the numeric `id` the frontend already routes on (/places/:id).
const placeSchema = new Schema(
  {
    id: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, default: 0 },
    distance: { type: Number, default: 0 },
    latitude: Number,
    longitude: Number,
    priceValue: { type: Number, default: 1 },
    isOpen: { type: Boolean, default: true },
    aiTag: String,
  },
  { strict: false, timestamps: true }
);
placeSchema.index({ name: 'text', description: 'text', bestFor: 'text' });

const reviewSchema = new Schema(
  {
    placeId: { type: Number, required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    avatar: String,
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, maxlength: 2000 },
    helpfulCount: { type: Number, default: 0 },
    dateLabel: String, // used by seeded reviews ("2 days ago")
  },
  { timestamps: true }
);

const collectionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    placeIds: { type: [Number], default: [] },
  },
  { timestamps: true }
);

const tripSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 120 },
    plan: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const searchLogSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    kind: { type: String, enum: ['search', 'chat'], required: true },
    q: { type: String, required: true, maxlength: 500 },
    source: { type: String, default: 'local' },
    results: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

export const User = model('User', userSchema);
export const Place = model('Place', placeSchema);
export const Review = model('Review', reviewSchema);
export const Collection = model('Collection', collectionSchema);
export const Trip = model('Trip', tripSchema);
export const SearchLog = model('SearchLog', searchLogSchema);
