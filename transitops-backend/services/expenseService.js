// ══════════════════════════════════════════════════════════════
// TransitOps – Expense Service
// ══════════════════════════════════════════════════════════════

const Expense = require('../models/Expense');
const ApiError = require('../utils/ApiError');
const { buildPagination, buildSort, buildFilter } = require('../utils/helpers');

exports.createExpense = async (data, companyId) => {
  return Expense.create({ ...data, company: companyId });
};

exports.getExpenseById = async (id, companyId) => {
  const expense = await Expense.findOne({ _id: id, company: companyId }).populate('vehicle driver trip');
  if (!expense) throw new ApiError(404, 'Expense not found');
  return expense;
};

exports.listExpenses = async (query, companyId) => {
  const { page, limit, sort, search, startDate, endDate, ...filters } = query;
  const filter = buildFilter(filters);
  filter.company = companyId;

  if (search) {
    filter.$or = [
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (startDate || endDate) {
    filter.expenseDate = {};
    if (startDate) filter.expenseDate.$gte = new Date(startDate);
    if (endDate) filter.expenseDate.$lte = new Date(endDate);
  }

  const options = { ...buildPagination(page, limit), sort: buildSort(sort) };
  const [expenses, total] = await Promise.all([
    Expense.find(filter).populate('vehicle driver').skip(options.skip).limit(options.limit).sort(options.sort),
    Expense.countDocuments(filter),
  ]);

  return {
    expenses,
    pagination: { page: options.page, limit: options.limit, total, pages: Math.ceil(total / options.limit) },
  };
};

exports.getExpenseStats = async (companyId) => {
  const byType = await Expense.getTotalByType(companyId);
  const byVehicle = await Expense.getTotalByVehicle(companyId);

  const monthlyTrend = await Expense.aggregate([
    { $match: { company: require('mongoose').Types.ObjectId.createFromHexString(companyId) } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$expenseDate' } },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ]);

  return { byType, byVehicle, monthlyTrend };
};
