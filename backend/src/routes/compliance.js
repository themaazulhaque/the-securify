const express = require('express');
const { clean, escapeHtml, isValidEmail, sendResendEmail } = require('../lib/util');

const router = express.Router();
const MAX = { name: 120, email: 254, organization: 160, sector: 120, notes: 2000 };

const ALLOWED_SECTORS = new Set([
  'Telecommunications',
  'Banking & Financial Services',
  'Capital Markets',
  'Insurance',
  'Fintech & Digital Payments',
  'IT, ITES & SaaS',
  'Healthcare & Pharmaceuticals',
  'Manufacturing & Automotive',
  'Energy, Power & Utilities',
  'Government & Public Sector',
  'E-commerce & Retail',
  'Artificial Intelligence & Emerging Technologies',
  'Education & EdTech',
  'Logistics, Transportation & Digital Platforms',
  'Other'
]);

router.post('/', async (req, res) => {
  const ownerEmail = process.env.OWNER_EMAIL;
  if (!ownerEmail) {
    return res.status(500).json({ ok: false, error: 'Email service is not configured.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = clean(body.name, MAX.name);
  const email = clean(body.email, MAX.email).toLowerCase();
  const organization = clean(body.organization, MAX.organization);
  const sector = clean(body.sector, MAX.sector);
  const notes = clean(body.notes, MAX.notes);

  if (!name) return res.status(400).json({ ok: false, error: 'Name is required.' });
  if (!email) return res.status(400).json({ ok: false, error: 'Email is required.' });
  if (!isValidEmail(email)) return res.status(400).json({ ok: false, error: 'A valid email address is required.' });
  if (!organization) return res.status(400).json({ ok: false, error: 'Organization is required.' });
  if (!sector) return res.status(400).json({ ok: false, error: 'Sector is required.' });
  if (!ALLOWED_SECTORS.has(sector)) return res.status(400).json({ ok: false, error: 'Invalid sector selection.' });
  if (notes.length > MAX.notes) return res.status(400).json({ ok: false, error: 'Notes are too long.' });

  const safe = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    organization: escapeHtml(organization),
    sector: escapeHtml(sector),
    notes: escapeHtml(notes)
  };
  const submittedAt = new Date().toISOString();

  const ownerHtml = `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#101D2B;max-width:640px">
      <h2 style="margin:0 0 12px;color:#08121F;">New Compliance Readiness Request</h2>
      <p style="margin:0 0 16px;color:#536575;">A new "Compiler's Compliance Readiness" form submission was received.</p>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%">
        <tr><td style="padding:8px 0;border-bottom:1px solid #D7E0E6;font-weight:700;width:160px">Name</td><td style="padding:8px 0;border-bottom:1px solid #D7E0E6">${safe.name}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #D7E0E6;font-weight:700">Email</td><td style="padding:8px 0;border-bottom:1px solid #D7E0E6">${safe.email}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #D7E0E6;font-weight:700">Organization</td><td style="padding:8px 0;border-bottom:1px solid #D7E0E6">${safe.organization}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #D7E0E6;font-weight:700">Sector</td><td style="padding:8px 0;border-bottom:1px solid #D7E0E6">${safe.sector}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #D7E0E6;font-weight:700;vertical-align:top">Notes</td><td style="padding:8px 0;border-bottom:1px solid #D7E0E6">${safe.notes ? safe.notes.replace(/\n/g, '<br>') : '<span style="color:#536575">?</span>'}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700">Submitted (UTC)</td><td style="padding:8px 0">${escapeHtml(submittedAt)}</td></tr>
      </table>
    </div>`;

  const userHtml = `
    <div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#101D2B;max-width:640px">
      <h2 style="margin:0 0 12px;color:#08121F;">Thank you for reaching out to Securify</h2>
      <p style="margin:0 0 12px">Hi ${safe.name},</p>
      <p style="margin:0 0 12px">We?ve received your <strong>Compiler's Compliance Readiness</strong> request for <strong>${safe.organization}</strong> (${safe.sector}).</p>
      <p style="margin:0 0 12px">Our team will review your details and follow up with you shortly to discuss applicable requirements, compliance gaps, and next steps.</p>
      <p style="margin:0 0 4px;color:#536575;font-size:13px">If you didn?t submit this request, you can safely ignore this email.</p>
      <p style="margin:16px 0 0;color:#536575;font-size:13px">? The Securify Team</p>
    </div>`;

  try {
    await sendResendEmail({
      to: ownerEmail,
      subject: `New Compliance Readiness Request ? ${organization} (${sector})`,
      html: ownerHtml,
      replyTo: email
    });

    await sendResendEmail({
      to: email,
      subject: "We received your Compiler's Compliance Readiness request",
      html: userHtml
    });

    return res.status(200).json({ ok: true });
  } catch (_err) {
    return res.status(500).json({ ok: false, error: 'Unable to send your request right now. Please try again later.' });
  }
});

module.exports = router;
