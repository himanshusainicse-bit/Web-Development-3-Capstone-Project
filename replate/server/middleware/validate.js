const { z } = require('zod');

/**
 * validate(schema) – Zod validation middleware factory.
 * Validates req.body against a Zod schema and returns 400 on failure.
 *
 * Usage:
 *   router.post('/register', validate(registerSchema), authController.register);
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.errors.map((e) => ({
      field:   e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  // Replace req.body with the parsed (and coerced) data
  req.body = result.data;
  next();
};

module.exports = validate;
