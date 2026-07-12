// ══════════════════════════════════════════════════════════════
// TransitOps – Maintenance Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.createMaintenance = Joi.object({
  vehicle: Joi.string().hex().length(24).required(),
  maintenanceType: Joi.string().valid('preventive', 'corrective', 'emergency').required(),
  description: Joi.string().min(5).max(500).required(),
  startDate: Joi.date().iso().required(),
  cost: Joi.number().min(0),
  technician: Joi.string().max(100),
  serviceProvider: Joi.string().max(100),
  partsReplaced: Joi.array().items(
    Joi.object({
      name: Joi.string().max(100),
      partNumber: Joi.string().max(50),
      quantity: Joi.number().integer().min(1),
      cost: Joi.number().min(0),
    })
  ),
  currency: Joi.string().length(3),
  notes: Joi.string().max(500),
  scheduledDate: Joi.date().iso(),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical'),
});

exports.updateMaintenance = exports.createMaintenance.fork(
  Object.keys(exports.createMaintenance.describe().keys),
  (schema) => schema.optional()
);

exports.completeMaintenance = Joi.object({
  endDate: Joi.date().iso().required(),
  cost: Joi.number().min(0).required(),
  notes: Joi.string().max(500),
});

exports.listMaintenance = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().default('-createdAt'),
  status: Joi.string().valid('pending', 'in_progress', 'completed', 'cancelled'),
  vehicle: Joi.string().hex().length(24),
  maintenanceType: Joi.string().valid('preventive', 'corrective', 'emergency'),
  priority: Joi.string().valid('low', 'medium', 'high', 'critical'),
});
