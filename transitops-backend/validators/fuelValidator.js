// ══════════════════════════════════════════════════════════════
// TransitOps – Fuel Log Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.createFuelLog = Joi.object({
  vehicle: Joi.string().hex().length(24).required(),
  trip: Joi.string().hex().length(24),
  driver: Joi.string().hex().length(24),
  fuelDate: Joi.date().iso().default(() => new Date()),
  fuelQuantity: Joi.number().min(0.01).required(),
  fuelCost: Joi.number().min(0).required(),
  fuelStation: Joi.string().max(100),
  odometerReading: Joi.number().min(0),
  fuelType: Joi.string().valid('diesel', 'gasoline', 'electric', 'hybrid', 'cng'),
  currency: Joi.string().length(3),
  notes: Joi.string().max(500),
});

exports.updateFuelLog = exports.createFuelLog.fork(
  Object.keys(exports.createFuelLog.describe().keys),
  (schema) => schema.optional()
);

exports.listFuelLogs = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().default('-fuelDate'),
  vehicle: Joi.string().hex().length(24),
  driver: Joi.string().hex().length(24),
  fuelType: Joi.string().valid('diesel', 'gasoline', 'electric', 'hybrid', 'cng'),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
});
