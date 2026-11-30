const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect – verifies the JWT and attaches req.user.
 * Expects:  Authorization: Bearer <token>
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorised – no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Fetch fresh user from DB (catches deactivated accounts between requests)
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account has been deactivated' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * authorise – restricts access to specific roles.
 * Usage: authorise('admin', 'donor')
 */
const authorise = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not allowed to access this resource`,
      });
    }
    next();
  };
};

/**
 * requireVerified – blocks unverified accounts from certain actions.
 * Admins bypass this check.
 */
const requireVerified = (req, res, next) => {
  if (req.user.role === 'admin') return next();
  if (!req.user.isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Your account is pending verification. Please wait for admin approval.',
    });
  }
  next();
};

module.exports = { protect, authorise, requireVerified };
