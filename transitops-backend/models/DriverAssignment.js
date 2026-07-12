// ══════════════════════════════════════════════════════════════
// TransitOps – Driver Assignment Model
// Tracks driver duty assignments.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const driverAssignmentSchema = new mongoose.Schema(
  {
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: true,
      index: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    releasedAt: Date,
    status: {
      type: String,
      enum: ['active', 'released'],
      default: 'active',
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
  },
  { timestamps: true }
);

driverAssignmentSchema.index({ driver: 1, status: 1 });
driverAssignmentSchema.index({ company: 1, status: 1 });

module.exports = mongoose.model('DriverAssignment', driverAssignmentSchema);
