const Donation = require('../models/Donation');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/donations
// @access  Public (with optional filters)
// ─────────────────────────────────────────────────────────────────────────────
const getDonations = async (req, res, next) => {
  try {
    const {
      status = 'available',
      city,
      category,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { isActive: true };
    if (status) filter.status = status;
    if (city)   filter['pickupAddress.city'] = { $regex: city, $options: 'i' };
    if (category) filter.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .populate('donor', 'name businessName avatar phone address')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Donation.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: donations,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/donations/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getDonationById = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id)
      .populate('donor', 'name businessName avatar phone address')
      .populate('assignedVolunteer', 'name phone');

    if (!donation || !donation.isActive) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    res.json({ success: true, data: donation });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/donations/my
// @access  Private – Donor
// ─────────────────────────────────────────────────────────────────────────────
const getMyDonations = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = { donor: req.user._id, isActive: true };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [donations, total] = await Promise.all([
      Donation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Donation.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: donations,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   POST /api/donations
// @access  Private – Donor (verified)
// ─────────────────────────────────────────────────────────────────────────────
const createDonation = async (req, res, next) => {
  try {
    const {
      foodName, category, description,
      quantity, servings,
      preparationTime, expiryTime,
      dietaryInfo, allergens,
      pickupAddress,
    } = req.body;

    // Upload images to Cloudinary (if any)
    let images = [];
    if (req.files && req.files.length > 0) {
      images = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer, 'replate/donations'))
      );
    }

    const donation = await Donation.create({
      donor: req.user._id,
      foodName,
      category,
      description,
      quantity: typeof quantity === 'string' ? JSON.parse(quantity) : quantity,
      servings,
      preparationTime,
      expiryTime,
      dietaryInfo: typeof dietaryInfo === 'string' ? JSON.parse(dietaryInfo) : (dietaryInfo || {}),
      allergens:   typeof allergens  === 'string' ? JSON.parse(allergens)  : (allergens  || []),
      images,
      pickupAddress: typeof pickupAddress === 'string' ? JSON.parse(pickupAddress) : pickupAddress,
    });

    res.status(201).json({
      success: true,
      message: 'Donation listed successfully',
      data: donation,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/donations/:id
// @access  Private – Donor (own donation, only if status = available)
// ─────────────────────────────────────────────────────────────────────────────
const updateDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation || !donation.isActive) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }
    if (donation.donor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }
    if (donation.status !== 'available') {
      return res.status(400).json({ success: false, message: 'Only available donations can be edited' });
    }

    const allowedUpdates = [
      'foodName', 'category', 'description', 'quantity', 'servings',
      'preparationTime', 'expiryTime', 'dietaryInfo', 'allergens', 'pickupAddress',
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        const val = req.body[field];
        donation[field] = typeof val === 'string' && field !== 'foodName' && field !== 'description' && field !== 'category'
          ? JSON.parse(val)
          : val;
      }
    });

    // Handle new images
    if (req.files && req.files.length > 0) {
      // Delete old images from Cloudinary
      await Promise.all(donation.images.map((img) => deleteFromCloudinary(img.publicId)));
      donation.images = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer, 'replate/donations'))
      );
    }

    await donation.save();
    res.json({ success: true, message: 'Donation updated', data: donation });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   DELETE /api/donations/:id
// @access  Private – Donor (own donation) or Admin
// ─────────────────────────────────────────────────────────────────────────────
const deleteDonation = async (req, res, next) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation || !donation.isActive) {
      return res.status(404).json({ success: false, message: 'Donation not found' });
    }

    const isOwner = donation.donor.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorised' });
    }

    // Soft delete
    donation.isActive = false;
    donation.status = 'cancelled';
    await donation.save();

    res.json({ success: true, message: 'Donation removed' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDonations,
  getDonationById,
  getMyDonations,
  createDonation,
  updateDonation,
  deleteDonation,
};
