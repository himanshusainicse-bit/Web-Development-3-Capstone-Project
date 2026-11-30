const mongoose = require('mongoose');

/**
 * Request represents an NGO's request for a specific donation.
 * Status flow: pending → approved | rejected → (if approved) pickup flow begins
 */
const requestSchema = new mongoose.Schema(
  {
    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: true,
    },

    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // The NGO states how much they need
    requestedQuantity: {
      value: {
        type: Number,
        required: [true, 'Requested quantity is required'],
        min: [1, 'Requested quantity must be at least 1'],
      },
      unit: {
        type: String,
        required: true,
      },
    },

    message: {
      type: String,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },

    // Donor's response note
    donorNote: {
      type: String,
      maxlength: [300, 'Donor note cannot exceed 300 characters'],
      default: '',
    },

    // Delivery address provided by NGO
    deliveryAddress: {
      street:   { type: String, default: '' },
      city:     { type: String, default: '' },
      state:    { type: String, default: '' },
      pincode:  { type: String, default: '' },
      landmark: { type: String, default: '' },
    },

    respondedAt: Date, // when donor approved/rejected
  },
  {
    timestamps: true,
  }
);

requestSchema.index({ donation: 1, ngo: 1 });
requestSchema.index({ donor: 1, status: 1 });
requestSchema.index({ ngo: 1, status: 1 });

module.exports = mongoose.model('Request', requestSchema);
