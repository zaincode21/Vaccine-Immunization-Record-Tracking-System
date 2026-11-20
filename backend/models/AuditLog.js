const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID },
  action: { type: DataTypes.STRING, allowNull: false },
  entity: { type: DataTypes.STRING },
  entityId: { type: DataTypes.STRING },
  details: { type: DataTypes.TEXT },
  ipAddress: { type: DataTypes.STRING },
}, { tableName: 'audit_logs', timestamps: true });

module.exports = AuditLog;
