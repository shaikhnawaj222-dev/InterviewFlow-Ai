require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';

if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 24 || process.env.JWT_SECRET.includes('replace_with'))) {
  console.error('FATAL: Set a strong JWT_SECRET (min 24 chars) in production.');
  process.exit(1);
}

connectDB();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  next();
});

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));

// Lightweight in-memory rate limiter
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  return (req, res, next) => {
    const key = `${req.ip}:${req.baseUrl}`;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ message });
    }
    next();
  };
}

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please try again later.'
});

const aiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 25,
  message: 'Too many requests. Please slow down.'
});

app.get('/api/health', (req, res) =>
  res.json({
    status: 'ok',
    service: 'InterviewFlow.AI API',
    dbConnected: mongoose.connection.readyState === 1
  })
);

const requireDB = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    console.warn('Blocked request: Database not connected. Start MongoDB locally or set MONGO_URI in server/.env.');
    return res.status(503).json({
      message: 'Service is temporarily unavailable. Please try again shortly.'
    });
  }
  next();
};

app.use('/api/auth', authLimiter, requireDB, authRoutes);
app.use('/api/interviews', aiLimiter, (req, res, next) => {
  if (req.path === '/analyze-resume') return next();
  return requireDB(req, res, next);
}, interviewRoutes);
app.use('/api/payments', requireDB, paymentRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = status >= 500 && isProd ? 'Internal server error' : (err.message || 'Internal server error');
  res.status(status).json({ message });
});

app.listen(PORT, () => console.log(`InterviewFlow.AI server running on http://localhost:${PORT}`));