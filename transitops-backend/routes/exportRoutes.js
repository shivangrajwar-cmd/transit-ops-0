// ══════════════════════════════════════════════════════════════
// TransitOps – Export Routes (CSV)
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/exportController');
const { protect } = require('../middlewares/auth');

router.use(protect);

router.get('/vehicles', ctrl.vehicles);
router.get('/drivers', ctrl.drivers);
router.get('/trips', ctrl.trips);
router.get('/fuel-logs', ctrl.fuelLogs);
router.get('/expenses', ctrl.expenses);

module.exports = router;
