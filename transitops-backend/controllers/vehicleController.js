// ══════════════════════════════════════════════════════════════
// TransitOps – Vehicle Controller
// ══════════════════════════════════════════════════════════════

const vehicleService = require('../services/vehicleService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.createVehicle(req.body, req.user.company);
  res.status(201).json(new ApiResponse(201, vehicle, 'Vehicle created'));
});

exports.getById = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.getVehicleById(req.params.id, req.user.company);
  res.json(new ApiResponse(200, vehicle));
});

exports.list = asyncHandler(async (req, res) => {
  const result = await vehicleService.listVehicles(req.query, req.user.company);
  res.json(new ApiResponse(200, result));
});

exports.update = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.updateVehicle(req.params.id, req.body, req.user.company);
  res.json(new ApiResponse(200, vehicle, 'Vehicle updated'));
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.updateVehicleStatus(req.params.id, req.body.status, req.user.company);
  res.json(new ApiResponse(200, vehicle, 'Status updated'));
});

exports.assignDriver = asyncHandler(async (req, res) => {
  const vehicle = await vehicleService.assignDriver(req.params.id, req.body.driverId, req.user.company);
  res.json(new ApiResponse(200, vehicle, 'Driver assigned'));
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await vehicleService.getVehicleStats(req.user.company);
  res.json(new ApiResponse(200, stats));
});

exports.remove = asyncHandler(async (req, res) => {
  const Vehicle = require('../models/Vehicle');
  const vehicle = await Vehicle.findOneAndDelete({ _id: req.params.id, company: req.user.company });
  if (!vehicle) throw new (require('../utils/ApiError'))(404, 'Vehicle not found');
  res.json(new ApiResponse(200, null, 'Vehicle deleted'));
});
