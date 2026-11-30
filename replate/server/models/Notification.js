const mongoose = require('mongoose');

/**
 * Notification stores in-app notifications for all users.
 * Socket.IO broadcasts them in real time; this model persists them
 * so users can view them after reconnecting.
 */
const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    type: {
      type: String,
      required: true,
      enum: [
        'request_received',    // Donor: new request on their donation
        'request_approved',    // NGO: their request was approved
        'request_rejected',    // NGO: their request was rejected
        'pickup_assigned',     // Volunteer: new pickup task
        'pickup_in_progress',  // Donor/NGO: volunteer on the way
        'pickup_completed',    // Donor/NGO: delivery completed
        'donation_expiring',   // Donor: donation about to expire
        'account_verified',    // User: account verified by admin
        'account_rejected',    // User: account rejected by admin
        'general',
      ],
    },

    title:   { type: String, required: true },
    message: { type: String, required: true },

    // Optional link to the relevant resource
    link: { type: String, default: '' },

    isRead: { type: Boolean, default: false },

    // Reference to any related entity
    relatedDonation: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', default: null },
    relatedRequest:  { type: mongoose.Schema.Types.ObjectId, ref: 'Request',  default: null },
    relatedPickup:   { type: mongoose.Schema.Types.ObjectId, ref: 'Pickup',   default: null },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
