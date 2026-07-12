// ══════════════════════════════════════════════════════════════
// TransitOps – Trip Service
// Full trip lifecycle management with business rule enforcement.
// ══════════════════════════════════════════════════════════════

const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildFilter } = require('../utils/helpers');

exports.createTrip = async (data, companyId) => {
  const vehicle = await Vehicle.findOne({ _id: data.vehicle, company: companyId });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  if (vehicle.status !== 'active') throw new ApiError(400, `Vehicle is ${vehicle.status}, cannot create trip`);

  const driver = await Driver.findOne({ _id: data.driver, company: companyId });
  if (!driver) throw new ApiError(404, 'Driver not found');
  if (driver.status !== 'active') throw new ApiError(400, `Driver is ${driver.status}`);
  if (new Date(driver.licenseExpiry) < new Date()) {
    throw new ApiError(400, 'Driver license has expired');
  }

  return Trip.create({ ...data, company: companyId });
};

exports.getTripById = async (id, companyId) => {
  const trip = await Trip.findOne({ _id: id, company: companyId })
    .populate('vehicle driver route');
  if (!trip) throw new ApiError(404, 'Trip not found');
  return trip;
};

exports.listTrips = async (query, companyId) => {
  const { page, limit, sort, search, startDate, endDate, ...filters } = query;
  const filter = buildFilter(filters);
  filter.company = companyId;

  if (search) {
    filter.$or = [
      { tripNumber: { $regex: search, $options: 'i' } },
      { source: { $regex: search, $options: 'i' } },
      { destination: { $regex: search, $options: 'i' } },
    ];
  }

  if (startDate || endDate) {
    filter.startDate = {};
    if (startDate) filter.startDate.$gte = new Date(startDate);
    if (endDate) filter.startDate.$lte = new Date(endDate);
  }

  const options = { ...buildPagination(page, limit), sort: buildSort(sort) };
  const [trips, total] = await Promise.all([
    Trip.find(filter).populate('vehicle driver').skip(options.skip).limit(options.limit).sort(options.sort),
    Trip.countDocuments(filter),
  ]);

  return {
    trips,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.ceil(total / options.limit) },
  };
};

exports.dispatchTrip = async (id, companyId) => {
  const trip = await Trip.findOne({ _id: id, company: companyId });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== 'draft') throw new ApiError(400, 'Only draft trips can be dispatched');

  // Update vehicle status
  await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'active' });
  // Update driver status
  await Driver.findByIdAndUpdate(trip.driver, { status: 'active' });

  trip.status = 'dispatched';
  trip.startDate = new Date();
  await trip.save();
  return trip;
};

exports.completeTrip = async (id, data, companyId) => {
  const trip = await Trip.findOne({ _id: id, company: companyId });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (trip.status !== 'dispatched') throw new ApiError(400, 'Only dispatched trips can be completed');

  if (data.fuelUsed) trip.fuelUsed = data.fuelUsed;
  if (data.finalOdometer) trip.finalOdometer = data.finalOdometer;
  if (data.actualDistance) trip.actualDistance = data.actualDistance;
  if (data.tripCost) trip.tripCost = data.tripCost;

  trip.status = 'completed';
  trip.endDate = new Date();
  await trip.save();

  // Free up vehicle
  await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'active' });

  return trip;
};

exports.cancelTrip = async (id, cancellationReason, companyId) => {
  const trip = await Trip.findOne({ _id: id, company: companyId });
  if (!trip) throw new ApiError(404, 'Trip not found');
  if (!['draft', 'dispatched'].includes(trip.status)) {
    throw new ApiError(400, 'Only draft or dispatched trips can be cancelled');
  }

  trip.status = 'cancelled';
  trip.cancellationReason = cancellationReason;
  trip.endDate = new Date();
  await trip.save();

  // Free up vehicle
  await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'active' });

  return trip;
};

exports.getTripStats = async (companyId) => {
  const results = await Trip.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalCost: { $sum: '$tripCost' },
        avgCost: { $avg: '$tripCost' },
      },
    },
  ]);

  const total = await Trip.countDocuments({ company: companyId });
  const byStatus = {};
  results.forEach((r) => {
    byStatus[r._id] = { count: r.count, totalCost: r.totalCost, avgCost: r.avgCost };
  });

  return { total, byStatus };
};
