// ══════════════════════════════════════════════════════════════
// TransitOps – Winston Logger
// Structured logging to console + file with levels.
// ══════════════════════════════════════════════════════════════

const { createLogger, format, transports } = require('winston');
const path = require('path');
const config = require('../config/config');

const logDir = path.join(__dirname, '..', 'logs');

const logger = createLogger({
  level: config.log.level,
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json()
  ),
  defaultMeta: { service: 'transitops-api' },
  transports: [
    // Console output (coloured in dev)
    new transports.Console({
      format: config.env === 'development'
        ? format.combine(format.colorize(), format.simple())
        : format.combine(format.timestamp(), format.json()),
    }),
    // All logs
    new transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
    // Error-only log
    new transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

module.exports = logger;
