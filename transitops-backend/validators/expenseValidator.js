// ══════════════════════════════════════════════════════════════
// TransitOps – Expense Validators
// ══════════════════════════════════════════════════════════════

const Joi = require('joi');

exports.createExpense = Joi.object({
  vehicle: Joi.string().hex().length(24).required(),
  expenseType: Joi.string()
    .valid('fuel', 'maintenance', 'insurance', 'tolls', 'parking', 'tires', 'cleaning', 'registration', 'other')
    .required(),
  amount: Joi.number().min(0).required(),
  expenseDate: Joi.date().iso().default(() => new Date()),
  description: Joi.string().max(500),
  trip: Joi.string().hex().length(24),
  driver: Joi.string().hex().length(24),
  currency: Joi.string().length(3),
  isReimbursable: Joi.boolean(),
  notes: Joi.string().max(500),
});

exports.updateExpense = exports.createExpense.fork(
  Object.keys(exports.createExpense.describe().keys),
  (schema) => schema.optional()
);

exports.listExpenses = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().default('-expenseDate'),
  vehicle: Joi.string().hex().length(24),
  expenseType: Joi.string().valid('fuel', 'maintenance', 'insurance', 'tolls', 'parking', 'tires', 'cleaning', 'registration', 'other'),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso(),
  search: Joi.string().max(100),
});
