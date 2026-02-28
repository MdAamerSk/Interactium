const mongoose = require('mongoose');
const dotenv = require('dotenv');
const elements = require('./elements');
const Element = require('../models/Element');
const User = require('../models/User');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/periodic_table')
  .then(() => console.log('MongoDB connected for seeding'))
  .catch(err => console.error('MongoDB connection error:', err));

// Import data
const importData = async () => {
  try {
    // Clear existing data
    await Element.deleteMany();

    // Create admin user
    const admin = await User.findOneAndUpdate(
      { email: 'admin@example.com' },
      {
        username: 'admin',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    // Insert elements
    await Element.insertMany(elements);

    console.log('Data imported successfully');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Delete data
const destroyData = async () => {
  try {
    await Element.deleteMany();

    console.log('Data destroyed successfully');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Run script based on command line argument
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
