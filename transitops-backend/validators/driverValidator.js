// ══════════════════════════════════════════════════════════════
// TransitOps – Driver Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.createDriver = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(10).max(20).required(),
  licenseNumber: Joi.string().min(5).max(30).required(),
  licenseExpiry: Joi.date().iso().required(),
  licenseType: Joi.string().max(20),
  dateOfBirth: Joi.date().iso(),
  address: Joi.string().max(300),
  emergencyContact: Joi.object({
    name: Joi.string().max(100),
    phone: Joi.string().max(20),
    relationship: Joi.string().max(50),
  }),
  experience: Joi.number().integer().min(0),
  branch: Joi.string().hex().length(24),
  status: Joi.string().valid('active', 'inactive', 'on_leave', 'suspended'),
  salary: Joi.number().min(0),
  currency: Joi.string().length(3),
  notes: Joi.string().max(500),
});

exports.updateDriver = exports.createDriver.fork(Object.keys(exports.createDriver.describe().keys), (schema) => schema.optional());

exports.updateStatus = Joi.object({
  status: Joi.string().valid('active', 'inactive', 'on_leave', 'suspended').required(),
  reason: Joi.string().max(200),
});

exports.updateSafetyScore = Joi.object({
  safetyScore: Joi.number().min(0).max(100).required(),
  notes: Joi.string().max(200),
});
