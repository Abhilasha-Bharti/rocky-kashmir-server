import crypto from 'crypto';

export const generateRandomString = (length = 32): string => {
  return crypto.randomBytes(length).toString('hex');
};

export const generateOTP = (length = 6): string => {
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
};
