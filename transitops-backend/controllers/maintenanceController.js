// ══════════════════════════════════════════════════════════════
// TransitOps – Maintenance Controller
// ══════════════════════════════════════════════════════════════

const maintenanceService = require('../services/maintenanceService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const record = await maintenanceService.createMaintenance(req.body, req.user.company);
  res.status(201).json(new ApiResponse(201, record, 'Maintenance record created'));
});

exports.getById = asyncHandler(async (req, res) => {
  const record = await maintenanceService.getMaintenanceById(req.params.id, req.user.company);
  res.json(new ApiResponse(200, record));
});

exports.list = asyncHandler(async (req, res) => {
  const result = await maintenanceService.listMaintenance(req.query, req.user.company);
  res.json(new ApiResponse(200, result));
});

exports.complete = asyncHandler(async (req, res) => {
  const record = await maintenanceService.completeMaintenance(req.params.id, req.body, req.user.company);
  res.json(new ApiResponse(200, record, 'Maintenance completed'));
});

exports.getUpcoming = asyncHandler(async (req, res) => {
  const records = await maintenanceService.getUpcoming(req.user.company, parseInt(req.query.days) || 30);
  res.json(new ApiResponse(200, records));
});

exports.getOverdue = asyncHandler(async (req, res) => {
  const records = await maintenanceService.getOverdue(req.user.company);
  res.json(new ApiResponse(200, records));
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await maintenanceService.getMaintenanceStats(req.user.company);
  res.json(new ApiResponse(200, stats));
});
