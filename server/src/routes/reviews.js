import { Router } from 'express';
import { z } from 'zod';
import { Place, Review } from '../models/index.js';
import { asyncHandler, HttpError, requireAuth, validate } from '../middleware/index.js';
import { reviewDto } from '../services/helpers.js';

const router = Router({ mergeParams: true });

const reviewBody = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().trim().min(5, 'Review is too short').max(2000),
});

router.get('/', asyncHandler(async (req, res) => {
  const reviews = await Review.find({ placeId: Number(req.params.placeId) }).sort({ createdAt: -1 }).lean();
  res.json({ reviews: reviews.map(reviewDto) });
}));

router.post('/', requireAuth, validate(reviewBody), asyncHandler(async (req, res) => {
  const placeId = Number(req.params.placeId);
  const place = await Place.findOne({ id: placeId });
  if (!place) throw new HttpError(404, 'Place not found');

  const review = await Review.create({
    placeId, user: req.user._id, name: req.user.name, rating: req.body.rating, text: req.body.text,
  });

  // Running average so seeded ratings/counts are preserved.
  const n = place.reviewCount || 0;
  place.rating = Math.round(((place.rating * n + req.body.rating) / (n + 1)) * 10) / 10;
  place.reviewCount = n + 1;
  await place.save();

  res.status(201).json({ review: reviewDto(review), rating: place.rating, reviewCount: place.reviewCount });
}));

// Separate router mounted at /reviews for per-review actions.
export const reviewActions = Router();
reviewActions.post('/:id/helpful', requireAuth, asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { helpfulCount: 1 } }, { new: true });
  if (!review) throw new HttpError(404, 'Review not found');
  res.json({ review: reviewDto(review) });
}));

export default router;
