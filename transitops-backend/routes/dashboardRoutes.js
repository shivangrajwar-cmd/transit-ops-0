// ══════════════════════════════════════════════════════════════
// TransitOps – Dashboard Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const { protect } = require('../middlewares/auth');

router.use(protect);

router.get('/stats', ctrl.getStats);

module.exports = router;
