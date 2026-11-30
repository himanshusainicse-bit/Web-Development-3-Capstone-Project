const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for the given user id.
 * The token is valid for the duration specified in JWT_EXPIRES_IN (.env).
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
