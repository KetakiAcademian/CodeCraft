import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

/**
 * Helper Utility: Generate JWT token for authenticated users
 * @param {string} id - MongoDB ObjectId string
 * @returns {string} - Signed JWT token valid for 30 days
 */
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_jwt_secret_dev_key', {
    expiresIn: '30d',
  });
};

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  // Step 1: Validate input parameters
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, email, and password.',
    });
  }

  // Step 2: Check if email is already registered in MongoDB
  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    return res.status(400).json({
      success: false,
      message: 'User already exists with this email.',
    });
  }

  // Step 3: Hash password securely using bcryptjs
  const bcrypt = (await import('bcryptjs')).default;
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Step 4: Create new user document with default role 'user'
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role: 'user',
  });

  // Step 5: Issue JWT token upon successful registration
  if (user) {
    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        solvedQuestions: user.solvedQuestions,
      },
    });
  } else {
    return res.status(400).json({
      success: false,
      message: 'Invalid user data provided.',
    });
  }
};

/**
 * @desc    Authenticate existing user & issue JWT token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  // Step 1: Validate required fields
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password.',
    });
  }

  // Step 2: Fetch user document including hidden passwordHash
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  // Step 3: Verify user existence and compare password hash
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  // Step 4: Reject request if user has been suspended/blocked by admin
  if (user.isBlocked) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been suspended by an administrator.',
    });
  }

  // Step 5: Generate JWT token and return user profile
  const token = generateToken(user._id);

  return res.json({
    success: true,
    token,
    user: {
      _id: user._id,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      solvedQuestions: user.solvedQuestions,
    },
  });
};

/**
 * @desc    Admin login authentication route
 * @route   POST /api/admin/login
 * @access  Public (Requires user role to be 'admin')
 */
export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password.',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin credentials.',
    });
  }

  // Enforce admin role check
  if (user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Account is not registered as an administrator.',
    });
  }

  const token = generateToken(user._id);

  return res.json({
    success: true,
    token,
    user: {
      _id: user._id,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash');
  return res.json({
    success: true,
    user: {
      _id: user._id,
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      solvedQuestions: user.solvedQuestions,
    },
  });
};

/**
 * @desc    Request password reset OTP code via email
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: 'Please provide your registered email address.',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'No account found with this email address.',
    });
  }

  if (user.isBlocked) {
    return res.status(403).json({
      success: false,
      message: 'Your account is suspended. Please contact support.',
    });
  }

  // Generate 6-digit OTP verification code valid for 15 minutes
  const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
  const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

  user.resetPasswordToken = resetCode;
  user.resetPasswordExpires = resetExpires;
  await user.save();

  return res.json({
    success: true,
    message: 'Password reset code generated successfully.',
    resetCode,
  });
};

/**
 * @desc    Reset user password using verification OTP code
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res) => {
  const { email, resetCode, newPassword } = req.body;

  if (!email || !resetCode || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email, verification code, and new password.',
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase() })
    .select('+resetPasswordToken +resetPasswordExpires +passwordHash');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User account not found.',
    });
  }

  if (!user.resetPasswordToken || user.resetPasswordToken !== resetCode.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid verification code. Please check and try again.',
    });
  }

  if (!user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Verification code has expired. Please request a new code.',
    });
  }

  // Re-hash new password securely
  const bcrypt = (await import('bcryptjs')).default;
  const salt = await bcrypt.genSalt(10);
  user.passwordHash = await bcrypt.hash(newPassword, salt);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;

  await user.save();

  return res.json({
    success: true,
    message: 'Password reset successful! You can now log in with your new password.',
  });
};
