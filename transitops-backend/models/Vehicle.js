// ══════════════════════════════════════════════════════════════
// TransitOps – Vehicle Model
// Fleet vehicle with registration, status, capacity, cost.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Vehicle name is required'],
      trim: true,
    },
    vehicleModel: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true,
    },
    vehicleType: {
      type: String,
      enum: ['truck', 'van', 'trailer', 'bus', 'other'],
      required: [true, 'Vehicle type is required'],
      index: true,
    },
    maxLoadCapacity: {
      type: Number,
      required: [true, 'Maximum load capacity is required'],
      min: [0, 'Capacity cannot be negative'],
    },
    odometer: {
      type: Number,
      default: 0,
      min: [0, 'Odometer cannot be negative'],
    },
    acquisitionCost: {
      type: Number,
      default: 0,
    },
    currency: { type: String, default: 'USD' },
    status: {
      type: String,
      enum: ['available', 'on_trip', 'in_shop', 'retired'],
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
    year: { type: Number },
    color: { type: String, trim: true },
    vin: { type: String, trim: true, unique: true, sparse: true },
    fuelType: {
      type: String,
      enum: ['diesel', 'gasoline', 'electric', 'hybrid', 'cng'],
      default: 'diesel',
    },
    insurance: {
      provider: String,
      policyNumber: String,
      expiryDate: Date,
    },
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    image: { type: String, default: 'default-vehicle.png' },
    isActive: { type: Boolean, default: true },
    notes: String,
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Indexes ─────────────────────────────────────────────────
vehicleSchema.index({ company: 1, status: 1 });
vehicleSchema.index({ registrationNumber: 1 }, { unique: true });
vehicleSchema.index({ vehicleType: 1 });
vehicleSchema.index({ 'insurance.expiryDate': 1 });

// ── Virtuals ────────────────────────────────────────────────
vehicleSchema.virtual('totalFuelCost').get(function () {
  return this._totalFuelCost || 0;
});

vehicleSchema.virtual('totalMaintenanceCost').get(function () {
  return this._totalMaintenanceCost || 0;
});

vehicleSchema.virtual('totalExpenseCost').get(function () {
  return this._totalExpenseCost || 0;
});

vehicleSchema.virtual('operationalCost').get(function () {
  return (this._totalFuelCost || 0) + (this._totalMaintenanceCost || 0) + (this._totalExpenseCost || 0);
});

vehicleSchema.virtual('trips', {
  ref: 'Trip',
  localField: '_id',
  foreignField: 'vehicle',
});

vehicleSchema.virtual('fuelLogs', {
  ref: 'FuelLog',
  localField: '_id',
  foreignField: 'vehicle',
});

vehicleSchema.virtual('maintenanceRecords', {
  ref: 'Maintenance',
  localField: '_id',
  foreignField: 'vehicle',
});

// ── Static Methods ──────────────────────────────────────────
vehicleSchema.statics.findAvailable = function (companyId) {
  return this.find({ company: companyId, status: 'available', isActive: true });
};

vehicleSchema.statics.findInMaintenance = function (companyId) {
  return this.find({ company: companyId, status: 'in_shop', isActive: true });
};

module.exports = mongoose.model('Vehicle', vehicleSchema);
