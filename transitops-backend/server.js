// ══════════════════════════════════════════════════════════════
// TransitOps – Server Entry Point
// Express.js backend with MongoDB, JWT auth, and RBAC.
// ══════════════════════════════════════════════════════════════

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const config = require('./config/config');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const errorHandler = require('./middlewares/errorHandler');
const ApiError = require('./utils/ApiError');

// ── Connect to MongoDB ─────────────────────────────────────
connectDB();

const app = express();

// ── Security & Middleware ───────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: config.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(cookieParser());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api', limiter);

// Stricter limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many auth attempts, please try again later' },
});
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth/register', authLimiter);

// HTTP logging
if (config.NODE_ENV !== 'test') {
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
}

// ── Health Check ────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', environment: config.NODE_ENV });
});

// ── API Routes ──────────────────────────────────────────────
const API_VERSION = 'v1';

app.use(`/api/${API_VERSION}/auth`, require('./routes/authRoutes'));
app.use(`/api/${API_VERSION}/vehicles`, require('./routes/vehicleRoutes'));
app.use(`/api/${API_VERSION}/drivers`, require('./routes/driverRoutes'));
app.use(`/api/${API_VERSION}/trips`, require('./routes/tripRoutes'));
app.use(`/api/${API_VERSION}/maintenance`, require('./routes/maintenanceRoutes'));
app.use(`/api/${API_VERSION}/fuel-logs`, require('./routes/fuelRoutes'));
app.use(`/api/${API_VERSION}/expenses`, require('./routes/expenseRoutes'));
app.use(`/api/${API_VERSION}/notifications`, require('./routes/notificationRoutes'));
app.use(`/api/${API_VERSION}/dashboard`, require('./routes/dashboardRoutes'));
app.use(`/api/${API_VERSION}/export`, require('./routes/exportRoutes'));

// ── 404 Handler ─────────────────────────────────────────────
app.all('*', (req, res, next) => {
  next(new ApiError(404, `Route ${req.originalUrl} not found`));
});

// ── Global Error Handler ────────────────────────────────────
app.use(errorHandler);

// ── Start Server ────────────────────────────────────────────
const PORT = config.PORT || 5000;

const server = app.listen(PORT, () => {
  logger.info(`🚀 TransitOps API running on port ${PORT} [${config.NODE_ENV}]`);
  logger.info(`📡 API Base: http://localhost:${PORT}/api/${API_VERSION}`);
  logger.info(`❤️  Health:   http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    const mongoose = require('mongoose');
    mongoose.connection.close(false, () => {
      logger.info('MongoDB connection closed.');
      process.exit(0);
    });
  });
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

module.exports = app;
