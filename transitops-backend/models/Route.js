// ══════════════════════════════════════════════════════════════
// TransitOps – Route Model
// Predefined routes with distance, waypoints, and estimated time.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Route name is required'],
      trim: true,
    },
    code: { type: String, unique: true, sparse: true, trim: true },
    source: {
      name: { type: String, required: true },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    },
    destination: {
      name: { type: String, required: true },
      coordinates: { type: [Number], default: [0, 0] },
    },
    waypoints: [
      {
        name: String,
        coordinates: [Number],
        order: Number,
      },
    ],
    distance: {
      type: Number,
      required: [true, 'Distance is required'],
      min: 0,
    },
    estimatedDuration: {
      type: Number, // minutes
      required: [true, 'Estimated duration is required'],
    },
    isActive: { type: Boolean, default: true },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
  },
  { timestamps: true }
);

routeSchema.index({ company: 1 });
routeSchema.index({ 'source.coordinates': '2dsphere' });

module.exports = mongoose.model('Route', routeSchema);
