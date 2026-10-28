import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

const FROM_EMAIL =
  process.env.EMAIL_FROM;

export const sendEmailVerificationOtp = async (
  email,
  otp
) => {
  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "Verify your PHYVERR account",
    html: `
      <div>
        <h2>Verify your PHYVERR account</h2>

        <p>Your verification code is:</p>

        <h1>${otp}</h1>

        <p>This code will expire in 10 minutes.</p>

        <p>If you did not create a PHYVERR account, ignore this email.</p>
      </div>
    `,
  });
};

export const sendPasswordResetOtp = async (
  email,
  otp
) => {
  await resend.emails.send({
    from: FROM_EMAIL,
    to: email,
    subject: "PHYVERR password reset",
    html: `
      <div>
        <h2>Reset your PHYVERR password</h2>

        <p>Your password reset code is:</p>

        <h1>${otp}</h1>

        <p>This code will expire in 10 minutes.</p>

        <p>If you did not request a password reset, ignore this email.</p>
      </div>
    `,
  });
};