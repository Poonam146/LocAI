import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { errorHandler, notFound } from './middleware/index.js';
import authRoutes from './routes/auth.js';
import placeRoutes from './routes/places.js';
import reviewRoutes, { reviewActions } from './routes/reviews.js';
import meRoutes from './routes/me.js';
import aiRoutes, { tripsRouter } from './routes/ai.js';
import adminRoutes from './routes/admin.js';

export const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin.split(','), credentials: false }));
  app.use(express.json({ limit: '100kb' }));

  const limiter = (windowMs, limit) => rateLimit({ windowMs, limit, standardHeaders: true, legacyHeaders: false, message: { error: 'Too many requests, slow down.' } });
  app.use('/api', limiter(15 * 60 * 1000, 600));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/auth', limiter(15 * 60 * 1000, 30), authRoutes);
  app.use('/api/places/:placeId/reviews', reviewRoutes);
  app.use('/api/places', placeRoutes);
  app.use('/api/reviews', reviewActions);
  app.use('/api/me', meRoutes);
  app.use('/api/ai', limiter(60 * 1000, 30), aiRoutes);
  app.use('/api/trips', limiter(60 * 1000, 30), tripsRouter);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
};
