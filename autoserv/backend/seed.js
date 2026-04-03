const seedAdmin = async () => {
  try {
    const User = require('./models/User');

    // Remove any existing admin with wrong/double-hashed password
    await User.deleteOne({ email: 'admin@autoserv.com' });

    // Create fresh admin — plain password goes in, pre('save') hashes it once
    const admin = new User({
      name:     'Admin',
      email:    'admin@autoserv.com',
      password: 'admin123',
      phone:    '9876543210',
      address:  'AutoServ Service Centre',
      role:     'admin',
    });

    await admin.save();

    console.log('');
    console.log('========================================');
    console.log('  ✅ Default Admin Account Ready!');
    console.log('  Email   : admin@autoserv.com');
    console.log('  Password: admin123');
    console.log('========================================');
    console.log('');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  }
};

module.exports = seedAdmin;
