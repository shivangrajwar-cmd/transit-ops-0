// ══════════════════════════════════════════════════════════════
// TransitOps – Trip Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/tripController');
const validate = require('../middlewares/validate');
const { protect, authorize } = require('../middlewares/auth');
const v = require('../validators/tripValidator');

router.use(protect);

router.get('/stats', ctrl.getStats);
router.get('/', ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', authorize('fleet_manager', 'admin'), validate(v.createTrip), ctrl.create);
router.put('/:id/dispatch', authorize('fleet_manager', 'admin'), ctrl.dispatch);
router.put('/:id/complete', authorize('fleet_manager', 'admin'), validate(v.completeTrip), ctrl.complete);
router.put('/:id/cancel', authorize('fleet_manager', 'admin'), validate(v.cancelTrip), ctrl.cancel);

module.exports = router;
