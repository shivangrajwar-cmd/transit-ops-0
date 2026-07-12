// ══════════════════════════════════════════════════════════════
// TransitOps – Auth Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.register = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).max(128).required(),
  role: Joi.string().valid('fleet_manager', 'driver', 'safety_officer', 'financial_analyst', 'admin'),
  company: Joi.string().hex().length(24).optional(),
});

exports.login = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

exports.refreshToken = Joi.object({
  refreshToken: Joi.string().required(),
});

exports.forgotPassword = Joi.object({
  email: Joi.string().email().required(),
});

exports.resetPassword = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8).max(128).required(),
});

exports.updateProfile = Joi.object({
  name: Joi.string().min(2).max(100),
  email: Joi.string().email(),
  role: Joi.string().valid('fleet_manager', 'driver', 'safety_officer', 'financial_analyst', 'admin'),
}).min(1);

exports.changePassword = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
});
