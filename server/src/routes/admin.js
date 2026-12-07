import { Router } from 'express';
import { Place, Review, SearchLog, Trip, User } from '../models/index.js';
import { asyncHandler, requireAdmin, requireAuth } from '../middleware/index.js';
import { sentimentOf } from '../services/ai.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', asyncHandler(async (_req, res) => {
  const [users, places, reviews, trips, searches, chats, geminiChats, byCategory, top, reviewTexts] = await Promise.all([
    User.countDocuments(),
    Place.countDocuments(),
    Review.countDocuments(),
    Trip.countDocuments(),
    SearchLog.countDocuments({ kind: 'search' }),
    SearchLog.countDocuments({ kind: 'chat' }),
    SearchLog.countDocuments({ kind: 'chat', source: 'gemini' }),
    Place.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
    SearchLog.aggregate([
      { $group: { _id: { $toLower: '$q' }, n: { $sum: 1 } } },
      { $sort: { n: -1 } },
      { $limit: 8 },
    ]),
    Review.find().select('text').limit(2000).lean(),
  ]);

  const sentiment = { positive: 0, neutral: 0, negative: 0 };
  reviewTexts.forEach((r) => { sentiment[sentimentOf(r.text)] += 1; });

  res.json({
    totals: { users, places, reviews, trips, searches, chats },
    placesByCategory: byCategory.map((c) => ({ category: c._id, count: c.n })),
    topSearches: top.map((t) => ({ q: t._id, count: t.n })),
    sentiment,
    geminiShare: chats ? Math.round((geminiChats / chats) * 100) : 0,
  });
}));

router.get('/users', asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(200).select('name email role createdAt').lean();
  res.json({ users: users.map((u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, createdAt: u.createdAt })) });
}));

export default router;
