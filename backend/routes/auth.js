const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { verifyToken, verifyRefreshToken } = require('../middleware/auth');
const { generateTokens } = require('../utils/jwt');
const { sendOTPEmail, sendWelcomeEmail } = require('../utils/emailService');
const { sendOTPSMS } = require('../utils/smsService');

const router = express.Router();

// Validation rules
const signupValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone')
    .isMobilePhone()
    .withMessage('Please provide a valid phone number')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const otpValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be a 6-digit number')
];

const forgotPasswordValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
];

const resetPasswordValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be a 6-digit number'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
];

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', signupValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: existingUser.email === email 
          ? 'Email already registered' 
          : 'Phone number already registered'
      });
    }

    // Create new user
    const user = new User({ email, password, phone });
    await user.save();

    // Generate and send email OTP
    const emailOTP = user.setEmailOTP();
    await user.save();

    // Send OTP via email
    const emailSent = await sendOTPEmail(email, emailOTP, 'verification');
    
    if (!emailSent) {
      console.error('Failed to send email OTP');
    }

    res.status(201).json({
      message: 'User registered successfully. Please verify your email.',
      email: user.email,
      phone: user.phone
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// @route   POST /api/auth/verify-email
// @desc    Verify email with OTP
// @access  Public
router.post('/verify-email', otpValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    const isValidOTP = user.verifyOTP(otp, 'email');
    if (!isValidOTP) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Verify email
    user.isEmailVerified = true;
    user.clearOTP('email');
    await user.save();

    // Send welcome email
    await sendWelcomeEmail(user.email, user.email.split('@')[0]);

    res.json({ message: 'Email verified successfully' });

  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ message: 'Server error during email verification' });
  }
});

// @route   POST /api/auth/resend-email-otp
// @desc    Resend email OTP
// @access  Public
router.post('/resend-email-otp', forgotPasswordValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({ message: 'Email already verified' });
    }

    // Generate new OTP
    const emailOTP = user.setEmailOTP();
    await user.save();

    // Send OTP via email
    const emailSent = await sendOTPEmail(email, emailOTP, 'verification');
    
    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to send OTP email' });
    }

    res.json({ message: 'OTP sent to your email' });

  } catch (error) {
    console.error('Resend email OTP error:', error);
    res.status(500).json({ message: 'Server error during resend' });
  }
});

// @route   POST /api/auth/verify-phone
// @desc    Verify phone with OTP
// @access  Public
router.post('/verify-phone', otpValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isPhoneVerified) {
      return res.status(400).json({ message: 'Phone already verified' });
    }

    const isValidOTP = user.verifyOTP(otp, 'phone');
    if (!isValidOTP) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Verify phone
    user.isPhoneVerified = true;
    user.clearOTP('phone');
    await user.save();

    res.json({ message: 'Phone verified successfully' });

  } catch (error) {
    console.error('Phone verification error:', error);
    res.status(500).json({ message: 'Server error during phone verification' });
  }
});

// @route   POST /api/auth/send-phone-otp
// @desc    Send phone OTP
// @access  Public
router.post('/send-phone-otp', forgotPasswordValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.isPhoneVerified) {
      return res.status(400).json({ message: 'Phone already verified' });
    }

    // Generate new OTP
    const phoneOTP = user.setPhoneOTP();
    await user.save();

    // Send OTP via SMS
    const smsSent = await sendOTPSMS(user.phone, phoneOTP);
    
    if (!smsSent) {
      return res.status(500).json({ message: 'Failed to send OTP SMS' });
    }

    res.json({ message: 'OTP sent to your phone' });

  } catch (error) {
    console.error('Send phone OTP error:', error);
    res.status(500).json({ message: 'Server error during send' });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isEmailVerified) {
      return res.status(400).json({ 
        message: 'Please verify your email before logging in',
        email: user.email
      });
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user._id);

    // Add refresh token to user
    user.addRefreshToken(refreshToken);
    user.lastLogin = new Date();
    await user.save();

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// @route   POST /api/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', verifyRefreshToken, async (req, res) => {
  try {
    const { accessToken, refreshToken } = generateTokens(req.user._id);

    // Update refresh token in database
    req.user.removeRefreshToken(req.body.refreshToken);
    req.user.addRefreshToken(refreshToken);
    await req.user.save();

    res.json({
      accessToken,
      refreshToken
    });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ message: 'Server error during token refresh' });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', verifyToken, async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      req.user.removeRefreshToken(refreshToken);
      await req.user.save();
    }

    res.json({ message: 'Logout successful' });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error during logout' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Send forgot password OTP
// @access  Public
router.post('/forgot-password', forgotPasswordValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.isEmailVerified) {
      return res.status(400).json({ message: 'Please verify your email first' });
    }

    // Generate reset password OTP
    const resetOTP = user.setResetPasswordOTP();
    await user.save();

    // Send OTP via email
    const emailSent = await sendOTPEmail(email, resetOTP, 'reset');
    
    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to send reset OTP email' });
    }

    res.json({ message: 'Reset OTP sent to your email' });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error during forgot password' });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password with OTP
// @access  Public
router.post('/reset-password', resetPasswordValidation, handleValidationErrors, async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isValidOTP = user.verifyOTP(otp, 'reset');
    if (!isValidOTP) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Update password
    user.password = newPassword;
    user.clearOTP('reset');
    
    // Clear all refresh tokens for security
    user.refreshTokens = [];
    await user.save();

    res.json({ message: 'Password reset successfully' });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error during password reset' });
  }
});

module.exports = router;

