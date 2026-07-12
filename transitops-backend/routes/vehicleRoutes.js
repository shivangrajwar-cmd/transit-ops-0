// ══════════════════════════════════════════════════════════════
// TransitOps – Vehicle Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/vehicleController');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const v = require('../validators/vehicleValidator');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', authorize('fleet_manager', 'admin'), validate(v.createVehicle), ctrl.create);
router.put('/:id', authorize('fleet_manager', 'admin'), validate(v.updateVehicle), ctrl.update);
router.put('/:id/status', authorize('fleet_manager', 'admin'), validate(v.updateStatus), ctrl.updateStatus);
router.put('/:id/assign-driver', authorize('fleet_manager', 'admin'), validate(v.assignDriver), ctrl.assignDriver);
router.delete('/:id', authorize('fleet_manager', 'admin'), ctrl.remove);

module.exports = router;
