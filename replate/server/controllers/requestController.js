const Request  = require('../models/Request');
const Donation = require('../models/Donation');
const Pickup   = require('../models/Pickup');
const { createNotification } = require('../utils/notificationHelper');
const { sendEmail, emailTemplates } = require('../utils/sendEmail');

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/requests
// @access  Private – Donor sees requests on their donations; NGO sees own requests
// ─────────────────────────────────────────────────────────────────────────────
const getRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let filter = {};

    if (req.user.role === 'donor') {
      filter.donor = req.user._id;
    } else if (req.user.role === 'ngo') {
      filter.ngo = req.user._id;
    } else if (req.user.role === 'admin') {
      // admin sees everything
    }

    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [requests, total] = await Promise.all([
      Request.find(filter)
        .populate('donation', 'foodName category images status expiryTime')
        .populate('ngo',  'name organizationName email phone avatar')
        .populate('donor','name businessName email phone avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Request.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: requests,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/requests
// @access  Private – NGO (verified)
// ─────────────────────────────────────────────────────────────────────────────
const createRequest = async (req, res, next) => {
  try {
    const { donationId, requestedQuantity, message, deliveryAddress } = req.body;

    const donation = await Donation.findById(donationId).populate('donor', 'name email emailNotifications');
    if (!donation || !donation.isActive) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }
    if (donation.status !== 'available') {
      return res.status(400).json({ success: false, message: 'This donation is no longer available' });
    }

    // Prevent duplicate request from the same NGO
    const existing = await Request.findOne({ donation: donationId, ngo: req.user._id, status: 'pending' });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a pending request for this donation' });
    }

    const request = await Request.create({
      donation:          donationId,
      ngo:               req.user._id,
      donor:             donation.donor._id,
      requestedQuantity,
      message,
      deliveryAddress,
    });

    // Update donation status to 'requested'
    donation.status = 'requested';
    await donation.save();

    // Notify donor
    const io = req.app.get('io');
    await createNotification(io, {
      recipient:       donation.donor._id,
      type:            'request_received',
      title:           'New Food Request',
      message:         `${req.user.organizationName || req.user.name} has requested "${donation.foodName}"`,
      link:            '/donor/requests',
      relatedDonation: donation._id,
      relatedRequest:  request._id,
    });

    // Email donor
    if (donation.donor.emailNotifications) {
      try {
        const tpl = emailTemplates.requestReceived(
          donation.donor.name,
          donation.foodName,
          req.user.organizationName || req.user.name
        );
        await sendEmail({ to: donation.donor.email, ...tpl });
      } catch (e) { console.warn('Email error:', e.message); }
    }

    res.status(201).json({ success: true, message: 'Request submitted', data: request });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/requests/:id/approve
// @access  Private – Donor (own donation's request)
// ─────────────────────────────────────────────────────────────────────────────
const approveRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation')
      .populate('ngo', 'name organizationName email emailNotifications');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Request already processed' });
    }

    request.status       = 'approved';
    request.donorNote    = req.body.donorNote || '';
    request.respondedAt  = new Date();
    await request.save();

    // Update donation status and link the approved request
    await Donation.findByIdAndUpdate(request.donation._id, {
      status: 'approved',
      approvedRequest: request._id,
    });

    // Reject all other pending requests for the same donation
    await Request.updateMany(
      { donation: request.donation._id, _id: { $ne: request._id }, status: 'pending' },
      { status: 'rejected', donorNote: 'Another request was approved for this donation.' }
    );

    // Create Pickup task
    const pickup = await Pickup.create({
      request:         request._id,
      donation:        request.donation._id,
      donor:           req.user._id,
      ngo:             request.ngo._id,
      pickupAddress:   request.donation.pickupAddress,
      deliveryAddress: request.deliveryAddress,
      scheduledPickupTime: request.donation.expiryTime,
    });

    // Notify NGO
    const io = req.app.get('io');
    await createNotification(io, {
      recipient:       request.ngo._id,
      type:            'request_approved',
      title:           'Request Approved!',
      message:         `Your request for "${request.donation.foodName}" was approved.`,
      link:            '/ngo/requests',
      relatedDonation: request.donation._id,
      relatedRequest:  request._id,
    });

    // Email NGO
    if (request.ngo.emailNotifications) {
      try {
        const tpl = emailTemplates.requestApproved(
          request.ngo.organizationName || request.ngo.name,
          request.donation.foodName
        );
        await sendEmail({ to: request.ngo.email, ...tpl });
      } catch (e) { console.warn('Email error:', e.message); }
    }

    res.json({ success: true, message: 'Request approved. Pickup task created.', data: { request, pickup } });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/requests/:id/reject
// @access  Private – Donor
// ─────────────────────────────────────────────────────────────────────────────
const rejectRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('donation', 'foodName status')
      .populate('ngo', 'name organizationName email emailNotifications');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Request already processed' });
    }

    request.status      = 'rejected';
    request.donorNote   = req.body.donorNote || '';
    request.respondedAt = new Date();
    await request.save();

    // If no other pending requests, set donation back to available
    const otherPending = await Request.countDocuments({
      donation: request.donation._id,
      status: 'pending',
    });
    if (otherPending === 0) {
      await Donation.findByIdAndUpdate(request.donation._id, { status: 'available' });
    }

    // Notify NGO
    const io = req.app.get('io');
    await createNotification(io, {
      recipient:       request.ngo._id,
      type:            'request_rejected',
      title:           'Request Update',
      message:         `Your request for "${request.donation.foodName}" was not approved.`,
      link:            '/ngo/requests',
      relatedDonation: request.donation._id,
      relatedRequest:  request._id,
    });

    // Email NGO
    if (request.ngo.emailNotifications) {
      try {
        const tpl = emailTemplates.requestRejected(
          request.ngo.organizationName || request.ngo.name,
          request.donation.foodName,
          request.donorNote
        );
        await sendEmail({ to: request.ngo.email, ...tpl });
      } catch (e) { console.warn('Email error:', e.message); }
    }

    res.json({ success: true, message: 'Request rejected', data: request });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/requests/:id/cancel
// @access  Private – NGO (own pending request)
// ─────────────────────────────────────────────────────────────────────────────
const cancelRequest = async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id).populate('donation', 'status');
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.ngo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }
    if (request.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Only pending requests can be cancelled' });
    }

    request.status = 'cancelled';
    await request.save();

    // Check if donation should revert to available
    const otherPending = await Request.countDocuments({
      donation: request.donation._id,
      status: 'pending',
    });
    if (otherPending === 0) {
      await Donation.findByIdAndUpdate(request.donation._id, { status: 'available' });
    }

    res.json({ success: true, message: 'Request cancelled', data: request });
  } catch (err) {
    next(err);
  }
};

module.exports = { getRequests, createRequest, approveRequest, rejectRequest, cancelRequest };
