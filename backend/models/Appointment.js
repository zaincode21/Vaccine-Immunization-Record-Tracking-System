const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  patientId: { type: DataTypes.UUID, allowNull: false, references: { model: 'patients', key: 'id' } },
  vaccineId: { type: DataTypes.UUID, allowNull: false, references: { model: 'vaccines', key: 'id' } },
  doseNumber: { type: DataTypes.INTEGER, allowNull: false },
  scheduledDate: { type: DataTypes.DATEONLY, allowNull: false },
  status: { type: DataTypes.ENUM('scheduled', 'completed', 'missed', 'cancelled'), defaultValue: 'scheduled' },
  notes: { type: DataTypes.TEXT },
  reminderSentAt: { type: DataTypes.DATE },
}, { tableName: 'appointments', timestamps: true });

module.exports = Appointment;
