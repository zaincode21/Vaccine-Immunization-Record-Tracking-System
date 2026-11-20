const sequelize = require('../config/database');
const User = require('./User');
const Patient = require('./Patient');
const Vaccine = require('./Vaccine');
const VaccinationRecord = require('./VaccinationRecord');
const VaccinationSchedule = require('./VaccinationSchedule');
const Appointment = require('./Appointment');
const AuditLog = require('./AuditLog');

// VaccinationRecord associations
VaccinationRecord.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });
VaccinationRecord.belongsTo(Vaccine, { foreignKey: 'vaccineId', as: 'vaccine' });
VaccinationRecord.belongsTo(User, { foreignKey: 'administeredById', as: 'administeredBy' });
Patient.hasMany(VaccinationRecord, { foreignKey: 'patientId', as: 'records' });
Vaccine.hasMany(VaccinationRecord, { foreignKey: 'vaccineId', as: 'records' });

// Appointment associations
Appointment.belongsTo(Patient, { foreignKey: 'patientId', as: 'patient' });
Appointment.belongsTo(Vaccine, { foreignKey: 'vaccineId', as: 'vaccine' });
Patient.hasMany(Appointment, { foreignKey: 'patientId', as: 'appointments' });

// VaccinationSchedule associations
VaccinationSchedule.belongsTo(Vaccine, { foreignKey: 'vaccineId', as: 'vaccine' });
Vaccine.hasMany(VaccinationSchedule, { foreignKey: 'vaccineId', as: 'schedules' });

// AuditLog associations
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = {
  sequelize,
  User,
  Patient,
  Vaccine,
  VaccinationRecord,
  VaccinationSchedule,
  Appointment,
  AuditLog,
};
