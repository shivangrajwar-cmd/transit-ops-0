// ══════════════════════════════════════════════════════════════
// TransitOps – Driver Model
// Driver profile, license tracking, safety scoring.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
      index: true,
    },
    licenseCategory: {
      type: String,
      enum: ['A', 'B', 'C'],
      required: [true, 'License category is required'],
    },
    licenseExpiry: {
      type: Date,
      required: [true, 'License expiry date is required'],
    },
    safetyScore: {
      type: Number,
      default: 100,
      min: [0, 'Safety score cannot be below 0'],
      max: [100, 'Safety score cannot exceed 100'],
    },
    status: {
      type: String,
      enum: ['available', 'on_trip', 'off_duty', 'suspended'],
      default: 'available',
      index: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
    },
    dateOfBirth: Date,
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    profileImage: { type: String, default: 'default-avatar.png' },
    notes: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Indexes ─────────────────────────────────────────────────
driverSchema.index({ company: 1, status: 1 });
driverSchema.index({ licenseNumber: 1 }, { unique: true });
driverSchema.index({ licenseExpiry: 1 }); // for expiry alerts
driverSchema.index({ safetyScore: 1 });

// ── Virtuals ────────────────────────────────────────────────
driverSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

driverSchema.virtual('isLicenseExpired').get(function () {
  return this.licenseExpiry < new Date();
});

driverSchema.virtual('isLicenseExpiringSoon').get(function () {
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return this.licenseExpiry > new Date() &&
    this.licenseExpiry - new Date() <= thirtyDays;
});

driverSchema.virtual('trips', {
  ref: 'Trip',
  localField: '_id',
  foreignField: 'driver',
});

// ── Static Methods ──────────────────────────────────────────
driverSchema.statics.findAvailable = function (companyId) {
  return this.find({ company: companyId, status: 'available', isActive: true });
};

driverSchema.statics.findExpiredLicenses = function () {
  return this.find({ licenseExpiry: { $lt: new Date() }, isActive: true });
};

module.exports = mongoose.model('Driver', driverSchema);
