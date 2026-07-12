// ══════════════════════════════════════════════════════════════
// TransitOps – Trip Model
// Full trip lifecycle: draft → dispatched → completed / cancelled.
// Enforces vehicle & driver assignment rules.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema(
  {
    tripNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    source: {
      type: String,
      required: [true, 'Source location is required'],
      trim: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination location is required'],
      trim: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: [true, 'Driver is required'],
    },
    route: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
    },
    cargoWeight: {
      type: Number,
      required: [true, 'Cargo weight is required'],
      min: [0, 'Cargo weight cannot be negative'],
    },
    distance: {
      type: Number,
      default: 0,
      min: [0, 'Distance cannot be negative'],
    },
    status: {
      type: String,
      enum: ['draft', 'dispatched', 'completed', 'cancelled'],
      default: 'draft',
      index: true,
    },
    startDate: Date,
    endDate: Date,
    fuelUsed: { type: Number, default: 0, min: 0 },
    finalOdometer: { type: Number, min: 0 },
    actualDistance: { type: Number, min: 0 },
    tripCost: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    notes: String,
    cancellationReason: String,
    statusHistory: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Indexes ─────────────────────────────────────────────────
tripSchema.index({ company: 1, status: 1 });
tripSchema.index({ vehicle: 1, status: 1 });
tripSchema.index({ driver: 1, status: 1 });
tripSchema.index({ startDate: 1 });
tripSchema.index({ tripNumber: 1 }, { unique: true });

// ── Virtuals ────────────────────────────────────────────────
tripSchema.virtual('isDispatchable').get(function () {
  return this.status === 'draft' && this.vehicle && this.driver;
});

tripSchema.virtual('durationHours').get(function () {
  if (this.startDate && this.endDate) {
    return (this.endDate - this.startDate) / (1000 * 60 * 60);
  }
  return 0;
});

tripSchema.virtual('fuelLogs', {
  ref: 'FuelLog',
  localField: '_id',
  foreignField: 'trip',
});

// ── Pre-save: auto-generate trip number ─────────────────────
tripSchema.pre('save', async function (next) {
  if (this.isNew && !this.tripNumber) {
    const count = await mongoose.model('Trip').countDocuments({ company: this.company });
    this.tripNumber = `TRP-${String(count + 1).padStart(5, '0')}`;
  }

  // Record status changes in history
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status, timestamp: new Date() });
  }
  next();
});

// ── Static Methods ──────────────────────────────────────────
tripSchema.statics.findActive = function (companyId) {
  return this.find({ company: companyId, status: { $in: ['draft', 'dispatched'] } });
};

tripSchema.statics.findCompleted = function (companyId) {
  return this.find({ company: companyId, status: 'completed' });
};

module.exports = mongoose.model('Trip', tripSchema);
