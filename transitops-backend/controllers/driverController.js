// ══════════════════════════════════════════════════════════════
// TransitOps – Driver Controller
// ══════════════════════════════════════════════════════════════

const driverService = require('../services/driverService');
const ApiResponse = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const driver = await driverService.createDriver(req.body, req.user.company);
  res.status(201).json(new ApiResponse(201, driver, 'Driver created'));
});

exports.getById = asyncHandler(async (req, res) => {
  const driver = await driverService.getDriverById(req.params.id, req.user.company);
  res.json(new ApiResponse(200, driver));
});

exports.list = asyncHandler(async (req, res) => {
  const result = await driverService.listDrivers(req.query, req.user.company);
  res.json(new ApiResponse(200, result));
});

exports.update = asyncHandler(async (req, res) => {
  const driver = await driverService.updateDriver(req.params.id, req.body, req.user.company);
  res.json(new ApiResponse(200, driver, 'Driver updated'));
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const driver = await driverService.updateDriverStatus(req.params.id, req.body.status, req.user.company);
  res.json(new ApiResponse(200, driver, 'Status updated'));
});

exports.updateSafetyScore = asyncHandler(async (req, res) => {
  const driver = await driverService.updateSafetyScore(req.params.id, req.body.safetyScore, req.user.company);
  res.json(new ApiResponse(200, driver, 'Safety score updated'));
});

exports.getExpiringLicenses = asyncHandler(async (req, res) => {
  const drivers = await driverService.getExpiringLicenses(req.user.company, parseInt(req.query.days) || 30);
  res.json(new ApiResponse(200, drivers));
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await driverService.getDriverStats(req.user.company);
  res.json(new ApiResponse(200, stats));
});

exports.remove = asyncHandler(async (req, res) => {
  const Driver = require('../models/Driver');
  const driver = await Driver.findOneAndDelete({ _id: req.params.id, company: req.user.company });
  if (!driver) throw new ApiError(404, 'Driver not found');
  res.json(new ApiResponse(200, null, 'Driver deleted'));
});
