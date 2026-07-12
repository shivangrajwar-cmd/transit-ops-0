// ══════════════════════════════════════════════════════════════
// TransitOps – Fuel Controller
// ══════════════════════════════════════════════════════════════

const fuelService = require('../services/fuelService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const log = await fuelService.createFuelLog(req.body, req.user.company);
  res.status(201).json(new ApiResponse(201, log, 'Fuel log created'));
});

exports.getById = asyncHandler(async (req, res) => {
  const log = await fuelService.getFuelLogById(req.params.id, req.user.company);
  res.json(new ApiResponse(200, log));
});

exports.list = asyncHandler(async (req, res) => {
  const result = await fuelService.listFuelLogs(req.query, req.user.company);
  res.json(new ApiResponse(200, result));
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await fuelService.getFuelStats(req.user.company, req.query.startDate, req.query.endDate);
  res.json(new ApiResponse(200, stats));
});
