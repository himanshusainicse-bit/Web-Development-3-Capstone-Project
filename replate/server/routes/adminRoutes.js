const express  = require('express');
const router   = express.Router();
const { protect, authorise } = require('../middleware/auth');

const {
  getUsers,
  getUserById,
  verifyUser,
  toggleUserActive,
  getAnalytics,
  getAllDonations,
} = require('../controllers/adminController');

// All admin routes require authentication + admin role
router.use(protect, authorise('admin'));

router.get('/users',                 getUsers);
router.get('/users/:id',             getUserById);
router.patch('/users/:id/verify',    verifyUser);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.get('/analytics',             getAnalytics);
router.get('/donations',             getAllDonations);

module.exports = router;
