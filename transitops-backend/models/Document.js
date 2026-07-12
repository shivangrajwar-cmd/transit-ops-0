// ══════════════════════════════════════════════════════════════
// TransitOps – Document Model
// File uploads (licenses, insurance, invoices, receipts).
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Document name is required'],
      trim: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number },
    category: {
      type: String,
      enum: ['license', 'insurance', 'registration', 'invoice', 'receipt', 'report', 'other'],
      default: 'other',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    maintenance: { type: mongoose.Schema.Types.ObjectId, ref: 'Maintenance' },
    expiryDate: { type: Date }, // for licenses / insurance
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
  },
  { timestamps: true }
);

documentSchema.index({ company: 1 });
documentSchema.index({ vehicle: 1 });
documentSchema.index({ driver: 1 });

module.exports = mongoose.model('Document', documentSchema);
