// ══════════════════════════════════════════════════════════════
// TransitOps – Company Model
// Top-level organisation that owns the fleet.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    registrationNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    email: { type: String, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    website: { type: String, trim: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: 'US' },
    },
    logo: { type: String, default: 'default-company-logo.png' },
    isActive: { type: Boolean, default: true },
    subscription: {
      plan: { type: String, enum: ['free', 'basic', 'professional', 'enterprise'], default: 'free' },
      expiresAt: Date,
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Indexes ─────────────────────────────────────────────────
companySchema.index({ name: 1 });
companySchema.index({ registrationNumber: 1 }, { unique: true, sparse: true });

// ── Virtuals ────────────────────────────────────────────────
companySchema.virtual('branches', {
  ref: 'Branch',
  localField: '_id',
  foreignField: 'company',
});

companySchema.virtual('vehicles', {
  ref: 'Vehicle',
  localField: '_id',
  foreignField: 'company',
});

module.exports = mongoose.model('Company', companySchema);
