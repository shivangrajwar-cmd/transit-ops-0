// ══════════════════════════════════════════════════════════════
// TransitOps – Trip Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.createTrip = Joi.object({
  source: Joi.string().min(2).max(200).required(),
  destination: Joi.string().min(2).max(200).required(),
  vehicle: Joi.string().hex().length(24).required(),
  driver: Joi.string().hex().length(24).required(),
  route: Joi.string().hex().length(24),
  cargoWeight: Joi.number().min(0).required(),
  distance: Joi.number().min(0),
  startDate: Joi.date().iso(),
  notes: Joi.string().max(500),
});

exports.updateTrip = Joi.object({
  source: Joi.string().min(2).max(200),
  destination: Joi.string().min(2).max(200),
  vehicle: Joi.string().hex().length(24),
  driver: Joi.string().hex().length(24),
  route: Joi.string().hex().length(24),
  cargoWeight: Joi.number().min(0),
  distance: Joi.number().min(0),
  notes: Joi.string().max(500),
}).min(1);

exports.dispatchTrip = Joi.object({
  notes: Joi.string().max(500),
});

exports.completeTrip = Joi.object({
  fuelUsed: Joi.number().min(0),
  finalOdometer: Joi.number().min(0),
  actualDistance: Joi.number().min(0),
  tripCost: Joi.number().min(0),
  notes: Joi.string().max(500),
});

exports.cancelTrip = Joi.object({
  cancellationReason: Joi.string().max(500).required(),
});

exports.listTrips = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().default('-createdAt'),
  search: Joi.string().max(100),
  status: Joi.string().valid('draft', 'dispatched', 'completed', 'cancelled'),
  vehicle: Joi.string().hex().length(24),
  driver: Joi.string().hex().length(24),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
});
