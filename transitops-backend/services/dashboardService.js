// ══════════════════════════════════════════════════════════════
// TransitOps – Dashboard Service
// Aggregates all stats for dashboard rendering.
// ══════════════════════════════════════════════════════════════

const DashboardStats = require('../models/DashboardStats');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const FuelLog = require('../models/FuelLog');
const Expense = require('../models/Expense');
const Maintenance = require('../models/Maintenance');
const Notification = require('../models/Notification');
const Document = require('../models/Document');
const ApiError = require('../utils/ApiError');

exports.getDashboardStats = async (companyId) => {
  const cid = require('mongoose').Types.ObjectId.createFromHexString(companyId);

  // Parallel queries for all stats
  const [
    vehicleCounts,
    driverCounts,
    tripCounts,
    fuelStats,
    expenseStats,
    pendingMaintenances,
    expiringDocs,
    expiringLicenses,
    todayTrips,
    monthTrips,
    topDrivers,
    vehicleUtilization,
  ] = await Promise.all([
    // Vehicle counts by status
    Vehicle.aggregate([
      { $match: { company: cid } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Driver counts by status
    Driver.aggregate([
      { $match: { company: cid } },
      { $group: { _id: '$status', count: { $sum: 1 }, avgSafety: { $avg: '$safetyScore' } } },
    ]),

    // Trip counts by status
    Trip.aggregate([
      { $match: { company: cid } },
      { $group: { _id: '$status', count: { $sum: 1 }, totalCost: { $sum: '$tripCost' } } },
    ]),

    // Fuel cost totals
    FuelLog.aggregate([
      { $match: { company: cid } },
      { $group: { _id: null, total: { $sum: '$fuelCost' } } },
    ]),

    // Expense totals
    Expense.aggregate([
      { $match: { company: cid } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),

    // Pending maintenances
    Maintenance.countDocuments({ company: companyId, status: 'pending' }),

    // Expiring documents (30 days)
    Document.countDocuments({
      company: companyId,
      expiryDate: { $gte: new Date(), $lte: new Date(Date.now() + 30 * 86400000) },
    }),

    // Expiring driver licenses (30 days)
    Driver.countDocuments({
      company: companyId,
      status: 'active',
      licenseExpiry: { $gte: new Date(), $lte: new Date(Date.now() + 30 * 86400000) },
    }),

    // Today's trips
    Trip.countDocuments({
      company: companyId,
      startDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    }),

    // This month's trips
    Trip.countDocuments({
      company: companyId,
      startDate: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
    }),

    // Top 5 drivers by trips completed
    Trip.aggregate([
      { $match: { company: cid, status: 'completed' } },
      { $group: { _id: '$driver', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'drivers', localField: '_id', foreignField: '_id', as: 'driver' } },
      { $unwind: '$driver' },
      { $project: { count: 1, name: { $concat: ['$driver.firstName', ' ', '$driver.lastName'] }, safetyScore: '$driver.safetyScore' } },
    ]),

    // Vehicle utilization
    Trip.aggregate([
      { $match: { company: cid } },
      { $group: { _id: '$vehicle', tripCount: { $sum: 1 } } },
      { $sort: { tripCount: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicle' } },
      { $unwind: '$vehicle' },
      { $project: { tripCount: 1, name: '$vehicle.name', regNumber: '$vehicle.registrationNumber' } },
    ]),
  ]);

  // Process counts
  const vCounts = { total: 0, active: 0, inactive: 0, maintenance: 0, retired: 0 };
  vehicleCounts.forEach((v) => { vCounts[v._id] = v.count; vCounts.total += v.count; });

  const dCounts = { total: 0, active: 0, inactive: 0, on_leave: 0, suspended: 0, avgSafety: 0 };
  driverCounts.forEach((d) => { dCounts[d._id] = d.count; dCounts.total += d.count; dCounts.avgSafety = d.avgSafety || 0; });

  const tCounts = { draft: 0, dispatched: 0, completed: 0, cancelled: 0, total: 0, totalCost: 0 };
  tripCounts.forEach((t) => { tCounts[t._id] = t.count; tCounts.totalCost += t.totalCost || 0; tCounts.total += t.count; });

  // Monthly expense totals
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [monthFuel, monthExpenses] = await Promise.all([
    FuelLog.aggregate([
      { $match: { company: cid, fuelDate: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: '$fuelCost' } } },
    ]),
    Expense.aggregate([
      { $match: { company: cid, expenseDate: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  const stats = {
    totalVehicles: vCounts.total,
    activeVehicles: vCounts.active,
    totalDrivers: dCounts.total,
    activeDrivers: dCounts.active,
    totalTrips: tCounts.total,
    completedTrips: tCounts.completed,
    inProgressTrips: tCounts.dispatched,
    pendingTrips: tCounts.draft,
    todayTrips,
    monthTrips,
    totalFuelCost: fuelStats[0]?.total || 0,
    monthFuelCost: monthFuel[0]?.total || 0,
    totalExpenses: expenseStats[0]?.total || 0,
    monthExpenses: monthExpenses[0]?.total || 0,
    averageSafetyScore: dCounts.avgSafety,
    vehiclesNeedingMaintenance: 0,
    pendingMaintenances,
    expiringDocuments: expiringDocs,
    expiringLicenses,
    topDrivers: topDrivers.map((d) => ({ driver: d._id, name: d.name, tripsCompleted: d.count, safetyScore: d.safetyScore })),
    vehicleUtilization: vehicleUtilization.map((v) => ({ vehicle: v._id, name: v.name, regNumber: v.regNumber, tripCount: v.tripCount })),
    tripsByStatus: { draft: tCounts.draft, dispatched: tCounts.dispatched, completed: tCounts.completed, cancelled: tCounts.cancelled },
    lastCalculated: new Date(),
  };

  // Upsert cached stats
  await DashboardStats.findOneAndUpdate(
    { company: companyId },
    { $set: stats },
    { upsert: true, new: true }
  );

  return stats;
};
