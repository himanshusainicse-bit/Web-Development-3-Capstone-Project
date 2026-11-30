const nodemailer = require('nodemailer');

/**
 * Sends an email using Nodemailer + Gmail SMTP.
 *
 * @param {object} options
 * @param {string} options.to       - Recipient email
 * @param {string} options.subject  - Email subject
 * @param {string} options.html     - HTML body
 */
const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    host:   process.env.EMAIL_HOST,
    port:   parseInt(process.env.EMAIL_PORT, 10),
    secure: false, // true for port 465, false for 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  await transporter.sendMail({
    from: `"RePlate 🍲" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

// ── Email templates ───────────────────────────────────────────────────────────

const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to RePlate – Saving Food, Serving Lives!',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#16a34a">Welcome to RePlate, ${name}! 🍲</h2>
        <p>Thank you for joining RePlate. Your account has been created successfully.</p>
        <p>An admin will verify your account shortly. You'll receive a notification once verified.</p>
        <p style="color:#6b7280;font-size:12px">RePlate – Saving Food, Serving Lives</p>
      </div>
    `,
  }),

  accountVerified: (name) => ({
    subject: 'Your RePlate Account Has Been Verified ✅',
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#16a34a">Account Verified, ${name}!</h2>
        <p>Great news! Your RePlate account has been verified by our admin team.</p>
        <p>You can now access all features of the platform.</p>
        <a href="${process.env.CLIENT_URL}/login" style="background:#16a34a;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none">Login Now</a>
      </div>
    `,
  }),

  requestReceived: (donorName, foodName, ngoName) => ({
    subject: `New Request for "${foodName}" on RePlate`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#16a34a">New Food Request!</h2>
        <p>Hi ${donorName},</p>
        <p><strong>${ngoName}</strong> has requested your donation: <strong>${foodName}</strong>.</p>
        <p>Please log in to review and approve or reject the request.</p>
        <a href="${process.env.CLIENT_URL}/donor/requests" style="background:#16a34a;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none">View Request</a>
      </div>
    `,
  }),

  requestApproved: (ngoName, foodName) => ({
    subject: `Your Request for "${foodName}" Has Been Approved! ✅`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#16a34a">Request Approved!</h2>
        <p>Hi ${ngoName},</p>
        <p>Your request for <strong>${foodName}</strong> has been approved by the donor.</p>
        <p>A volunteer will be assigned to pick up and deliver the food to you shortly.</p>
        <a href="${process.env.CLIENT_URL}/ngo/requests" style="background:#16a34a;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none">View Details</a>
      </div>
    `,
  }),

  requestRejected: (ngoName, foodName, reason) => ({
    subject: `Update on Your Request for "${foodName}"`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto">
        <h2 style="color:#dc2626">Request Not Approved</h2>
        <p>Hi ${ngoName},</p>
        <p>Unfortunately your request for <strong>${foodName}</strong> was not approved.</p>
        ${reason ? `<p>Reason: ${reason}</p>` : ''}
        <p>Keep checking for new donations on the platform.</p>
      </div>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
