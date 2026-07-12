// ══════════════════════════════════════════════════════════════
// TransitOps – Branch Model
// Geographic branch / office under a Company.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Branch name is required'],
      trim: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company reference is required'],
      index: true,
    },
    code: { type: String, unique: true, sparse: true, trim: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'US' },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },
    phone: { type: String, trim: true },
    manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ── Indexes ─────────────────────────────────────────────────
branchSchema.index({ company: 1 });
branchSchema.index({ code: 1 }, { unique: true, sparse: true });
branchSchema.index({ 'location': '2dsphere' });

module.exports = mongoose.model('Branch', branchSchema);
