import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { env } from './config/environment';
import routes from './routes';
import { errorHandler } from './middlewares/error.middleware';
import { rejectUnsafeObjectKeys } from './middlewares/sanitize.middleware';
import logger from './utils/logger.util';

const app = express();

app.disable('x-powered-by');
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Production Security Headers with Content Security Policy
// (Google Auth origins removed; Google Fonts, Maps, and YouTube embeds preserved)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
        ],
        fontSrc: [
          "'self'",
          'https://fonts.gstatic.com',
          'data:',
        ],
        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://res.cloudinary.com',
          'https://images.unsplash.com',
          'https://lh3.googleusercontent.com',
        ],
        mediaSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://res.cloudinary.com',
        ],
        connectSrc: [
          "'self'",
          ...env.FRONTEND_URLS,
          'https://api.cloudinary.com',
        ],
        frameSrc: [
          "'self'",
          'https://www.google.com',
          'https://www.youtube.com',
        ],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
      },
    },
    hsts: env.NODE_ENV === 'production' ? {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    } : false,
  })
);

// CORS configuration: strictly bounded to configured frontend origins
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || env.FRONTEND_URLS.includes(origin)) return cb(null, true);
      return cb(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

// Rate limiters (Defense-in-depth process-level store)
const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Too many authentication attempts, please try again later.' },
});

const recoveryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many password recovery requests, please try again later.' },
});

app.use('/api', generalLimiter);
app.use(`${env.API_PREFIX}/auth`, authLimiter);
app.use(`${env.API_PREFIX}/auth/forgot-password`, recoveryLimiter);
app.use(`${env.API_PREFIX}/auth/verify-security`, recoveryLimiter);
app.use(`${env.API_PREFIX}/auth/reset-password`, recoveryLimiter);

app.use(
  env.NODE_ENV === 'development'
    ? morgan('dev')
    : morgan('combined', { stream: { write: (m) => logger.info(m.trim()) } })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(rejectUnsafeObjectKeys);

// Sensitive Caching Prevention Middleware for authenticated and user-management endpoints
const noCacheSensitive = (_req: Request, res: Response, next: NextFunction): void => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
};

app.use(`${env.API_PREFIX}/auth`, noCacheSensitive);
app.use(`${env.API_PREFIX}/users`, noCacheSensitive);
app.use(`${env.API_PREFIX}/notifications`, noCacheSensitive);

app.use(
  '/uploads',
  express.static(path.resolve(process.cwd(), env.UPLOAD_PATH), {
    fallthrough: false,
    maxAge: env.NODE_ENV === 'production' ? '7d' : 0,
  })
);

app.get('/health', (_req, res) =>
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  })
);

app.use(env.API_PREFIX, routes);

app.use((_req, res) => res.status(404).json({ success: false, message: 'Resource not found' }));
app.use(errorHandler);

export default app;
