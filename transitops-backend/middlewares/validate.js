// ══════════════════════════════════════════════════════════════
// TransitOps – Request Validation Middleware
// Uses Joi schemas to validate body / params / query.
// ══════════════════════════════════════════════════════════════

const ApiError = require('../utils/ApiError');

/**
 * Factory that returns middleware to validate req.body against a Joi schema.
 * @param {import('joi').ObjectSchema} schema
 */
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,        // collect all errors
    stripUnknown: true,       // remove unknown fields
    allowUnknown: false,
  });

  if (error) {
    const errors = error.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message.replace(/"/g, ''),
    }));
    return next(ApiError.validationError(errors));
  }

  req.body = value;
  next();
};

module.exports = validate;
