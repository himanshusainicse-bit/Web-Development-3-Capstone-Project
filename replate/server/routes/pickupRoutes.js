const express  = require('express');
const router   = express.Router();
const { protect, authorise, requireVerified } = require('../middleware/auth');
const upload   = require('../middleware/upload');

const {
  getPickups,
  getPickupById,
  acceptPickup,
  startPickup,
  completePickup,
} = require('../controllers/pickupController');

router.get('/',    protect, authorise('volunteer', 'donor', 'ngo', 'admin'), getPickups);
router.get('/:id', protect, authorise('volunteer', 'donor', 'ngo', 'admin'), getPickupById);

router.patch('/:id/accept',   protect, authorise('volunteer'), requireVerified, acceptPickup);
router.patch('/:id/start',    protect, authorise('volunteer'), startPickup);
router.patch('/:id/complete', protect, authorise('volunteer'), upload.single('proof'), completePickup);

module.exports = router;
