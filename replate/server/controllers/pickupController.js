const Pickup   = require('../models/Pickup');
const Donation = require('../models/Donation');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');
const { createNotification } = require('../utils/notificationHelper');

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/pickups
// @access  Private – Volunteer sees available/assigned; Admin sees all
// ─────────────────────────────────────────────────────────────────────────────
const getPickups = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let filter = {};

    if (req.user.role === 'volunteer') {
      // Volunteer sees unassigned pickups OR their own
      if (status === 'unassigned') {
        filter = { status: 'unassigned' };
      } else if (status) {
        filter = { volunteer: req.user._id, status };
      } else {
        filter = {
          $or: [{ status: 'unassigned' }, { volunteer: req.user._id }],
        };
      }
    } else if (req.user.role === 'donor') {
      filter.donor = req.user._id;
      if (status) filter.status = status;
    } else if (req.user.role === 'ngo') {
      filter.ngo = req.user._id;
      if (status) filter.status = status;
    } else {
      // admin
      if (status) filter.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [pickups, total] = await Promise.all([
      Pickup.find(filter)
        .populate('donation', 'foodName category images quantity expiryTime')
        .populate('donor',   'name businessName phone address')
        .populate('ngo',     'name organizationName phone address')
        .populate('volunteer', 'name phone vehicleType')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Pickup.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: pickups,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/pickups/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getPickupById = async (req, res, next) => {
  try {
    const pickup = await Pickup.findById(req.params.id)
      .populate('donation', 'foodName category images quantity expiryTime dietaryInfo')
      .populate('donor',    'name businessName phone address')
      .populate('ngo',      'name organizationName phone address')
      .populate('volunteer','name phone vehicleType');

    if (!pickup) return res.status(404).json({ success: false, message: 'Pickup not found' });

    res.json({ success: true, data: pickup });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/pickups/:id/accept
// @access  Private – Volunteer
// ─────────────────────────────────────────────────────────────────────────────
const acceptPickup = async (req, res, next) => {
  try {
    const pickup = await Pickup.findById(req.params.id)
      .populate('donation', 'foodName');

    if (!pickup) return res.status(404).json({ success: false, message: 'Pickup not found' });
    if (pickup.status !== 'unassigned') {
      return res.status(400).json({ success: false, message: 'Pickup already assigned' });
    }

    pickup.volunteer  = req.user._id;
    pickup.status     = 'assigned';
    pickup.acceptedAt = new Date();
    await pickup.save();

    // Update donation status
    await Donation.findByIdAndUpdate(pickup.donation._id, {
      status: 'approved',
      assignedVolunteer: req.user._id,
    });

    // Notify donor and NGO
    const io = req.app.get('io');
    const message = `${req.user.name} has accepted the pickup for "${pickup.donation.foodName}"`;

    await createNotification(io, {
      recipient: pickup.donor,
      type: 'pickup_assigned',
      title: 'Volunteer Assigned',
      message,
      link: '/donor/donations',
      relatedPickup: pickup._id,
    });
    await createNotification(io, {
      recipient: pickup.ngo,
      type: 'pickup_assigned',
      title: 'Volunteer Assigned',
      message,
      link: '/ngo/requests',
      relatedPickup: pickup._id,
    });

    res.json({ success: true, message: 'Pickup accepted', data: pickup });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/pickups/:id/start
// @access  Private – Volunteer (assigned)
// ─────────────────────────────────────────────────────────────────────────────
const startPickup = async (req, res, next) => {
  try {
    const pickup = await Pickup.findById(req.params.id).populate('donation', 'foodName');
    if (!pickup) return res.status(404).json({ success: false, message: 'Pickup not found' });
    if (pickup.volunteer?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }
    if (pickup.status !== 'assigned') {
      return res.status(400).json({ success: false, message: 'Invalid status transition' });
    }

    pickup.status     = 'in_progress';
    pickup.pickedUpAt = new Date();
    pickup.notes      = req.body.notes || pickup.notes;
    await pickup.save();

    await Donation.findByIdAndUpdate(pickup.donation._id, { status: 'picked_up' });

    // Notify NGO
    const io = req.app.get('io');
    await createNotification(io, {
      recipient: pickup.ngo,
      type:  'pickup_in_progress',
      title: 'Volunteer On the Way!',
      message: `${req.user.name} has picked up "${pickup.donation.foodName}" and is heading to you.`,
      link: '/ngo/requests',
      relatedPickup: pickup._id,
    });

    res.json({ success: true, message: 'Pickup in progress', data: pickup });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/pickups/:id/complete
// @access  Private – Volunteer
// ─────────────────────────────────────────────────────────────────────────────
const completePickup = async (req, res, next) => {
  try {
    const pickup = await Pickup.findById(req.params.id).populate('donation', 'foodName');
    if (!pickup) return res.status(404).json({ success: false, message: 'Pickup not found' });
    if (pickup.volunteer?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }
    if (pickup.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Invalid status transition' });
    }

    // Optional proof image upload
    if (req.file) {
      const { url, publicId } = await uploadToCloudinary(req.file.buffer, 'replate/proofs');
      pickup.proofImage = { url, publicId };
    }

    pickup.status      = 'completed';
    pickup.deliveredAt = new Date();
    pickup.notes       = req.body.notes || pickup.notes;
    await pickup.save();

    await Donation.findByIdAndUpdate(pickup.donation._id, { status: 'delivered' });

    // Notify donor and NGO
    const io = req.app.get('io');
    const msg = `"${pickup.donation.foodName}" has been delivered successfully!`;
    await Promise.all([
      createNotification(io, {
        recipient: pickup.donor,
        type: 'pickup_completed',
        title: 'Delivery Complete!',
        message: msg,
        link: '/donor/donations',
        relatedPickup: pickup._id,
      }),
      createNotification(io, {
        recipient: pickup.ngo,
        type: 'pickup_completed',
        title: 'Delivery Complete!',
        message: msg,
        link: '/ngo/requests',
        relatedPickup: pickup._id,
      }),
    ]);

    res.json({ success: true, message: 'Pickup completed successfully', data: pickup });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPickups, getPickupById, acceptPickup, startPickup, completePickup };
