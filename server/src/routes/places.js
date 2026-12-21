import { Router } from 'express';
import { z } from 'zod';
import { Collection, Place, Review, User } from '../models/index.js';
import { asyncHandler, HttpError, requireAdmin, requireAuth, validate } from '../middleware/index.js';
import { haversineKm, priceValueFromBudget, reviewDto, withPlaceDefaults } from '../services/helpers.js';

const router = Router();

const csv = z.string().optional().transform((v) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []));
const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: csv,
  price: csv,
  tag: csv,
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxDistance: z.coerce.number().positive().optional(),
  openNow: z.enum(['true', 'false']).optional(),
  sort: z.enum(['relevance', 'rating', 'distance', 'price', 'reviews']).default('relevance'),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
}).refine(({ lat, lng }) => (lat === undefined) === (lng === undefined), {
  message: 'Supply both lat and lng or omit both',
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', validate(listQuery, 'query'), asyncHandler(async (req, res) => {
  const f = req.validQuery;
  const filter = {};
  if (f.category.length) filter.category = { $in: f.category };
  if (f.price.length) filter.priceRange = { $in: f.price };
  if (f.tag.length) filter.aiTag = { $in: f.tag };
  if (f.minRating) filter.rating = { $gte: f.minRating };
  if (f.openNow === 'true') filter.isOpen = true;
  if (f.q) {
    const rx = new RegExp(escapeRegex(f.q), 'i'); // escaped: user input never becomes a regex
    filter.$or = [{ name: rx }, { location: rx }, { category: rx }, { bestFor: rx }];
  }

  let places = await Place.find(filter).select('-reviews -__v').lean();

  // Distance from the caller when coordinates are given, else the stored demo distance.
  if (f.lat !== undefined && f.lng !== undefined) {
    places = places.map((p) => ({
      ...p,
      distance: Number.isFinite(p.latitude) && Number.isFinite(p.longitude)
        ? haversineKm(f.lat, f.lng, p.latitude, p.longitude)
        : p.distance,
    }));
  }
  if (f.maxDistance) places = places.filter((p) => p.distance <= f.maxDistance);

  const sorters = {
    rating: (a, b) => b.rating - a.rating,
    distance: (a, b) => a.distance - b.distance,
    price: (a, b) => a.priceValue - b.priceValue,
    reviews: (a, b) => b.reviewCount - a.reviewCount,
    relevance: (a, b) => (b.recommendedScore || 0) - (a.recommendedScore || 0),
  };
  places.sort(sorters[f.sort]);
  // Keep full precision until after radius filtering and nearest-first sorting.
  if (f.lat !== undefined) {
    for (const p of places) {
      if (Number.isFinite(p.latitude) && Number.isFinite(p.longitude)) {
        p.distance = Math.round(p.distance * 10) / 10;
      }
    }
  }
  res.json({ count: places.length, places });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid place id');
  const place = await Place.findOne({ id }).select('-__v').lean();
  if (!place) throw new HttpError(404, 'Place not found');
  const reviews = await Review.find({ placeId: id }).sort({ createdAt: -1 }).lean();
  res.json({ place: { ...place, reviews: reviews.map(reviewDto) } });
}));

// ---- Admin CRUD ----
const placeBody = z.object({
  name: z.string().trim().min(2).max(120),
  category: z.enum(['Restaurant', 'Café', 'Hotel', 'Park', 'Tourist Place', 'Shopping', 'Hospital', 'Temple', 'Petrol Pump', 'ATM']),
  location: z.string().trim().min(2).max(120),
  budget: z.string().trim().max(40).default('₹100–₹400'),
  rating: z.coerce.number().min(0).max(5).default(4),
  distance: z.coerce.number().min(0).max(500).default(1),
  description: z.string().trim().max(2000).default(''),
  image: z.string().trim().url().max(500).optional().or(z.literal('')),
  aiTag: z.enum(['Great for studying', 'Perfect for dates', 'Family friendly', 'Budget friendly', 'Great ambience']).optional(),
  bestFor: z.string().trim().max(120).optional(),
  highlights: z.array(z.string().max(60)).max(12).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  isOpen: z.boolean().optional(),
});

router.post('/', requireAuth, requireAdmin, validate(placeBody), asyncHandler(async (req, res) => {
  const last = await Place.findOne().sort({ id: -1 }).select('id').lean();
  const body = { ...req.body };
  if (!body.image) delete body.image;
  const place = await Place.create(withPlaceDefaults({ ...body, id: (last?.id || 0) + 1, priceValue: priceValueFromBudget(body.budget) }));
  res.status(201).json({ place });
}));

router.put('/:id', requireAuth, requireAdmin, validate(placeBody.partial()), asyncHandler(async (req, res) => {
  const patch = { ...req.body };
  if (patch.budget) patch.priceValue = priceValueFromBudget(patch.budget);
  if (patch.priceValue) patch.priceRange = '₹'.repeat(patch.priceValue);
  if (patch.isOpen !== undefined) patch.openStatus = patch.isOpen ? 'Open Now' : 'Closed';
  const place = await Place.findOneAndUpdate({ id: Number(req.params.id) }, { $set: patch }, { new: true, runValidators: true }).lean();
  if (!place) throw new HttpError(404, 'Place not found');
  res.json({ place });
}));

router.delete('/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const place = await Place.findOneAndDelete({ id });
  if (!place) throw new HttpError(404, 'Place not found');
  // Clean up everything that referenced it.
  await Promise.all([
    Review.deleteMany({ placeId: id }),
    User.updateMany({ savedIds: id }, { $pull: { savedIds: id } }),
    Collection.updateMany({ placeIds: id }, { $pull: { placeIds: id } }),
  ]);
  res.status(204).end();
}));

export default router;
