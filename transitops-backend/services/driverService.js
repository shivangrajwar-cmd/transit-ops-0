// ══════════════════════════════════════════════════════════════
// TransitOps – Driver Service
// ══════════════════════════════════════════════════════════════

const Driver = require('../models/Driver');
const DriverAssignment = require('../models/DriverAssignment');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildFilter } = require('../utils/helpers');

exports.createDriver = async (data, companyId) => {
  const existing = await Driver.findOne({ company: companyId, email: data.email });
  if (existing) throw new ApiError(409, 'Driver with this email already exists');
  return Driver.create({ ...data, company: companyId });
};

exports.getDriverById = async (id, companyId) => {
  const driver = await Driver.findOne({ _id: id, company: companyId });
  if (!driver) throw new ApiError(404, 'Driver not found');
  return driver;
};

exports.listDrivers = async (query, companyId) => {
  const { page, limit, sort, search, ...filters } = query;
  const filter = buildFilter(filters);
  filter.company = companyId;

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { licenseNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const options = { ...buildPagination(page, limit), sort: buildSort(sort) };
  const [drivers, total] = await Promise.all([
    Driver.find(filter).populate('branch').skip(options.skip).limit(options.limit).sort(options.sort),
    Driver.countDocuments(filter),
  ]);

  return {
    drivers,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.ceil(total / options.limit) },
  };
};

exports.updateDriver = async (id, data, companyId) => {
  const driver = await Driver.findOneAndUpdate(
    { _id: id, company: companyId },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!driver) throw new ApiError(404, 'Driver not found');
  return driver;
};

exports.updateDriverStatus = async (id, status, companyId) => {
  const driver = await Driver.findOne({ _id: id, company: companyId });
  if (!driver) throw new ApiError(404, 'Driver not found');
  driver.status = status;
  await driver.save();
  return driver;
};

exports.updateSafetyScore = async (id, safetyScore, companyId) => {
  const driver = await Driver.findOne({ _id: id, company: companyId });
  if (!driver) throw new ApiError(404, 'Driver not found');
  driver.safetyScore = safetyScore;
  await driver.save();
  return driver;
};

exports.getExpiringLicenses = async (companyId, days = 30) => {
  const future = new Date();
  future.setDate(future.getDate() + days);
  return Driver.find({
    company: companyId,
    status: 'active',
    licenseExpiry: { $gte: new Date(), $lte: future },
  }).sort({ licenseExpiry: 1 });
};

exports.getDriverStats = async (companyId) => {
  const [stats] = await Driver.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    { $group: { _id: '$status', count: { $sum: 1 }, avgSafetyScore: { $avg: '$safetyScore' } } },
  ]);
  const total = await Driver.countDocuments({ company: companyId });
  return { total, byStatus: stats || {} };
};
