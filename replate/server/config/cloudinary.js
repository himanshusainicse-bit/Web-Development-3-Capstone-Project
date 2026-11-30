const cloudinary = require('cloudinary').v2;

/**
 * Configures Cloudinary with credentials from environment variables.
 * Call this once during app startup (in app.js).
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

module.exports = cloudinary;
