const nodemailer = require('nodemailer');

const createTransporter = () => {
  const host = process.env.EMAIL_HOST;
  const port = process.env.EMAIL_PORT && Number(process.env.EMAIL_PORT);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!host || !port || !user || !pass) {
    console.warn('Email config not fully set in env; email sending will be disabled');
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth: {
      user,
      pass
    }
  });
};

async function sendMail(to, subject, text, html) {
  try {
    const transporter = createTransporter();
    if (!transporter) return false;

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
      html
    });

    console.log('Email sent:', info.messageId);
    return true;
  } catch (err) {
    console.error('Failed to send email:', err);
    return false;
  }
}

async function sendOTPEmail(email, otp, type = 'verification') {
  const subject = type === 'reset' ? 'Your password reset OTP' : 'Your verification OTP';
  const text = `Your ${type} OTP is: ${otp}`;
  const html = `<p>Your ${type} OTP is: <strong>${otp}</strong></p>`;
  return sendMail(email, subject, text, html);
}

async function sendWelcomeEmail(email, name) {
  const subject = 'Welcome!';
  const text = `Welcome ${name}! Thanks for signing up.`;
  const html = `<p>Welcome <strong>${name}</strong>! Thanks for signing up.</p>`;
  return sendMail(email, subject, text, html);
}

module.exports = { sendOTPEmail, sendWelcomeEmail };
