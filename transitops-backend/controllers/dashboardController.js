// ══════════════════════════════════════════════════════════════
// TransitOps – Dashboard Controller
// ══════════════════════════════════════════════════════════════

const dashboardService = require('../services/dashboardService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats(req.user.company);
  res.json(new ApiResponse(200, stats));
});
