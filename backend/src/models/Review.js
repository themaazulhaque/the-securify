const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    showEmail: { type: Boolean, default: false },
    consent: { type: Boolean, required: true },
    profileImageUrl: { type: String, default: '', maxlength: 500 },
    profileImagePublicId: { type: String, default: '', maxlength: 300 },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true }
  },
  { timestamps: true }
);

reviewSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
