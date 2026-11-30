const express  = require('express');
const router   = express.Router();
const { protect, authorise, requireVerified } = require('../middleware/auth');

const {
  getRequests,
  createRequest,
  approveRequest,
  rejectRequest,
  cancelRequest,
} = require('../controllers/requestController');

router.get('/', protect, authorise('donor', 'ngo', 'admin'), getRequests);

router.post('/', protect, authorise('ngo'), requireVerified, createRequest);

router.patch('/:id/approve', protect, authorise('donor'), approveRequest);
router.patch('/:id/reject',  protect, authorise('donor'), rejectRequest);
router.patch('/:id/cancel',  protect, authorise('ngo'),   cancelRequest);

module.exports = router;
