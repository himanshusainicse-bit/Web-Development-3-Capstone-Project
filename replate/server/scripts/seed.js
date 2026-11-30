/**
 * Seed script – creates an admin user and sample data.
 * Run with: node server/scripts/seed.js
 * Requires a valid MONGO_URI in server/.env
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Donation = require('../models/Donation');

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // ── Admin ─────────────────────────────────────────────────────────────────
  const existingAdmin = await User.findOne({ email: 'admin@replate.com' });
  if (!existingAdmin) {
    await User.create({
      name:       'RePlate Admin',
      email:      'admin@replate.com',
      password:   'admin123',
      role:       'admin',
      isVerified: true,
      isActive:   true,
    });
    console.log('✅ Admin created: admin@replate.com / admin123');
  } else {
    console.log('ℹ️  Admin already exists');
  }

  // ── Sample donor ──────────────────────────────────────────────────────────
  let donor = await User.findOne({ email: 'donor@replate.com' });
  if (!donor) {
    donor = await User.create({
      name:         'The Grand Hotel',
      email:        'donor@replate.com',
      password:     'donor123',
      role:         'donor',
      isVerified:   true,
      businessName: 'The Grand Hotel',
      businessType: 'hotel',
      phone:        '+91 9876543210',
      address:      { city: 'Delhi', state: 'Delhi', pincode: '110001' },
    });
    console.log('✅ Donor created: donor@replate.com / donor123');
  }

  // ── Sample NGO ────────────────────────────────────────────────────────────
  const ngo = await User.findOne({ email: 'ngo@replate.com' });
  if (!ngo) {
    await User.create({
      name:               'Helping Hands Foundation',
      email:              'ngo@replate.com',
      password:           'ngo123',
      role:               'ngo',
      isVerified:         true,
      organizationName:   'Helping Hands Foundation',
      registrationNumber: 'NGO/2019/0042',
      ngoDescription:     'We feed 500+ underprivileged people daily in Delhi.',
      phone:              '+91 9876500001',
      address:            { city: 'Delhi', state: 'Delhi' },
    });
    console.log('✅ NGO created: ngo@replate.com / ngo123');
  }

  // ── Sample volunteer ──────────────────────────────────────────────────────
  const vol = await User.findOne({ email: 'volunteer@replate.com' });
  if (!vol) {
    await User.create({
      name:        'Rahul Sharma',
      email:       'volunteer@replate.com',
      password:    'vol123',
      role:        'volunteer',
      isVerified:  true,
      vehicleType: 'bike',
      availability:'Weekends & evenings',
      phone:       '+91 9876500002',
      address:     { city: 'Delhi', state: 'Delhi' },
    });
    console.log('✅ Volunteer created: volunteer@replate.com / vol123');
  }

  // ── Sample donations ──────────────────────────────────────────────────────
  const count = await Donation.countDocuments({ donor: donor._id });
  if (count === 0) {
    await Donation.insertMany([
      {
        donor:         donor._id,
        foodName:      'Dal Makhani & Rice',
        category:      'cooked_meal',
        description:   'Freshly cooked dal makhani with steamed basmati rice. Best consumed within 4 hours.',
        quantity:      { value: 20, unit: 'portions' },
        servings:      20,
        preparationTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
        expiryTime:    new Date(Date.now() + 4 * 60 * 60 * 1000),
        dietaryInfo:   { isVegetarian: true, isVegan: false },
        images:        [],
        pickupAddress: { street: '15, Connaught Place', city: 'Delhi', state: 'Delhi', pincode: '110001' },
        status:        'available',
      },
      {
        donor:         donor._id,
        foodName:      'Assorted Bread Rolls',
        category:      'bakery',
        description:   'Fresh dinner rolls baked this morning. 60 pieces.',
        quantity:      { value: 60, unit: 'pieces' },
        servings:      30,
        preparationTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
        expiryTime:    new Date(Date.now() + 8 * 60 * 60 * 1000),
        dietaryInfo:   { isVegetarian: true, containsDairy: true },
        images:        [],
        pickupAddress: { street: '15, Connaught Place', city: 'Delhi', state: 'Delhi', pincode: '110001' },
        status:        'available',
      },
      {
        donor:         donor._id,
        foodName:      'Paneer Butter Masala',
        category:      'cooked_meal',
        description:   'Rich and creamy paneer curry – 15 portions.',
        quantity:      { value: 15, unit: 'portions' },
        servings:      15,
        preparationTime: new Date(Date.now() - 1 * 60 * 60 * 1000),
        expiryTime:    new Date(Date.now() + 5 * 60 * 60 * 1000),
        dietaryInfo:   { isVegetarian: true },
        images:        [],
        pickupAddress: { street: '15, Connaught Place', city: 'Delhi', state: 'Delhi', pincode: '110001' },
        status:        'available',
      },
    ]);
    console.log('✅ Sample donations created');
  }

  console.log('\n🌱 Seed complete!');
  console.log('─────────────────────────────────────');
  console.log('  Admin:     admin@replate.com   / admin123');
  console.log('  Donor:     donor@replate.com   / donor123');
  console.log('  NGO:       ngo@replate.com     / ngo123');
  console.log('  Volunteer: volunteer@replate.com / vol123');
  console.log('─────────────────────────────────────\n');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
