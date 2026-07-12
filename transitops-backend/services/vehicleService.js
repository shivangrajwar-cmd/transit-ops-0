// ══════════════════════════════════════════════════════════════
// TransitOps – Vehicle Service
// Business logic for vehicle CRUD, assignments, status mgmt.
// ══════════════════════════════════════════════════════════════

const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const VehicleAssignment = require('../models/VehicleAssignment');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildFilter } = require('../utils/helpers');

exports.createVehicle = async (data, companyId) => {
  const existing = await Vehicle.findOne({
    company: companyId,
    registrationNumber: data.registrationNumber,
  });
  if (existing) throw new ApiError(409, 'Registration number already exists');
  return Vehicle.create({ ...data, company: companyId });
};

exports.getVehicleById = async (id, companyId) => {
  const vehicle = await Vehicle.findOne({ _id: id, company: companyId }).populate('assignedDriver');
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return vehicle;
};

exports.listVehicles = async (query, companyId) => {
  const { page, limit, sort, search, ...filters } = query;
  const filter = buildFilter(filters);
  filter.company = companyId;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { registrationNumber: { $regex: search, $options: 'i' } },
      { make: { $regex: search, $options: 'i' } },
      { model: { $regex: search, $options: 'i' } },
    ];
  }

  const options = { ...buildPagination(page, limit), sort: buildSort(sort) };
  const [vehicles, total] = await Promise.all([
    Vehicle.find(filter).populate('assignedDriver branch').skip(options.skip).limit(options.limit).sort(options.sort),
    Vehicle.countDocuments(filter),
  ]);

  return {
    vehicles,
    pagination: {
      page: options.page,
      limit: options.limit,
      total,
      pages: Math.ceil(total / options.limit),
    },
  };
};

exports.updateVehicle = async (id, data, companyId) => {
  const vehicle = await Vehicle.findOneAndUpdate(
    { _id: id, company: companyId },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return vehicle;
};

exports.updateVehicleStatus = async (id, status, companyId) => {
  const vehicle = await Vehicle.findOne({ _id: id, company: companyId });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');

  // Retired vehicles cannot be reassigned
  if (vehicle.status === 'retired' && status !== 'retired') {
    throw new ApiError(400, 'Retired vehicles cannot be reactivated');
  }

  vehicle.status = status;
  await vehicle.save();
  return vehicle;
};

exports.assignDriver = async (vehicleId, driverId, companyId) => {
  const vehicle = await Vehicle.findOne({ _id: vehicleId, company: companyId });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');

  if (vehicle.status === 'retired') {
    throw new ApiError(400, 'Cannot assign driver to retired vehicle');
  }

  const driver = await Driver.findOne({ _id: driverId, company: companyId });
  if (!driver) throw new ApiError(404, 'Driver not found');
  if (driver.status !== 'active') {
    throw new ApiError(400, 'Driver is not active');
  }

  // Release any current active assignment
  if (vehicle.assignedDriver) {
    await VehicleAssignment.findOneAndUpdate(
      { vehicle: vehicleId, status: 'active' },
      { status: 'released', releasedAt: new Date() }
    );
  }

  vehicle.assignedDriver = driverId;
  vehicle.status = 'active';
  await vehicle.save();

  await VehicleAssignment.create({
    vehicle: vehicleId,
    driver: driverId,
    status: 'active',
    company: companyId,
  });

  return vehicle;
};

exports.getVehicleStats = async (companyId) => {
  const [stats] = await Vehicle.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const total = await Vehicle.countDocuments({ company: companyId });
  return { total, byStatus: stats || {} };
};
