const { AuditLog } = require('../models');

const auditLog = (action, entity) => async (req, res, next) => {
  res.on('finish', async () => {
    if (res.statusCode < 400 && req.user) {
      await AuditLog.create({
        userId: req.user.id,
        action,
        entity,
        entityId: req.params.id || res.locals.entityId || null,
        details: JSON.stringify({ method: req.method, path: req.path }),
        ipAddress: req.ip,
      }).catch(() => {});
    }
  });
  next();
};

module.exports = auditLog;
