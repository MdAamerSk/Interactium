const User = require('../models/User');
const jwt = require('jsonwebtoken');
const path = require('path');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Register a new user
const registerUser = async (req, res) => {
  try {
    console.log('Registration request received:', {
      body: req.body ? {
        username: req.body.username,
        email: req.body.email,
        password: req.body.password ? '********' : undefined
      } : 'No body',
      headers: req.headers['content-type']
    });

    // Check if the request body is empty or undefined
    if (!req.body || Object.keys(req.body).length === 0) {
      console.log('Registration failed: Empty request body');
      return res.status(400).json({
        message: 'Empty request body. Please provide registration data.'
      });
    }

    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      console.log('Registration failed: Missing required fields');
      return res.status(400).json({
        message: 'Please provide username, email and password',
        missingFields: {
          username: !username,
          email: !email,
          password: !password
        }
      });
    }

    // Check if user already exists
    console.log('Checking if user exists with email or username:', { email, username });
    const userExists = await User.findOne({ $or: [{ email }, { username }] });

    if (userExists) {
      console.log('Registration failed: User already exists');
      return res.status(400).json({
        message: 'User already exists',
        field: userExists.email === email ? 'email' : 'username'
      });
    }

    // Create new user
    console.log('Creating new user');
    const user = await User.create({
      username,
      email,
      password
    });

    if (user) {
      console.log('User created successfully:', user._id);
      const token = generateToken(user._id);
      console.log('JWT token generated');

      // Send the response with the token
      const responseData = {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        preferences: user.preferences,
        token: token
      };

      console.log('Sending registration success response:', {
        ...responseData,
        token: token ? 'JWT_TOKEN_GENERATED' : 'NO_TOKEN'
      });

      return res.status(201).json(responseData);
    } else {
      console.log('Registration failed: Invalid user data');
      return res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Registration error:', error);

    // Handle MongoDB validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = {};

      for (const field in error.errors) {
        validationErrors[field] = error.errors[field].message;
      }

      return res.status(400).json({
        message: 'Validation error',
        validationErrors
      });
    }

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        message: `${field} already exists`,
        field
      });
    }

    // For any other error, send a 500 response
    console.error('Unhandled registration error:', error);
    return res.status(500).json({
      message: error.message || 'An unexpected error occurred during registration'
    });
  }
};

// Login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      preferences: user.preferences,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user profile
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user preferences
const updatePreferences = async (req, res) => {
  try {
    const { theme, language } = req.body;

    const user = await User.findById(req.user._id);

    if (user) {
      user.preferences.theme = theme || user.preferences.theme;
      user.preferences.language = language || user.preferences.language;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        preferences: updatedUser.preferences
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, bio, education, occupation } = req.body;

    const user = await User.findById(req.user._id);

    if (user) {
      // Update profile fields
      user.profile.firstName = firstName !== undefined ? firstName : user.profile.firstName;
      user.profile.lastName = lastName !== undefined ? lastName : user.profile.lastName;
      user.profile.bio = bio !== undefined ? bio : user.profile.bio;
      user.profile.education = education !== undefined ? education : user.profile.education;
      user.profile.occupation = occupation !== undefined ? occupation : user.profile.occupation;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        profile: updatedUser.profile
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user avatar with URL
const updateAvatar = async (req, res) => {
  try {
    const { avatar } = req.body;

    if (!avatar) {
      return res.status(400).json({ message: 'Avatar URL is required' });
    }

    const user = await User.findById(req.user._id);

    if (user) {
      user.profile.avatar = avatar;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        profile: {
          avatar: updatedUser.profile.avatar
        }
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Upload avatar image
const uploadAvatar = async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    console.log('File uploaded:', req.file);

    const user = await User.findById(req.user._id);

    if (user) {
      // Create the avatar URL from the uploaded file path
      // Use the full URL with the server's base URL
      const baseUrl = `${req.protocol}://${req.get('host')}`;

      // Extract just the filename from the full path
      const filename = path.basename(req.file.path);
      const avatarUrl = `${baseUrl}/uploads/avatars/${filename}`;

      console.log('Avatar URL created:', avatarUrl);

      // Update user's avatar in the database
      user.profile.avatar = avatarUrl;
      const updatedUser = await user.save();

      console.log('User avatar updated:', updatedUser.profile.avatar);

      res.json({
        _id: updatedUser._id,
        profile: {
          avatar: updatedUser.profile.avatar
        }
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Error uploading avatar:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updatePreferences,
  updateProfile,
  updateAvatar,
  uploadAvatar
};
