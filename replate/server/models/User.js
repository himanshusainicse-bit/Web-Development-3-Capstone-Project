const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User schema covers all four roles: donor, ngo, volunteer, admin.
 * Role-specific fields (organizationName, registrationNumber, etc.) are
 * stored on the same document and are populated only for the relevant role.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never return password in queries by default
    },

    role: {
      type: String,
      enum: ['donor', 'ngo', 'volunteer', 'admin'],
      default: 'donor',
    },

    phone: {
      type: String,
      trim: true,
    },

    avatar: {
      type: String, // Cloudinary URL
      default: '',
    },

    address: {
      street:  { type: String, default: '' },
      city:    { type: String, default: '' },
      state:   { type: String, default: '' },
      pincode: { type: String, default: '' },
    },

    // Donor-specific
    businessName: { type: String, default: '' },
    businessType: {
      type: String,
      enum: ['restaurant', 'hotel', 'cafe', 'hostel', 'event_organizer', 'other', ''],
      default: '',
    },

    // NGO-specific
    organizationName:   { type: String, default: '' },
    registrationNumber: { type: String, default: '' },
    ngoDescription:     { type: String, default: '' },

    // Volunteer-specific
    vehicleType: {
      type: String,
      enum: ['bike', 'car', 'van', 'walk', 'other', ''],
      default: '',
    },
    availability: { type: String, default: '' },

    // Account status
    isVerified: {
      type: Boolean,
      default: false, // Admin must verify NGO/donor accounts
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Password reset
    resetPasswordToken:   String,
    resetPasswordExpires: Date,

    // Notification preferences
    emailNotifications: { type: Boolean, default: true },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

// ─── Hash password before saving ─────────────────────────────────────────────
userSchema.pre('save', async function (next) {
  // Only hash if the password field was modified (or is new)
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ─── Instance method: compare passwords ──────────────────────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
