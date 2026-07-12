// ══════════════════════════════════════════════════════════════
// TransitOps – Fuel Service
// ══════════════════════════════════════════════════════════════

const FuelLog = require('../models/FuelLog');
const Vehicle = require('../models/Vehicle');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildFilter } = require('../utils/helpers');

exports.createFuelLog = async (data, companyId) => {
  const vehicle = await Vehicle.findOne({ _id: data.vehicle, company: companyId });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return FuelLog.create({ ...data, company: companyId });
};

exports.getFuelLogById = async (id, companyId) => {
  const log = await FuelLog.findOne({ _id: id, company: companyId }).populate('vehicle driver trip');
  if (!log) throw new ApiError(404, 'Fuel log not found');
  return log;
};

exports.listFuelLogs = async (query, companyId) => {
  const { page, limit, sort, startDate, endDate, ...filters } = query;
  const filter = buildFilter(filters);
  filter.company = companyId;

  if (startDate || endDate) {
    filter.fuelDate = {};
    if (startDate) filter.fuelDate.$gte = new Date(startDate);
    if (endDate) filter.fuelDate.$lte = new Date(endDate);
  }

  const options = { ...buildPagination(page, limit), sort: buildSort(sort) };
  const [logs, total] = await Promise.all([
    FuelLog.find(filter).populate('vehicle driver').skip(options.skip).limit(options.limit).sort(options.sort),
    FuelLog.countDocuments(filter),
  ]);

  return {
    logs,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.ceil(total / options.limit) },
  };
};

exports.getFuelStats = async (companyId, startDate, endDate) => {
  const totalCost = await FuelLog.getTotalCostByCompany(companyId, startDate, endDate);

  const byFuelType = await FuelLog.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    { $group: { _id: '$fuelType', totalCost: { $sum: '$fuelCost' }, totalQuantity: { $sum: '$fuelQuantity' } } },
    { $sort: { totalCost: -1 } },
  ]);

  const monthlyTrend = await FuelLog.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$fuelDate' } },
        totalCost: { $sum: '$fuelCost' },
        totalQuantity: { $sum: '$fuelQuantity' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ]);

  return {
    totalCost: totalCost[0]?.totalCost || 0,
    totalQuantity: totalCost[0]?.totalQuantity || 0,
    byFuelType,
    monthlyTrend,
  };
};
