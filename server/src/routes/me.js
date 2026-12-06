import { Router } from 'express';
import { z } from 'zod';
import { Collection, Place, SearchLog, Trip, User } from '../models/index.js';
import { asyncHandler, HttpError, requireAuth, validate } from '../middleware/index.js';
import { userDto } from '../services/helpers.js';

// Everything under /api/me — profile, saved places, collections, trips. All require login.
const router = Router();
router.use(requireAuth);

// ---- Profile ----
router.get('/', asyncHandler(async (req, res) => {
  const [searches, trips, recent] = await Promise.all([
    SearchLog.countDocuments({ user: req.user._id }),
    Trip.countDocuments({ user: req.user._id }),
    SearchLog.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30).select('q').lean(),
  ]);
  res.json({
    user: userDto(req.user),
    stats: { searches, trips, saved: req.user.savedIds.length },
    recentSearches: [...new Set(recent.map((r) => r.q))].slice(0, 6),
  });
}));

const profileBody = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  prefs: z.object({
    city: z.string().trim().max(80).optional(),
    budget: z.coerce.number().min(0).max(1_000_000).optional(),
    interests: z.array(z.enum(['Food', 'Culture', 'Nature', 'Shopping', 'Relax'])).max(5).optional(),
    language: z.enum(['English', 'Telugu', 'Hindi', 'Tamil']).optional(),
    emailAlerts: z.boolean().optional(),
  }).optional(),
});

router.put('/', validate(profileBody), asyncHandler(async (req, res) => {
  const { name, email, prefs } = req.body;
  if (email && email !== req.user.email) {
    if (await User.exists({ email, _id: { $ne: req.user._id } })) throw new HttpError(409, 'Email already in use');
    req.user.email = email;
  }
  if (name) req.user.name = name;
  if (prefs) Object.entries(prefs).forEach(([k, v]) => { req.user.prefs[k] = v; });
  await req.user.save();
  res.json({ user: userDto(req.user) });
}));

// ---- Saved places ----
const placeParam = async (req) => {
  const id = Number(req.params.placeId);
  if (!Number.isInteger(id) || !(await Place.exists({ id }))) throw new HttpError(404, 'Place not found');
  return id;
};

router.get('/saved', (req, res) => res.json({ savedIds: req.user.savedIds }));

router.put('/saved/:placeId', asyncHandler(async (req, res) => {
  const id = await placeParam(req);
  await User.updateOne({ _id: req.user._id }, { $addToSet: { savedIds: id } });
  res.json({ saved: true });
}));

router.delete('/saved/:placeId', asyncHandler(async (req, res) => {
  const id = Number(req.params.placeId);
  await Promise.all([
    User.updateOne({ _id: req.user._id }, { $pull: { savedIds: id } }),
    Collection.updateMany({ user: req.user._id }, { $pull: { placeIds: id } }),
  ]);
  res.json({ saved: false });
}));

// ---- Collections ----
const collectionBody = z.object({ name: z.string().trim().min(1).max(60) });
const dto = (c) => ({ id: String(c._id), name: c.name, placeIds: c.placeIds });

router.get('/collections', asyncHandler(async (req, res) => {
  const list = await Collection.find({ user: req.user._id }).sort({ createdAt: 1 }).lean();
  res.json({ collections: list.map(dto) });
}));

router.post('/collections', validate(collectionBody), asyncHandler(async (req, res) => {
  if ((await Collection.countDocuments({ user: req.user._id })) >= 50) throw new HttpError(400, 'Collection limit reached');
  const c = await Collection.create({ user: req.user._id, name: req.body.name });
  res.status(201).json({ collection: dto(c) });
}));

router.delete('/collections/:id', asyncHandler(async (req, res) => {
  const r = await Collection.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!r.deletedCount) throw new HttpError(404, 'Collection not found');
  res.status(204).end();
}));

// Adding a place to a collection also saves it.
router.put('/collections/:id/places/:placeId', asyncHandler(async (req, res) => {
  const placeId = await placeParam(req);
  const c = await Collection.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $addToSet: { placeIds: placeId } }, { new: true });
  if (!c) throw new HttpError(404, 'Collection not found');
  await User.updateOne({ _id: req.user._id }, { $addToSet: { savedIds: placeId } });
  res.json({ collection: dto(c) });
}));

router.delete('/collections/:id/places/:placeId', asyncHandler(async (req, res) => {
  const c = await Collection.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $pull: { placeIds: Number(req.params.placeId) } }, { new: true });
  if (!c) throw new HttpError(404, 'Collection not found');
  res.json({ collection: dto(c) });
}));

// ---- Trips ----
const tripBody = z.object({ title: z.string().trim().min(1).max(120), plan: z.object({ days: z.array(z.any()).max(7) }).passthrough() });
const tripDto = (t) => ({ id: String(t._id), title: t.title, plan: t.plan, createdAt: new Date(t.createdAt).getTime() });

router.get('/trips', asyncHandler(async (req, res) => {
  const trips = await Trip.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ trips: trips.map(tripDto) });
}));

router.post('/trips', validate(tripBody), asyncHandler(async (req, res) => {
  const t = await Trip.create({ user: req.user._id, title: req.body.title, plan: req.body.plan });
  res.status(201).json({ trip: tripDto(t) });
}));

router.delete('/trips/:id', asyncHandler(async (req, res) => {
  const r = await Trip.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!r.deletedCount) throw new HttpError(404, 'Trip not found');
  res.status(204).end();
}));

export default router;
