require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const complianceRouter = require('./routes/compliance');
const reviewsRouter = require('./routes/reviews');
const mediaRouter = require('./routes/media');

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';

const corsOptions = {
  origin(origin, cb) {
    // Allow non-browser/health checks with no Origin; enforce allowlist for browsers.
    if (!origin) return cb(null, true);
    if (ALLOWED_ORIGIN && origin === ALLOWED_ORIGIN) return cb(null, true);
    return cb(new Error('CORS_NOT_ALLOWED'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  maxAge: 86400
};

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '32kb' }));

const postLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler(_req, res) {
    res.status(429).json({ ok: false, error: 'Too many requests. Please try again later.' });
  }
});

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'securify-backend' });
});

app.use('/api/compliance-check', postLimiter, complianceRouter);
app.use('/api/reviews', reviewsRouter(postLimiter));
app.use('/api/media', mediaRouter(postLimiter));

app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'Not found.' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err && err.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({ ok: false, error: 'Origin not allowed.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Request payload too large.' });
  }
  // Never leak stack traces or secrets.
  return res.status(500).json({ ok: false, error: 'Internal server error.' });
});

function safeMongoError(err) {
  const reason = err && err.reason;
  const source = reason || err;
  let message = source && typeof source.message === 'string' ? source.message : '';
  message = message
    .replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[REDACTED_MONGODB_URI]')
    .replace(/\b(?:password|pwd)=[^\s&]+/gi, '$1=[REDACTED]')
    .slice(0, 300);
  return {
    name: err && err.name,
    code: err && err.code,
    codeName: err && err.codeName,
    reasonName: reason && reason.name,
    reasonCode: reason && reason.code,
    reasonCodeName: reason && reason.codeName,
    reasonMessage: message
  };
}

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI is not set.');
    process.exit(1);
  }
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    console.log('MongoDB connected.');
  } catch (err) {
    console.error('MongoDB connection failed.', safeMongoError(err));
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start();
