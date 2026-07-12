// ══════════════════════════════════════════════════════════════
// TransitOps – Maintenance Service
// ══════════════════════════════════════════════════════════════

const Maintenance = require('../models/Maintenance');
const Vehicle = require('../models/Vehicle');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildFilter } = require('../utils/helpers');

exports.createMaintenance = async (data, companyId) => {
  const vehicle = await Vehicle.findOne({ _id: data.vehicle, company: companyId });
  if (!vehicle) throw new ApiError(404, 'Vehicle not found');
  return Maintenance.create({ ...data, company: companyId });
};

exports.getMaintenanceById = async (id, companyId) => {
  const record = await Maintenance.findOne({ _id: id, company: companyId }).populate('vehicle');
  if (!record) throw new ApiError(404, 'Maintenance record not found');
  return record;
};

exports.listMaintenance = async (query, companyId) => {
  const { page, limit, sort, ...filters } = query;
  const filter = buildFilter(filters);
  filter.company = companyId;

  const options = { ...buildPagination(page, limit), sort: buildSort(sort) };
  const [records, total] = await Promise.all([
    Maintenance.find(filter).populate('vehicle').skip(options.skip).limit(options.limit).sort(options.sort),
    Maintenance.countDocuments(filter),
  ]);

  return {
    records,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.ceil(total / options.limit) },
  };
};

exports.completeMaintenance = async (id, data, companyId) => {
  const record = await Maintenance.findOne({ _id: id, company: companyId });
  if (!record) throw new ApiError(404, 'Maintenance record not found');
  if (record.status === 'completed') throw new ApiError(400, 'Already completed');

  record.endDate = data.endDate || new Date();
  record.cost = data.cost;
  if (data.notes) record.notes = data.notes;
  record.status = 'completed';
  await record.save();
  return record;
};

exports.getUpcoming = async (companyId, days = 30) => {
  return Maintenance.findUpcoming(companyId, days);
};

exports.getOverdue = async (companyId) => {
  return Maintenance.findOverdue(companyId);
};

exports.getMaintenanceStats = async (companyId) => {
  const [stats] = await Maintenance.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    {
      $group: {
        _id: { type: '$maintenanceType', status: '$status' },
        count: { $sum: 1 },
        totalCost: { $sum: '$cost' },
      },
    },
  ]);
  const pending = await Maintenance.countDocuments({ company: companyId, status: 'pending' });
  return { byType: stats || [], pending };
};
