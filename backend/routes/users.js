const router = require('express').Router();
const c = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const auditLog = require('../middleware/auditLog');

router.use(authenticate, authorize('admin'));
router.get('/', c.getAll);
router.post('/', auditLog('CREATE_USER', 'user'), c.create);
router.put('/:id', auditLog('UPDATE_USER', 'user'), c.update);
router.delete('/:id', auditLog('DELETE_USER', 'user'), c.delete);

module.exports = router;
