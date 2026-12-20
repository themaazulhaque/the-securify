const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter(_req, file, cb) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('INVALID_FILE_TYPE'));
    }
    cb(null, true);
  }
});

function ensureCloudinaryConfigured() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) return false;
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true
  });
  return true;
}

function uploadBuffer(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 400, height: 400, crop: 'limit', quality: 'auto', fetch_format: 'auto' }]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

module.exports = function mediaRouter(postLimiter) {
  const router = express.Router();

  router.post('/upload', postLimiter, (req, res) => {
    if (!ensureCloudinaryConfigured()) {
      return res.status(500).json({ ok: false, error: 'Media service is not configured.' });
    }

    upload.single('file')(req, res, async (err) => {
      if (err) {
        if (err.message === 'INVALID_FILE_TYPE') {
          return res.status(400).json({ ok: false, error: 'Only JPG, PNG, or WebP images are allowed.' });
        }
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ ok: false, error: 'Image must be 2 MB or smaller.' });
        }
        return res.status(400).json({ ok: false, error: 'Invalid upload request.' });
      }
      if (!req.file) {
        return res.status(400).json({ ok: false, error: 'An image file is required.' });
      }

      try {
        const folder = process.env.CLOUDINARY_FOLDER || 'securify/reviews';
        const result = await uploadBuffer(req.file.buffer, folder);
        return res.status(201).json({
          ok: true,
          media: {
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height
          }
        });
      } catch (_e) {
        return res.status(500).json({ ok: false, error: 'Unable to upload image.' });
      }
    });
  });

  return router;
};
