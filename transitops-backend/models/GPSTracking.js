// ══════════════════════════════════════════════════════════════
// TransitOps – GPS Tracking Model
// High-frequency GPS location logs per vehicle.
// ══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

const gpsTrackingSchema = new mongoose.Schema(
  {
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    speed: { type: Number, default: 0 }, // km/h
    heading: { type: Number, default: 0 }, // degrees 0-360
    altitude: { type: Number, default: 0 }, // meters
    odometer: { type: Number },
    ignition: { type: Boolean, default: true },
    batteryLevel: { type: Number }, // percentage
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
  },
  { timestamps: false } // GPS data is timestamped explicitly
);

// ── Indexes ─────────────────────────────────────────────────
gpsTrackingSchema.index({ vehicle: 1, timestamp: -1 });
gpsTrackingSchema.index({ trip: 1, timestamp: 1 });
gpsTrackingSchema.index({ location: '2dsphere' });
gpsTrackingSchema.index({ company: 1, timestamp: -1 });

module.exports = mongoose.model('GPSTracking', gpsTrackingSchema);
