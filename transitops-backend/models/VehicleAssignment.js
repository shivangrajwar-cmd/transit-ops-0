// ══════════════════════════════════════════════════════════════
// TransitOps – Vehicle Assignment Model
// Tracks which vehicle is assigned to which driver / trip.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const vehicleAssignmentSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: true,
      index: true,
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
      index: true,
    },
    reason: String,
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
  },
  { timestamps: true }
);

vehicleAssignmentSchema.index({ vehicle: 1, status: 1 });
vehicleAssignmentSchema.index({ company: 1, status: 1 });

module.exports = mongoose.model('VehicleAssignment', vehicleAssignmentSchema);
