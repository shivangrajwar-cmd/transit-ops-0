// ══════════════════════════════════════════════════════════════
// TransitOps – Notification Service
// ══════════════════════════════════════════════════════════════

const Notification = require('../models/Notification');
const { buildPagination } = require('../utils/helpers');

exports.createNotification = async (data) => {
  return Notification.create(data);
};

exports.getNotifications = async (userId, query = {}) => {
  const { page = 1, limit = 20 } = query;
  const options = buildPagination(page, limit);
  const filter = { user: userId };

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).skip(options.skip).limit(options.limit).sort({ createdAt: -1 }),
    Notification.countDocuments(filter),
    Notification.getUnreadCount(userId),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.ceil(total / options.limit) },
  };
};

exports.markAsRead = async (id, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: userId },
    { isRead: true, readAt: new Date() },
    { new: true }
  );
  return notification;
};

exports.markAllRead = async (userId) => {
  return Notification.markAllRead(userId);
};

exports.getUnreadCount = async (userId) => {
  return Notification.getUnreadCount(userId);
};
