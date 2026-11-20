const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vaccine = sequelize.define('Vaccine', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  diseasePrevented: { type: DataTypes.STRING, allowNull: false },
  numberOfDoses: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
  doseIntervalDays: { type: DataTypes.INTEGER, defaultValue: 0 },
  recommendedAge: { type: DataTypes.STRING },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'vaccines', timestamps: true });

module.exports = Vaccine;
