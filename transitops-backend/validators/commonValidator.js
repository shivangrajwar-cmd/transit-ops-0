// ══════════════════════════════════════════════════════════════
// TransitOps – Common Validators (pagination, ID params, etc.)
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.pagination = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().default('-createdAt'),
  search: Joi.string().max(100),
});

exports.idParam = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

exports.dateRange = Joi.object({
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
});

exports.exportQuery = Joi.object({
  format: Joi.string().valid('csv', 'json').default('csv'),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
});
