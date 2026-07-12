// ══════════════════════════════════════════════════════════════
// TransitOps – Notification Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/notificationController');
const { protect } = require('../middlewares/auth');

router.use(protect);

router.get('/unread-count', ctrl.getUnreadCount);
router.get('/', ctrl.list);
router.put('/:id/read', ctrl.markAsRead);
router.put('/mark-all-read', ctrl.markAllRead);

module.exports = router;
