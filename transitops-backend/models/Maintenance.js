// ══════════════════════════════════════════════════════════════
// TransitOps – Maintenance Model
// Preventive, corrective, and emergency maintenance tracking.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
      index: true,
    },
    maintenanceType: {
      type: String,
      enum: ['preventive', 'corrective', 'emergency'],
      required: [true, 'Maintenance type is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: Date,
    cost: {
      type: Number,
      default: 0,
      min: [0, 'Cost cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    technician: { type: String, trim: true },
    serviceProvider: { type: String, trim: true },
    partsReplaced: [
      {
        name: String,
        partNumber: String,
        quantity: Number,
        cost: Number,
      },
    ],
    currency: { type: String, default: 'USD' },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    notes: String,
    scheduledDate: Date, // for preventive maintenance scheduling
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// ── Indexes ─────────────────────────────────────────────────
maintenanceSchema.index({ company: 1, status: 1 });
maintenanceSchema.index({ vehicle: 1, status: 1 });
maintenanceSchema.index({ scheduledDate: 1 }); // for scheduling alerts
maintenanceSchema.index({ priority: 1, status: 1 });

// ── Virtuals ────────────────────────────────────────────────
maintenanceSchema.virtual('durationDays').get(function () {
  if (this.startDate && this.endDate) {
    return Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24));
  }
  return null;
});

// ── Static Methods ──────────────────────────────────────────
maintenanceSchema.statics.findUpcoming = function (companyId, days = 30) {
  const future = new Date();
  future.setDate(future.getDate() + days);
  return this.find({
    company: companyId,
    status: 'pending',
    scheduledDate: { $gte: new Date(), $lte: future },
  }).sort({ scheduledDate: 1 });
};

maintenanceSchema.statics.findOverdue = function (companyId) {
  return this.find({
    company: companyId,
    status: 'pending',
    scheduledDate: { $lt: new Date() },
  });
};

module.exports = mongoose.model('Maintenance', maintenanceSchema);
