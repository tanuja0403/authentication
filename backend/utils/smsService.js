const twilio = require('twilio');

let client = null;
const initClient = () => {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) {
    console.warn('Twilio config missing; SMS sending disabled');
    return null;
  }
  if (typeof sid === 'string' && !sid.startsWith('AC')) {
    console.warn('TWILIO_ACCOUNT_SID does not look like a valid SID; SMS disabled');
    return null;
  }
  try {
    return twilio(sid, token);
  } catch (err) {
    console.error('Failed to initialize Twilio client:', err);
    return null;
  }
};

const sendOTPSMS = async (phoneNumber, otp) => {
  try {
    if (!client) client = initClient();
    if (!client) return false;

    const message = await client.messages.create({
      body: `Your verification code is: ${otp}. This code will expire in 5 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });
    
    console.log(`OTP SMS sent to ${phoneNumber}, SID: ${message.sid}`);
    return true;
  } catch (error) {
    console.error('Error sending OTP SMS:', error);
    return false;
  }
};

module.exports = {
  sendOTPSMS
};

