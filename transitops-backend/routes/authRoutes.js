// ══════════════════════════════════════════════════════════════
// TransitOps – Auth Routes
// ══════════════════════════════════════════════════════════════

const router = require('express').Router();
const ctrl = require('../controllers/authController');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth');
const v = require('../validators/authValidator');

router.post('/register', validate(v.register), ctrl.register);
router.post('/login', validate(v.login), ctrl.login);
router.post('/refresh-token', validate(v.refreshToken), ctrl.refreshToken);
router.post('/logout', protect, ctrl.logout);
router.post('/forgot-password', validate(v.forgotPassword), ctrl.forgotPassword);
router.post('/reset-password', validate(v.resetPassword), ctrl.resetPassword);
router.get('/profile', protect, ctrl.getProfile);
router.put('/profile', protect, validate(v.updateProfile), ctrl.updateProfile);
router.put('/change-password', protect, validate(v.changePassword), ctrl.changePassword);

module.exports = router;
