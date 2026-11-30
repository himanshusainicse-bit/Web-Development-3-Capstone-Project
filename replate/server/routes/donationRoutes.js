const express  = require('express');
const router   = express.Router();
const { protect, authorise, requireVerified } = require('../middleware/auth');
const upload   = require('../middleware/upload');

const {
  getDonations,
  getDonationById,
  getMyDonations,
  createDonation,
  updateDonation,
  deleteDonation,
} = require('../controllers/donationController');

// Public routes
router.get('/',    getDonations);
router.get('/:id', getDonationById);

// Donor-only routes
router.get('/donor/my', protect, authorise('donor'), getMyDonations);

router.post(
  '/',
  protect,
  authorise('donor'),
  requireVerified,
  upload.array('images', 4),
  createDonation
);

router.patch(
  '/:id',
  protect,
  authorise('donor'),
  requireVerified,
  upload.array('images', 4),
  updateDonation
);

router.delete('/:id', protect, authorise('donor', 'admin'), deleteDonation);

module.exports = router;
