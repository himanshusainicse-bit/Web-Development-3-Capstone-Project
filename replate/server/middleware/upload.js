const multer = require('multer');
const path   = require('path');

/**
 * Multer middleware for image uploads.
 * Files are stored in memory (not disk) so we can pipe them directly
 * to Cloudinary without writing to the filesystem.
 */

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files:    4,                // max 4 images per donation
  },
});

module.exports = upload;
