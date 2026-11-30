const router = require('express').Router();
const c = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/auth');
const auditLog = require('../middleware/auditLog');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/next-dose', c.getNextDose);
router.post('/', auditLog('CREATE_APPOINTMENT', 'appointment'), c.create);
router.put('/:id', auditLog('UPDATE_APPOINTMENT', 'appointment'), c.update);
router.delete('/:id', auditLog('DELETE_APPOINTMENT', 'appointment'), c.delete);

module.exports = router;
