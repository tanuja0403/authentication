const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [/^\+?[\d\s-()]+$/, 'Please enter a valid phone number']
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  emailOTP: {
    code: String,
    expiresAt: Date
  },
  phoneOTP: {
    code: String,
    expiresAt: Date
  },
  refreshTokens: [{
    token: String,
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 604800 // 7 days
    }
  }],
  resetPasswordOTP: {
    code: String,
    expiresAt: Date
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate OTP
userSchema.methods.generateOTP = function() {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Set email OTP
userSchema.methods.setEmailOTP = function() {
  const otp = this.generateOTP();
  this.emailOTP = {
    code: otp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
  };
  return otp;
};

// Set phone OTP
userSchema.methods.setPhoneOTP = function() {
  const otp = this.generateOTP();
  this.phoneOTP = {
    code: otp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
  };
  return otp;
};

// Set reset password OTP
userSchema.methods.setResetPasswordOTP = function() {
  const otp = this.generateOTP();
  this.resetPasswordOTP = {
    code: otp,
    expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
  };
  return otp;
};

// Verify OTP
userSchema.methods.verifyOTP = function(otp, type) {
  const otpField = type === 'email' ? this.emailOTP : 
                   type === 'phone' ? this.phoneOTP : 
                   this.resetPasswordOTP;
  
  if (!otpField || !otpField.code || !otpField.expiresAt) {
    return false;
  }
  
  if (new Date() > otpField.expiresAt) {
    return false;
  }
  
  return otpField.code === otp;
};

// Clear OTP
userSchema.methods.clearOTP = function(type) {
  if (type === 'email') {
    this.emailOTP = undefined;
  } else if (type === 'phone') {
    this.phoneOTP = undefined;
  } else {
    this.resetPasswordOTP = undefined;
  }
};

// Add refresh token
userSchema.methods.addRefreshToken = function(token) {
  this.refreshTokens.push({ token });
  // Keep only last 5 refresh tokens
  if (this.refreshTokens.length > 5) {
    this.refreshTokens = this.refreshTokens.slice(-5);
  }
};

// Remove refresh token
userSchema.methods.removeRefreshToken = function(token) {
  this.refreshTokens = this.refreshTokens.filter(t => t.token !== token);
};

module.exports = mongoose.model('User', userSchema);

