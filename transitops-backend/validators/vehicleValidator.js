// ══════════════════════════════════════════════════════════════
// TransitOps – Vehicle Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.createVehicle = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  registrationNumber: Joi.string().min(3).max(20).required(),
  type: Joi.string().valid('truck', 'van', 'bus', 'motorcycle', 'trailer').required(),
  make: Joi.string().max(50),
  model: Joi.string().max(50),
  year: Joi.number().integer().min(1900).max(2100),
  color: Joi.string().max(30),
  fuelType: Joi.string().valid('diesel', 'gasoline', 'electric', 'hybrid', 'cng'),
  fuelCapacity: Joi.number().min(0),
  currentOdometer: Joi.number().min(0),
  insuranceExpiry: Joi.date().iso(),
  registrationExpiry: Joi.date().iso(),
  status: Joi.string().valid('active', 'inactive', 'maintenance', 'retired'),
  branch: Joi.string().hex().length(24),
  assignedDriver: Joi.string().hex().length(24),
  vin: Joi.string().max(50),
  licensePlate: Joi.string().max(20),
  insuranceProvider: Joi.string().max(100),
  insurancePolicyNumber: Joi.string().max(50),
  purchaseDate: Joi.date().iso(),
  purchasePrice: Joi.number().min(0),
  currency: Joi.string().length(3),
  notes: Joi.string().max(500),
});

exports.updateVehicle = exports.createVehicle.fork(Object.keys(exports.createVehicle.describe().keys), (schema) => schema.optional());

exports.assignDriver = Joi.object({
  driverId: Joi.string().hex().length(24).required(),
});

exports.updateStatus = Joi.object({
  status: Joi.string().valid('active', 'inactive', 'maintenance', 'retired').required(),
  reason: Joi.string().max(200),
});
