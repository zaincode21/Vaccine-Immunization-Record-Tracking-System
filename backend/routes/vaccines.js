const router = require('express').Router();
const c = require('../controllers/vaccineController');
const { authenticate, authorize } = require('../middleware/auth');
const auditLog = require('../middleware/auditLog');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.post('/', authorize('admin'), auditLog('CREATE_VACCINE', 'vaccine'), c.create);
router.put('/:id', authorize('admin'), auditLog('UPDATE_VACCINE', 'vaccine'), c.update);
router.delete('/:id', authorize('admin'), auditLog('DELETE_VACCINE', 'vaccine'), c.delete);

module.exports = router;
