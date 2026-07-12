// ══════════════════════════════════════════════════════════════
// TransitOps – Maintenance Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/maintenanceController');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const v = require('../validators/maintenanceValidator');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/upcoming', ctrl.getUpcoming);
router.get('/overdue', ctrl.getOverdue);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', authorize('fleet_manager', 'admin'), validate(v.createMaintenance), ctrl.create);
router.put('/:id/complete', authorize('fleet_manager', 'admin'), validate(v.completeMaintenance), ctrl.complete);

module.exports = router;
