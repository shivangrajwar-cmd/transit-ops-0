// ══════════════════════════════════════════════════════════════
// TransitOps – Dashboard Stats Model
// Cached aggregated stats for fast dashboard rendering.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const dashboardStatsSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      unique: true,
    },
    totalVehicles: { type: Number, default: 0 },
    activeVehicles: { type: Number, default: 0 },
    totalDrivers: { type: Number, default: 0 },
    activeDrivers: { type: Number, default: 0 },
    totalTrips: { type: Number, default: 0 },
    completedTrips: { type: Number, default: 0 },
    inProgressTrips: { type: Number, default: 0 },
    pendingTrips: { type: Number, default: 0 },
    todayTrips: { type: Number, default: 0 },
    monthTrips: { type: Number, default: 0 },
    totalFuelCost: { type: Number, default: 0 },
    monthFuelCost: { type: Number, default: 0 },
    totalExpenses: { type: Number, default: 0 },
    monthExpenses: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    monthRevenue: { type: Number, default: 0 },
    averageFuelEfficiency: { type: Number, default: 0 },
    onTimeDeliveryRate: { type: Number, default: 0 },
    averageSafetyScore: { type: Number, default: 0 },
    vehiclesNeedingMaintenance: { type: Number, default: 0 },
    pendingMaintenances: { type: Number, default: 0 },
    expiringDocuments: { type: Number, default: 0 },
    expiringLicenses: { type: Number, default: 0 },
    expiringInsurance: { type: Number, default: 0 },
    lastCalculated: { type: Date, default: Date.now },
    monthlyExpenses: [
      { month: String, fuel: Number, maintenance: Number, other: Number, total: Number },
    ],
    tripsByStatus: {
      draft: { type: Number, default: 0 },
      dispatched: { type: Number, default: 0 },
      completed: { type: Number, default: 0 },
      cancelled: { type: Number, default: 0 },
    },
    topDrivers: [
      {
        driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
        tripsCompleted: Number,
        safetyScore: Number,
      },
    ],
    vehicleUtilization: [
      {
        vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
        tripCount: Number,
        utilizationPercent: Number,
      },
    ],
  },
  { timestamps: true }
);

// ── Static Methods ──────────────────────────────────────────
dashboardStatsSchema.statics.getLatest = function (companyId) {
  return this.findOne({ company: companyId }).sort({ lastCalculated: -1 });
};

module.exports = mongoose.model('DashboardStats', dashboardStatsSchema);
