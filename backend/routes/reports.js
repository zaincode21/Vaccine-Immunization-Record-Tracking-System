const router = require('express').Router();
const c = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/dashboard', c.getDashboard);
router.get('/vaccinations', c.getVaccinations);
router.get('/patients', c.getPatients);
router.get('/audit-logs', authorize('admin'), c.getAuditLogs);

module.exports = router;
