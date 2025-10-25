const twilio = require('twilio');

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const sendOTPSMS = async (phoneNumber, otp) => {
  try {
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

