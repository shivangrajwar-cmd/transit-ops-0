// ══════════════════════════════════════════════════════════════
// TransitOps – Expense Model
// Operational expense tracking per vehicle.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle is required'],
      index: true,
    },
    expenseType: {
      type: String,
      enum: [
        'fuel', 'maintenance', 'insurance', 'tolls', 'parking',
        'tires', 'cleaning', 'registration', 'other',
      ],
      required: [true, 'Expense type is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    expenseDate: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
      index: true,
    },
    description: { type: String, trim: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    receipt: String,
    receiptFilename: String,
    currency: { type: String, default: 'USD' },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },
    isReimbursable: { type: Boolean, default: false },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: Date,
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
    },
  },
  { timestamps: true }
);

// ── Indexes ─────────────────────────────────────────────────
expenseSchema.index({ company: 1, expenseDate: -1 });
expenseSchema.index({ vehicle: 1, expenseDate: -1 });
expenseSchema.index({ expenseType: 1 });

// ── Static Methods ──────────────────────────────────────────
expenseSchema.statics.getTotalByType = function (companyId, startDate, endDate) {
  const match = { company: companyId };
  if (startDate || endDate) {
    match.expenseDate = {};
    if (startDate) match.expenseDate.$gte = startDate;
    if (endDate) match.expenseDate.$lte = endDate;
  }
  return this.aggregate([
    { $match: match },
    { $group: { _id: '$expenseType', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
  ]);
};

expenseSchema.statics.getTotalByVehicle = function (companyId) {
  return this.aggregate([
    { $match: { company: new mongoose.Types.ObjectId(companyId) } },
    { $group: { _id: '$vehicle', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } },
    { $lookup: { from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicle' } },
    { $unwind: '$vehicle' },
    { $project: { total: 1, registrationNumber: '$vehicle.registrationNumber', name: '$vehicle.name' } },
  ]);
};

module.exports = mongoose.model('Expense', expenseSchema);
