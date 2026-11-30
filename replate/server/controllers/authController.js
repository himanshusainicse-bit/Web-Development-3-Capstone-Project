const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendEmail, emailTemplates } = require('../utils/sendEmail');

// ── Helper: format user object for response ───────────────────────────────────
const formatUser = (user) => ({
  _id:              user._id,
  name:             user.name,
  email:            user.email,
  role:             user.role,
  phone:            user.phone,
  avatar:           user.avatar,
  address:          user.address,
  businessName:     user.businessName,
  businessType:     user.businessType,
  organizationName: user.organizationName,
  registrationNumber: user.registrationNumber,
  ngoDescription:   user.ngoDescription,
  vehicleType:      user.vehicleType,
  availability:     user.availability,
  isVerified:       user.isVerified,
  isActive:         user.isActive,
  emailNotifications: user.emailNotifications,
  createdAt:        user.createdAt,
});

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const {
      name, email, password, role,
      phone, businessName, businessType,
      organizationName, registrationNumber, ngoDescription,
      vehicleType, availability,
      address,
    } = req.body;

    // Check if email already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Admins cannot register themselves; they must be seeded or promoted manually
    if (role === 'admin') {
      return res.status(403).json({ success: false, message: 'Admin registration is not allowed' });
    }

    const user = await User.create({
      name, email, password, role,
      phone, businessName, businessType,
      organizationName, registrationNumber, ngoDescription,
      vehicleType, availability,
      address,
    });

    // Send welcome email (non-blocking – don't fail registration on email error)
    try {
      const tpl = emailTemplates.welcome(user.name);
      await sendEmail({ to: user.email, ...tpl });
    } catch (emailErr) {
      console.warn('Welcome email failed:', emailErr.message);
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Await admin verification.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // select:false on password field requires explicit .select('+password')
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account has been deactivated' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/auth/me
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    res.json({ success: true, user: formatUser(req.user) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/auth/update-profile
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name', 'phone', 'address',
      'businessName', 'businessType',
      'organizationName', 'registrationNumber', 'ngoDescription',
      'vehicleType', 'availability',
      'emailNotifications',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Handle avatar upload
    if (req.file) {
      const { uploadToCloudinary } = require('../utils/cloudinaryUpload');
      const { deleteFromCloudinary } = require('../utils/cloudinaryUpload');
      // Delete old avatar
      if (req.user.avatar) {
        const oldPublicId = req.user.avatar.split('/').slice(-2).join('/').split('.')[0];
        await deleteFromCloudinary(oldPublicId);
      }
      const { url } = await uploadToCloudinary(req.file.buffer, 'replate/avatars');
      updates.avatar = url;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Profile updated', user: formatUser(user) });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/auth/change-password
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
