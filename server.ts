import express from 'express';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';
import {
  AppError,
  cancelBooking,
  completeBooking,
  createBooking,
  createOffer,
  getWalletSummary,
  listBookingsForMember,
  listMembers,
  listOffers,
  rateBooking,
  resetDemoData,
} from './server/db.ts';
import type { SkillCategory, SkillLevel } from './src/types/skillswap.ts';

const CategorySchema = z.enum([
  'Design Systems',
  'Engineering',
  'Motion & Cinema',
  'Product Craft',
  'Data & Strategy',
]);

const LevelSchema = z.enum(['Beginner', 'Intermediate', 'Advanced']);

const CreateOfferSchema = z.object({
  mentorId: z.string().trim().min(1, 'mentorId is required'),
  title: z.string().trim().min(4, 'Skill title must be at least 4 characters').max(120),
  description: z.string().trim().min(12, 'Session outline must be at least 12 characters').max(600),
  category: CategorySchema,
  level: LevelSchema,
  durationMinutes: z.number().int().min(15).max(180),
  creditPrice: z.number().int().min(1, 'Minimum credit cost is 1 CR').max(5, 'Maximum credit cost is 5 CR'),
  slots: z
    .array(
      z.object({
        label: z.string().trim().max(80).optional(),
        isoTime: z.string().trim().min(1),
      })
    )
    .min(1, 'At least 1 future time slot is required')
    .max(6, 'Maximum 6 time slots allowed'),
});

const CreateBookingSchema = z.object({
  offerId: z.string().trim().min(1, 'offerId is required'),
  learnerId: z.string().trim().min(1, 'learnerId is required'),
  slotId: z.string().trim().min(1, 'slotId is required'),
});

const CancelBookingSchema = z.object({
  memberId: z.string().trim().min(1, 'memberId is required'),
});

const CompleteBookingSchema = z.object({
  mentorId: z.string().trim().min(1, 'mentorId is required'),
});

const RateBookingSchema = z.object({
  learnerId: z.string().trim().min(1, 'learnerId is required'),
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().max(280).optional(),
});

const ResetSchema = z.object({
  confirm: z.literal(true),
});

function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (process.env.NODE_ENV === 'test' || process.env.DISABLE_RATE_LIMIT === 'true') {
      next();
      return;
    }
    const key = req.ip || 'local';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || record.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (record.count >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment and try again.',
        code: 'RATE_LIMITED',
      });
      return;
    }
    record.count += 1;
    next();
  };
}

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    throw new AppError(400, 'VALIDATION_ERROR', firstIssue?.message ?? 'Invalid request payload.');
  }
  return parsed.data;
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Security headers (preserve iframe embedding without X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Strict CORS check for cross-origin API requests
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    const allowedOrigin = process.env.APP_URL;
    const extraOrigins = `${process.env.CORS_ORIGINS ?? ''},${process.env.FRONTEND_URL ?? ''}`
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (origin) {
      const host = req.headers.host;
      const isSameHost =
        host &&
        (origin === `https://${host}` ||
          origin === `http://${host}` ||
          origin.startsWith('http://localhost:') ||
          origin.startsWith('http://127.0.0.1:'));
      const isAppUrl = (allowedOrigin && origin === allowedOrigin) || extraOrigins.includes(origin);
      if (isSameHost || isAppUrl) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Demo-Reset');
      }
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use('/api', createRateLimiter(240, 60_000));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/members', (_req, res) => {
    res.json({ members: listMembers() });
  });

  app.get('/api/offers', (req, res) => {
    const offers = listOffers({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      level: typeof req.query.level === 'string' ? req.query.level : undefined,
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
      mentorId: typeof req.query.mentorId === 'string' ? req.query.mentorId : undefined,
    });
    res.json({ offers });
  });

  app.post('/api/offers', (req, res, next) => {
    try {
      const input = parseBody(CreateOfferSchema, req.body);
      const offer = createOffer({
        mentorId: input.mentorId,
        title: input.title,
        description: input.description,
        category: input.category as SkillCategory,
        level: input.level as SkillLevel,
        durationMinutes: input.durationMinutes,
        creditPrice: input.creditPrice,
        slots: input.slots,
      });
      res.status(201).json({ offer });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/bookings', (req, res, next) => {
    try {
      const memberId = typeof req.query.memberId === 'string' ? req.query.memberId.trim() : '';
      if (!memberId) {
        throw new AppError(400, 'MEMBER_REQUIRED', 'Query parameter memberId is required.');
      }
      const roleParam = req.query.role;
      const role = roleParam === 'learner' || roleParam === 'mentor' ? roleParam : 'all';
      const bookings = listBookingsForMember(memberId, role);
      res.json({ bookings });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/bookings', (req, res, next) => {
    try {
      const input = parseBody(CreateBookingSchema, req.body);
      const booking = createBooking(input);
      const wallet = getWalletSummary(input.learnerId);
      res.status(201).json({ booking, wallet });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/bookings/:id/cancel', (req, res, next) => {
    try {
      const input = parseBody(CancelBookingSchema, req.body);
      const booking = cancelBooking(req.params.id, input.memberId);
      const wallet = getWalletSummary(input.memberId);
      res.json({ booking, wallet });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/bookings/:id/complete', (req, res, next) => {
    try {
      const input = parseBody(CompleteBookingSchema, req.body);
      const booking = completeBooking(req.params.id, input.mentorId);
      const wallet = getWalletSummary(input.mentorId);
      res.json({ booking, wallet });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/bookings/:id/rate', (req, res, next) => {
    try {
      const input = parseBody(RateBookingSchema, req.body);
      const booking = rateBooking(req.params.id, input.learnerId, input.rating, input.review);
      res.json({ booking });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/wallet', (req, res, next) => {
    try {
      const memberId = typeof req.query.memberId === 'string' ? req.query.memberId.trim() : '';
      if (!memberId) {
        throw new AppError(400, 'MEMBER_REQUIRED', 'Query parameter memberId is required.');
      }
      const wallet = getWalletSummary(memberId);
      res.json(wallet);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/reset', (req, res, next) => {
    try {
      if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_RESET !== 'true') {
        throw new AppError(403, 'RESET_DISABLED', 'Demo reset is disabled in this environment.');
      }
      if (req.headers['x-demo-reset'] !== 'confirm') {
        parseBody(ResetSchema, req.body);
      }
      resetDemoData();
      res.json({ ok: true, members: listMembers() });
    } catch (err) {
      next(err);
    }
  });

  // 404 for unknown API endpoints
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.', code: 'NOT_FOUND' });
  });

  // Centralized safe error handler (never leaks stack traces or SQL details)
  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof AppError) {
      res.status(err.status).json({ error: err.message, code: err.code });
      return;
    }
    const sqliteErr = err as { code?: string; message?: string };
    if (sqliteErr?.code === 'ERR_SQLITE_ERROR' && sqliteErr.message?.includes('UNIQUE')) {
      res.status(409).json({
        error: 'This slot or operation has already been processed.',
        code: 'CONFLICT',
      });
      return;
    }
    console.error('Unexpected API error:', err);
    res.status(500).json({ error: 'Internal server error.', code: 'INTERNAL_ERROR' });
  });

  return app;
}

async function startServer() {
  const app = createApiApp();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillSwap server listening on http://localhost:${PORT}`);
  });
}

const isMainModule =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  startServer().catch((err) => {
    console.error('Failed to start SkillSwap server:', err);
    process.exit(1);
  });
}
