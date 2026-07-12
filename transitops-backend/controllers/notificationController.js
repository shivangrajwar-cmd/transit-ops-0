// ══════════════════════════════════════════════════════════════
// TransitOps – Notification Controller
// ══════════════════════════════════════════════════════════════

const notificationService = require('../services/notificationService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const result = await notificationService.getNotifications(req.user.id, req.query);
  res.json(new ApiResponse(200, result));
});

exports.markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user.id);
  res.json(new ApiResponse(200, notification, 'Marked as read'));
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user.id);
  res.json(new ApiResponse(200, null, 'All marked as read'));
});

exports.getUnreadCount = asyncHandler(async (req, res) => {
  const count = await notificationService.getUnreadCount(req.user.id);
  res.json(new ApiResponse(200, { count }));
});
