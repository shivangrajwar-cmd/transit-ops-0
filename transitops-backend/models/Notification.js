// ══════════════════════════════════════════════════════════════
// TransitOps – Notification Model
// In-app notifications for users.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['info', 'warning', 'success', 'error'],
      default: 'info',
    },
    category: {
      type: String,
      enum: ['trip', 'maintenance', 'fuel', 'expense', 'driver', 'vehicle', 'system'],
      default: 'system',
    },
    isRead: { type: Boolean, default: false, index: true },
    readAt: Date,
    link: { type: String }, // deep-link to relevant resource
    relatedModel: { type: String }, // e.g. 'Trip', 'Maintenance'
    relatedId: { type: mongoose.Schema.Types.ObjectId },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
  },
  { timestamps: true }
);

// ── Indexes ─────────────────────────────────────────────────
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ company: 1 });

// ── Static Methods ──────────────────────────────────────────
notificationSchema.statics.getUnreadCount = function (userId) {
  return this.countDocuments({ user: userId, isRead: false });
};

notificationSchema.statics.markAllRead = function (userId) {
  return this.updateMany({ user: userId, isRead: false }, { isRead: true, readAt: new Date() });
};

module.exports = mongoose.model('Notification', notificationSchema);
