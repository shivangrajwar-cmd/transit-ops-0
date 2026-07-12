// ══════════════════════════════════════════════════════════════
// TransitOps – HTTP Request Logger Middleware (Morgan + Winston)
// ══════════════════════════════════════════════════════════════

const morgan = require('morgan');
const logger = require('../utils/logger');

// Custom morgan stream → winston
const stream = {
  write: (message) => logger.http(message.trim()),
};

// Skip logging in test
const skip = () => process.env.NODE_ENV === 'test';

const morganMiddleware = morgan(
  ':method :url :status :res[content-length] - :response-time ms',
  { stream, skip }
);

module.exports = morganMiddleware;
