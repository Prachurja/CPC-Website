// utils/sendEmail.js
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);

async function sendEmail({ to, subject, html }) {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM, // swap once your domain is verified
      to,
      subject,
      html,
    });

    if (error) throw error;
    return data;
  } catch (err) {
    // Normalize network errors so errorHandler can catch them by .code
    if (!err.statusCode && !err.code) {
      err.code = err.cause?.code || 'UNKNOWN_NETWORK_ERROR';
    }
    throw err;
  }
}

export default sendEmail;