const express = require('express');
const Review = require('../models/Review');
const { clean, isValidEmail } = require('../lib/util');

const MAX = { name: 120, email: 254, description: 1000, profileImageUrl: 500, profileImagePublicId: 300 };

function toPublicReview(doc) {
  const email = doc.email || '';
  const at = email.lastIndexOf('@');
  const masked = at > 0 ? `${email[0]}***${email.slice(at)}` : '';
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.showEmail ? email : masked,
    description: doc.description,
    profileImageUrl: doc.profileImageUrl || '',
    createdAt: doc.createdAt
  };
}

module.exports = function reviewsRouter(postLimiter) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
      const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
      const skip = (page - 1) * limit;

      const [items, total] = await Promise.all([
        Review.find({ status: 'approved' }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Review.countDocuments({ status: 'approved' })
      ]);

      return res.status(200).json({
        ok: true,
        reviews: items.map(toPublicReview),
        pagination: { page, limit, total }
      });
    } catch (_err) {
      return res.status(500).json({ ok: false, error: 'Unable to load reviews.' });
    }
  });

  router.post('/', postLimiter, async (req, res) => {
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const name = clean(body.name, MAX.name);
      const email = clean(body.email, MAX.email).toLowerCase();
      const description = clean(body.description, MAX.description);
      const showEmail = body.showEmail === true;
      const consent = body.consent === true;
      const profileImageUrl = clean(body.profileImageUrl, MAX.profileImageUrl);
      const profileImagePublicId = clean(body.profileImagePublicId, MAX.profileImagePublicId);

      if (!name) return res.status(400).json({ ok: false, error: 'Name is required.' });
      if (!email || !isValidEmail(email)) return res.status(400).json({ ok: false, error: 'A valid email is required.' });
      if (!description || description.length < 20) return res.status(400).json({ ok: false, error: 'Description must be at least 20 characters.' });
      if (!consent) return res.status(400).json({ ok: false, error: 'Consent is required.' });
      if (profileImageUrl && !/^https:\/\//i.test(profileImageUrl)) {
        return res.status(400).json({ ok: false, error: 'Invalid image URL.' });
      }

      const doc = await Review.create({
        name,
        email,
        description,
        showEmail,
        consent,
        profileImageUrl,
        profileImagePublicId,
        status: 'pending'
      });

      return res.status(201).json({ ok: true, review: { id: String(doc._id), status: doc.status } });
    } catch (_err) {
      return res.status(500).json({ ok: false, error: 'Unable to submit review.' });
    }
  });

  return router;
};
