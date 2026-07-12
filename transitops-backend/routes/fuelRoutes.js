// ══════════════════════════════════════════════════════════════
// TransitOps – Fuel Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/fuelController');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const v = require('../validators/fuelValidator');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', authorize('fleet_manager', 'driver', 'admin'), validate(v.createFuelLog), ctrl.create);

module.exports = router;
