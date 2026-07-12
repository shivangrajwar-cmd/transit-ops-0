// ══════════════════════════════════════════════════════════════
// TransitOps – Fuel Log Model
// Individual fuel fill-up records per vehicle.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const fuelLogSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
      index: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
    },
    fuelDate: {
      type: Date,
      required: [true, 'Fuel date is required'],
      default: Date.now,
      index: true,
    },
    fuelQuantity: {
      type: Number,
      required: [true, 'Fuel quantity is required'],
      min: [0.01, 'Fuel quantity must be greater than zero'],
    },
    fuelCost: {
      type: Number,
      required: [true, 'Fuel cost is required'],
      min: [0, 'Fuel cost cannot be negative'],
    },
    pricePerGallon: { type: Number },
    fuelStation: { type: String, trim: true },
    odometerReading: {
      type: Number,
      min: 0,
    },
    fuelType: {
      type: String,
      enum: ['diesel', 'gasoline', 'electric', 'hybrid', 'cng'],
      default: 'diesel',
    },
    currency: { type: String, default: 'USD' },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    receipt: String,
    notes: String,
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Indexes ─────────────────────────────────────────────────
fuelLogSchema.index({ company: 1, fuelDate: -1 });
fuelLogSchema.index({ vehicle: 1, fuelDate: -1 });

// ── Virtuals ────────────────────────────────────────────────
fuelLogSchema.virtual('fuelEfficiency').get(function () {
  return this._fuelEfficiency || 0;
});

// ── Pre-save: compute price per gallon ──────────────────────
fuelLogSchema.pre('save', function (next) {
  if (this.fuelQuantity > 0) {
    this.pricePerGallon = this.fuelCost / this.fuelQuantity;
  }
  next();
});

// ── Static Methods ──────────────────────────────────────────
fuelLogSchema.statics.findByVehicle = function (vehicleId, startDate, endDate) {
  const filter = { vehicle: vehicleId };
  if (startDate || endDate) {
    filter.fuelDate = {};
    if (startDate) filter.fuelDate.$gte = startDate;
    if (endDate) filter.fuelDate.$lte = endDate;
  }
  return this.find(filter).sort({ fuelDate: -1 });
};

fuelLogSchema.statics.getTotalCostByCompany = function (companyId, startDate, endDate) {
  const match = { company: companyId };
  if (startDate || endDate) {
    match.fuelDate = {};
    if (startDate) match.fuelDate.$gte = startDate;
    if (endDate) match.fuelDate.$lte = endDate;
  }
  return this.aggregate([
    { $match: match },
    { $group: { _id: null, totalCost: { $sum: '$fuelCost' }, totalQuantity: { $sum: '$fuelQuantity' } } },
  ]);
};

module.exports = mongoose.model('FuelLog', fuelLogSchema);
