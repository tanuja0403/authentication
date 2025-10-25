import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const OTPVerification = ({ type = 'email' }) => {
  const [otp, setOtp] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { verifyEmail, resendEmailOTP, verifyPhone, sendPhoneOTP } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || '';

  useEffect(() => {
    if (!email) {
      navigate('/signup');
    }
  }, [email, navigate]);

  useEffect(() => {
    // Start countdown for resend button
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    
    if (errors.otp) {
      setErrors({});
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!otp) {
      newErrors.otp = 'OTP is required';
    } else if (otp.length !== 6) {
      newErrors.otp = 'OTP must be 6 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      let result;
      
      if (type === 'email') {
        result = await verifyEmail(email, otp);
      } else {
        result = await verifyPhone(email, otp);
      }
      
      if (result.success) {
        if (type === 'email') {
          // After email verification, ask if user wants to verify phone
          navigate('/verify-phone', { 
            state: { email },
            replace: true 
          });
        } else {
          // After phone verification, go to login
          navigate('/login');
        }
      }
    } catch (error) {
      console.error('OTP verification error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;

    setResendLoading(true);
    
    try {
      let result;
      
      if (type === 'email') {
        result = await resendEmailOTP(email);
      } else {
        result = await sendPhoneOTP(email);
      }
      
      if (result.success) {
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
    } finally {
      setResendLoading(false);
    }
  };

  const handleSkip = () => {
    if (type === 'email') {
      navigate('/verify-phone', { 
        state: { email },
        replace: true 
      });
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900">
            Verify your {type}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            We've sent a 6-digit code to{' '}
            <span className="font-medium">
              {type === 'email' ? email : 'your phone number'}
            </span>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="card">
            <div className="space-y-4">
              {/* OTP Field */}
              <div className="form-group">
                <label htmlFor="otp" className="form-label text-center">
                  Enter verification code
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  value={otp}
                  onChange={handleOtpChange}
                  className={`form-input text-center text-2xl tracking-widest ${errors.otp ? 'error' : ''}`}
                  placeholder="000000"
                  maxLength="6"
                />
                {errors.otp && (
                  <p className="form-error text-center">{errors.otp}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-6 space-y-3">
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn btn-primary btn-full btn-lg"
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '20px', height: '20px' }}></div>
                    Verifying...
                  </>
                ) : (
                  'Verify code'
                )}
              </button>

              {/* Resend Button */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={countdown > 0 || resendLoading}
                  className="btn btn-outline btn-sm"
                >
                  {resendLoading ? (
                    <>
                      <div className="spinner" style={{ width: '16px', height: '16px' }}></div>
                      Sending...
                    </>
                  ) : countdown > 0 ? (
                    `Resend in ${countdown}s`
                  ) : (
                    'Resend code'
                  )}
                </button>
              </div>

              {/* Skip Button */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Skip for now
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Help Text */}
        <div className="text-center text-sm text-gray-500">
          <p>
            Didn't receive the code? Check your spam folder or{' '}
            <button
              onClick={handleResend}
              disabled={countdown > 0}
              className="link"
            >
              try again
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;

