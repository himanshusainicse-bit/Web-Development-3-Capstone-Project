const express  = require('express');
const router   = express.Router();
const { protect } = require('../middleware/auth');
const upload   = require('../middleware/upload');
const validate = require('../middleware/validate');
const { z }    = require('zod');

const {
  register, login, getMe, updateProfile, changePassword,
} = require('../controllers/authController');

// ── Zod schemas ───────────────────────────────────────────────────────────────
const registerSchema = z.object({
  name:               z.string().min(2).max(100),
  email:              z.string().email(),
  password:           z.string().min(6),
  role:               z.enum(['donor', 'ngo', 'volunteer']),
  phone:              z.string().optional(),
  businessName:       z.string().optional(),
  businessType:       z.string().optional(),
  organizationName:   z.string().optional(),
  registrationNumber: z.string().optional(),
  ngoDescription:     z.string().optional(),
  vehicleType:        z.string().optional(),
  availability:       z.string().optional(),
  address:            z.any().optional(),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/register', validate(registerSchema), register);
router.post('/login',    validate(loginSchema),    login);
router.get('/me',        protect,                  getMe);
router.patch('/update-profile', protect, upload.single('avatar'), updateProfile);
router.patch('/change-password', protect, changePassword);

module.exports = router;
