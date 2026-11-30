const mongoose = require('mongoose');

/**
 * Pickup represents a volunteer's delivery task.
 * Created automatically when a donor approves a request.
 * Status flow: unassigned → assigned → in_progress → completed | failed
 */
const pickupSchema = new mongoose.Schema(
  {
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: true,
    },

    donation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Donation',
      required: true,
    },

    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    status: {
      type: String,
      enum: ['unassigned', 'assigned', 'in_progress', 'completed', 'failed'],
      default: 'unassigned',
    },

    pickupAddress: {
      street:  String,
      city:    String,
      state:   String,
      pincode: String,
    },

    deliveryAddress: {
      street:  String,
      city:    String,
      state:   String,
      pincode: String,
    },

    scheduledPickupTime: Date,

    // Timestamps for each status change
    acceptedAt:   Date, // volunteer accepted
    pickedUpAt:   Date, // volunteer picked up from donor
    deliveredAt:  Date, // volunteer delivered to NGO

    notes: {
      type: String,
      maxlength: [500, ''],
      default: '',
    },

    // Photo proof of delivery (Cloudinary)
    proofImage: {
      url:      { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

pickupSchema.index({ volunteer: 1, status: 1 });
pickupSchema.index({ status: 1 });
pickupSchema.index({ donation: 1 });

module.exports = mongoose.model('Pickup', pickupSchema);
