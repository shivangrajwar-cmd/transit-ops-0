// ══════════════════════════════════════════════════════════════
// TransitOps – Expense Controller
// ══════════════════════════════════════════════════════════════

const expenseService = require('../services/expenseService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(req.body, req.user.company);
  res.status(201).json(new ApiResponse(201, expense, 'Expense created'));
});

exports.getById = asyncHandler(async (req, res) => {
  const expense = await expenseService.getExpenseById(req.params.id, req.user.company);
  res.json(new ApiResponse(200, expense));
});

exports.list = asyncHandler(async (req, res) => {
  const result = await expenseService.listExpenses(req.query, req.user.company);
  res.json(new ApiResponse(200, result));
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await expenseService.getExpenseStats(req.user.company);
  res.json(new ApiResponse(200, stats));
});
