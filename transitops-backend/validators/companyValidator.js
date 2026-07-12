// ══════════════════════════════════════════════════════════════
// TransitOps – Company & Branch Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

// ── Company ─────────────────────────────────────────────────
exports.createCompany = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  registrationNumber: Joi.string().max(50),
  email: Joi.string().email(),
  phone: Joi.string().max(20),
  website: Joi.string().uri(),
  address: Joi.object({
    street: Joi.string().max(200),
    city: Joi.string().max(100),
    state: Joi.string().max(100),
    zipCode: Joi.string().max(20),
    country: Joi.string().max(100),
  }),
  currency: Joi.string().length(3),
  timezone: Joi.string().max(50),
  logo: Joi.string().max(500),
});

exports.updateCompany = exports.createCompany.fork(
  Object.keys(exports.createCompany.describe().keys),
  (schema) => schema.optional()
);

// ── Branch ──────────────────────────────────────────────────
exports.createBranch = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  code: Joi.string().max(20),
  address: Joi.object({
    street: Joi.string().max(200),
    city: Joi.string().max(100),
    state: Joi.string().max(100),
    zipCode: Joi.string().max(20),
    country: Joi.string().max(100),
  }),
  phone: Joi.string().max(20),
  email: Joi.string().email(),
  manager: Joi.string().hex().length(24),
  isActive: Joi.boolean(),
});

exports.updateBranch = exports.createBranch.fork(
  Object.keys(exports.createBranch.describe().keys),
  (schema) => schema.optional()
);
