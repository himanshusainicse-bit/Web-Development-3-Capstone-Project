const User     = require('../models/User');
const Donation = require('../models/Donation');
const Request  = require('../models/Request');
const Pickup   = require('../models/Pickup');
const { createNotification } = require('../utils/notificationHelper');
const { sendEmail, emailTemplates } = require('../utils/sendEmail');

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/users
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
const getUsers = async (req, res, next) => {
  try {
    const { role, isVerified, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (role)       filter.role = role;
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    if (search) {
      filter.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/users/:id
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/admin/users/:id/verify
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
const verifyUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isVerified = true;
    await user.save();

    // Notify user
    const io = req.app.get('io');
    await createNotification(io, {
      recipient: user._id,
      type:    'account_verified',
      title:   'Account Verified!',
      message: 'Your account has been verified. You can now use all RePlate features.',
      link:    '/dashboard',
    });

    // Email
    try {
      const tpl = emailTemplates.accountVerified(user.name);
      await sendEmail({ to: user.email, ...tpl });
    } catch (e) { console.warn('Email error:', e.message); }

    res.json({ success: true, message: 'User verified', data: user });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   PATCH /api/admin/users/:id/toggle-active
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
const toggleUserActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot deactivate admin accounts' });
    }

    user.isActive = !user.isActive;
    await user.save();

    // Notify user
    const io = req.app.get('io');
    if (!user.isActive) {
      await createNotification(io, {
        recipient: user._id,
        type:    'account_rejected',
        title:   'Account Deactivated',
        message: 'Your account has been deactivated by an admin.',
        link:    '/',
      });
    }

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/analytics
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
const getAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalDonors,
      totalNGOs,
      totalVolunteers,
      pendingVerification,
      totalDonations,
      activeDonations,
      deliveredDonations,
      totalRequests,
      approvedRequests,
      completedPickups,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'donor' }),
      User.countDocuments({ role: 'ngo' }),
      User.countDocuments({ role: 'volunteer' }),
      User.countDocuments({ isVerified: false, role: { $ne: 'admin' } }),
      Donation.countDocuments({ isActive: true }),
      Donation.countDocuments({ status: 'available', isActive: true }),
      Donation.countDocuments({ status: 'delivered' }),
      Request.countDocuments(),
      Request.countDocuments({ status: 'approved' }),
      Pickup.countDocuments({ status: 'completed' }),
    ]);

    // Estimate total meals served (sum of servings from delivered donations)
    const mealsResult = await Donation.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, totalMeals: { $sum: '$servings' } } },
    ]);
    const totalMealsServed = mealsResult[0]?.totalMeals || 0;

    // Monthly donations chart data (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyDonations = await Donation.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, isActive: true } },
      {
        $group: {
          _id: {
            year:  { $year:  '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Donations by category
    const byCategory = await Donation.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Recent registrations (last 5 users)
    const recentUsers = await User.find()
      .select('name email role isVerified createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        users: { total: totalUsers, donors: totalDonors, ngos: totalNGOs, volunteers: totalVolunteers, pendingVerification },
        donations: { total: totalDonations, active: activeDonations, delivered: deliveredDonations },
        requests:  { total: totalRequests, approved: approvedRequests },
        pickups:   { completed: completedPickups },
        impact:    { mealsServed: totalMealsServed, donationsDelivered: deliveredDonations },
        charts:    { monthlyDonations, byCategory },
        recentUsers,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @route   GET /api/admin/donations
// @access  Admin
// ─────────────────────────────────────────────────────────────────────────────
const getAllDonations = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [donations, total] = await Promise.all([
      Donation.find(filter)
        .populate('donor', 'name businessName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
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

module.exports = { getUsers, getUserById, verifyUser, toggleUserActive, getAnalytics, getAllDonations };
