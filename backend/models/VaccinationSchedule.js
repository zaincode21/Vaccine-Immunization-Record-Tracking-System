const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const VaccinationSchedule = sequelize.define('VaccinationSchedule', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  vaccineId: { type: DataTypes.UUID, allowNull: false, references: { model: 'vaccines', key: 'id' } },
  doseNumber: { type: DataTypes.INTEGER, allowNull: false },
  recommendedAgeWeeks: { type: DataTypes.INTEGER },
  intervalFromPreviousDays: { type: DataTypes.INTEGER },
  notes: { type: DataTypes.TEXT },
}, { tableName: 'vaccination_schedules', timestamps: true });

module.exports = VaccinationSchedule;
