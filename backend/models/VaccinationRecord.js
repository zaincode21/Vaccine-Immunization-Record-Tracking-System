const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const VaccinationRecord = sequelize.define('VaccinationRecord', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  patientId: { type: DataTypes.UUID, allowNull: false, references: { model: 'patients', key: 'id' } },
  vaccineId: { type: DataTypes.UUID, allowNull: false, references: { model: 'vaccines', key: 'id' } },
  administeredById: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
  doseNumber: { type: DataTypes.INTEGER, allowNull: false },
  vaccinationDate: { type: DataTypes.DATEONLY, allowNull: false },
  batchNumber: { type: DataTypes.STRING },
  nextDoseDate: { type: DataTypes.DATEONLY },
  notes: { type: DataTypes.TEXT },
}, { tableName: 'vaccination_records', timestamps: true });

module.exports = VaccinationRecord;
