const router = require('express').Router();
const c = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');
const auditLog = require('../middleware/auditLog');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.post('/', auditLog('CREATE_PATIENT', 'patient'), c.create);
router.put('/:id', auditLog('UPDATE_PATIENT', 'patient'), c.update);
router.delete('/:id', authorize('admin'), auditLog('DELETE_PATIENT', 'patient'), c.delete);

module.exports = router;
