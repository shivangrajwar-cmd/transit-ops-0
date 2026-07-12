// ══════════════════════════════════════════════════════════════
// TransitOps – Trip Controller
// ══════════════════════════════════════════════════════════════

const tripService = require('../services/tripService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const trip = await tripService.createTrip(req.body, req.user.company);
  res.status(201).json(new ApiResponse(201, trip, 'Trip created'));
});

exports.getById = asyncHandler(async (req, res) => {
  const trip = await tripService.getTripById(req.params.id, req.user.company);
  res.json(new ApiResponse(200, trip));
});

exports.list = asyncHandler(async (req, res) => {
  const result = await tripService.listTrips(req.query, req.user.company);
  res.json(new ApiResponse(200, result));
});

exports.dispatch = asyncHandler(async (req, res) => {
  const trip = await tripService.dispatchTrip(req.params.id, req.user.company);
  res.json(new ApiResponse(200, trip, 'Trip dispatched'));
});

exports.complete = asyncHandler(async (req, res) => {
  const trip = await tripService.completeTrip(req.params.id, req.body, req.user.company);
  res.json(new ApiResponse(200, trip, 'Trip completed'));
});

exports.cancel = asyncHandler(async (req, res) => {
  const trip = await tripService.cancelTrip(req.params.id, req.body.cancellationReason, req.user.company);
  res.json(new ApiResponse(200, trip, 'Trip cancelled'));
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await tripService.getTripStats(req.user.company);
  res.json(new ApiResponse(200, stats));
});
