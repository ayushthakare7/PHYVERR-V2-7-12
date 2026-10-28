// import "dotenv/config";

// const SMS_API_URL = process.env.SMS_API_URL;
// const SMS_API_KEY = process.env.SMS_API_KEY;
// const SMS_SENDER_ID = process.env.SMS_SENDER_ID;

// const createError = (
//   message,
//   statusCode = 500
// ) => {
//   const error = new Error(message);
//   error.statusCode = statusCode;

//   return error;
// };

// const validateConfig = () => {
//   if (!SMS_API_URL) {
//     throw createError(
//       "SMS_API_URL is not configured"
//     );
//   }

//   if (!SMS_API_KEY) {
//     throw createError(
//       "SMS_API_KEY is not configured"
//     );
//   }

//   if (!SMS_SENDER_ID) {
//     throw createError(
//       "SMS_SENDER_ID is not configured"
//     );
//   }
// };

// const sendSms = async ({
//   phone,
//   message,
// }) => {
//   validateConfig();

//   const response = await fetch(
//     SMS_API_URL,
//     {
//       method: "POST",

//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${SMS_API_KEY}`,
//       },

//       body: JSON.stringify({
//         sender: SMS_SENDER_ID,
//         phone,
//         message,
//       }),
//     }
//   );

//   let data;

//   try {
//     data = await response.json();
//   } catch {
//     data = null;
//   }

//   if (!response.ok) {
//     console.error(
//       "SMS provider error:",
//       data
//     );

//     throw createError(
//       "Failed to send SMS",
//       502
//     );
//   }

//   return data;
// };

// export const sendPhoneVerificationOtp = async (
//   phone,
//   otp
// ) => {
//   const message =
//     `Your PHYVERR verification OTP is ${otp}. ` +
//     `This OTP is valid for 10 minutes. ` +
//     `Do not share this OTP with anyone.`;

//   return sendSms({
//     phone,
//     message,
//   });
// };

// export const sendPasswordResetOtp = async (
//   phone,
//   otp
// ) => {
//   const message =
//     `Your PHYVERR password reset OTP is ${otp}. ` +
//     `This OTP is valid for 10 minutes. ` +
//     `Do not share this OTP with anyone.`;

//   return sendSms({
//     phone,
//     message,
//   });
// };