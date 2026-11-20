const router = require('express').Router();
const { getUpcoming, getOverdue } = require('../controllers/doseController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/upcoming', getUpcoming);
router.get('/overdue', getOverdue);

module.exports = router;
