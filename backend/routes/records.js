const router = require('express').Router();
const c = require('../controllers/recordController');
const { authenticate } = require('../middleware/auth');
const auditLog = require('../middleware/auditLog');

router.use(authenticate);
router.get('/', c.getAll);
router.get('/:id', c.getOne);
router.post('/', auditLog('RECORD_VACCINATION', 'vaccination_record'), c.create);
router.put('/:id', auditLog('UPDATE_RECORD', 'vaccination_record'), c.update);

module.exports = router;
