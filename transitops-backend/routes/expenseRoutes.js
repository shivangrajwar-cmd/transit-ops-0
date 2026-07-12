// ══════════════════════════════════════════════════════════════
// TransitOps – Expense Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/expenseController');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const v = require('../validators/expenseValidator');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', authorize('fleet_manager', 'financial_analyst', 'admin'), validate(v.createExpense), ctrl.create);

module.exports = router;
