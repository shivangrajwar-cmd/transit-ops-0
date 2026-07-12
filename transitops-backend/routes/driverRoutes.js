// ══════════════════════════════════════════════════════════════
// TransitOps – Driver Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/driverController');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const v = require('../validators/driverValidator');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/expiring-licenses', ctrl.getExpiringLicenses);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', authorize('fleet_manager', 'admin'), validate(v.createDriver), ctrl.create);
router.put('/:id', authorize('fleet_manager', 'admin'), validate(v.updateDriver), ctrl.update);
router.put('/:id/status', authorize('fleet_manager', 'admin'), validate(v.updateStatus), ctrl.updateStatus);
router.put('/:id/safety-score', authorize('fleet_manager', 'safety_officer', 'admin'), validate(v.updateSafetyScore), ctrl.updateSafetyScore);
router.delete('/:id', authorize('fleet_manager', 'admin'), ctrl.remove);

module.exports = router;
