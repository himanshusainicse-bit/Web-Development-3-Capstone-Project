const mongoose = require('mongoose');

/**
 * Donation represents a food listing created by a donor.
 * It moves through these statuses:
 *   available → requested → approved → picked_up → delivered → expired
 */
const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // ── Food details ──────────────────────────────────────────────────────────
    foodName: {
      type: String,
      required: [true, 'Food name is required'],
      trim: true,
      maxlength: [200, 'Food name cannot exceed 200 characters'],
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'cooked_meal',
        'raw_groceries',
        'bakery',
        'beverages',
        'dairy',
        'fruits_vegetables',
        'packaged_food',
        'other',
      ],
    },

    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },

    quantity: {
      value: {
        type: Number,
        required: [true, 'Quantity value is required'],
        min: [1, 'Quantity must be at least 1'],
      },
      unit: {
        type: String,
        required: true,
        enum: ['kg', 'liters', 'portions', 'packets', 'boxes', 'pieces'],
      },
    },

    servings: {
      type: Number,
      min: 1,
      default: 1, // estimated number of meals/people it can feed
    },

    preparationTime: {
      type: Date,
      required: [true, 'Preparation / ready time is required'],
    },

    expiryTime: {
      type: Date,
      required: [true, 'Expiry time is required'],
    },

    dietaryInfo: {
      isVegetarian: { type: Boolean, default: false },
      isVegan:      { type: Boolean, default: false },
      isHalal:      { type: Boolean, default: false },
      containsNuts: { type: Boolean, default: false },
      containsDairy:{ type: Boolean, default: false },
    },

    allergens: [{ type: String }],

    // ── Images ────────────────────────────────────────────────────────────────
    images: [
      {
        url:      { type: String, required: true },
        publicId: { type: String, required: true }, // Cloudinary public_id for deletion
      },
    ],

    // ── Location ──────────────────────────────────────────────────────────────
    pickupAddress: {
      street:    { type: String, required: true },
      city:      { type: String, required: true },
      state:     { type: String, required: true },
      pincode:   { type: String, required: true },
      landmark:  { type: String, default: '' },
      latitude:  { type: Number },
      longitude: { type: Number },
    },

    // ── Status lifecycle ──────────────────────────────────────────────────────
    status: {
      type: String,
      enum: ['available', 'requested', 'approved', 'picked_up', 'delivered', 'expired', 'cancelled'],
      default: 'available',
    },

    // ── NGO request tracking ──────────────────────────────────────────────────
    approvedRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      default: null,
    },

    // ── Volunteer tracking ────────────────────────────────────────────────────
    assignedVolunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for geospatial / city-based searches
donationSchema.index({ 'pickupAddress.city': 1, status: 1 });
donationSchema.index({ donor: 1, status: 1 });
donationSchema.index({ expiryTime: 1 });

module.exports = mongoose.model('Donation', donationSchema);
