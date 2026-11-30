const { Op } = require('sequelize');
const { body, validationResult } = require('express-validator');
const { VaccinationRecord, Appointment, VaccinationSchedule, Patient, Vaccine, User } = require('../models');
const { sendNextVaccineNotification } = require('../services/emailReminderService');

const recordIncludes = [
  { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber'] },
  { model: Vaccine, as: 'vaccine', attributes: ['name', 'diseasePrevented'] },
  { model: User, as: 'administeredBy', attributes: ['firstName', 'lastName'] },
];

exports.getAll = async (req, res) => {
  try {
    const { patientId, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (patientId) where.patientId = patientId;
    if (search?.trim()) {
      const pattern = `%${search.trim()}%`;
      where[Op.or] = [
        { '$patient.firstName$': { [Op.iLike]: pattern } },
        { '$patient.lastName$': { [Op.iLike]: pattern } },
        { '$patient.patientNumber$': { [Op.iLike]: pattern } },
        { '$vaccine.name$': { [Op.iLike]: pattern } },
        { batchNumber: { [Op.iLike]: pattern } },
      ];
    }

    const { count, rows } = await VaccinationRecord.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      include: recordIncludes,
      order: [['vaccinationDate', 'DESC']],
    });

    res.json({ total: count, page: parseInt(page), totalPages: Math.ceil(count / limit), records: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const record = await VaccinationRecord.findByPk(req.params.id, { include: recordIncludes });
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.create = [
  body('patientId').notEmpty().withMessage('Patient required'),
  body('vaccineId').notEmpty().withMessage('Vaccine required'),
  body('doseNumber').isInt({ min: 1 }).withMessage('Valid dose number required'),
  body('vaccinationDate').isDate().withMessage('Valid vaccination date required'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      // Empty HTML form fields arrive as "". PostgreSQL DATE columns require
      // NULL for an omitted optional date, not an empty string.
      const { patientId, vaccineId, doseNumber, vaccinationDate, batchNumber, nextDoseDate, notes } = req.body;
      const record = await VaccinationRecord.create({
        patientId,
        vaccineId,
        doseNumber: Number(doseNumber),
        vaccinationDate,
        batchNumber: batchNumber?.trim() || null,
        nextDoseDate: nextDoseDate || null,
        notes: notes?.trim() || null,
        administeredById: req.user.id,
      });
      // Keep the appointment register and dose tracking in sync with the
      // administered dose. Only complete a matching appointment still marked scheduled.
      const matchingAppointment = await Appointment.findOne({
        where: { patientId, vaccineId, doseNumber: Number(doseNumber), status: 'scheduled' },
        order: [['scheduledDate', 'ASC']],
      });
      if (matchingAppointment) await matchingAppointment.update({ status: 'completed' });
      const vaccine = await Vaccine.findByPk(vaccineId);
      const nextDoseNumber = Number(doseNumber) + 1;
      if (vaccine && nextDoseNumber <= vaccine.numberOfDoses) {
        const nextAppointment = await Appointment.findOne({
          where: { patientId, vaccineId, doseNumber: nextDoseNumber, status: 'scheduled' },
        });
        if (nextAppointment) {
          if (nextDoseDate && nextAppointment.notes?.startsWith('Automatically scheduled')) {
            await nextAppointment.update({ scheduledDate: nextDoseDate });
          }
        } else {
          const nextSchedule = await VaccinationSchedule.findOne({ where: { vaccineId, doseNumber: nextDoseNumber } });
          const intervalDays = nextSchedule?.intervalFromPreviousDays || vaccine.doseIntervalDays;
          let scheduledDate = nextDoseDate || null;
          if (!scheduledDate && intervalDays > 0) {
            const date = new Date(`${vaccinationDate}T00:00:00.000Z`);
            date.setUTCDate(date.getUTCDate() + intervalDays);
            scheduledDate = date.toISOString().slice(0, 10);
          }
          if (scheduledDate) {
            await Appointment.create({
              patientId,
              vaccineId,
              doseNumber: nextDoseNumber,
              scheduledDate,
              status: 'scheduled',
              notes: 'Automatically scheduled after previous dose',
            });
          }
        }
      }
      // Send the guardian the newly recorded dose and the nearest scheduled
      // follow-up vaccine. Email problems must not fail the record operation.
      await sendNextVaccineNotification({ patientId, vaccineId, doseNumber, vaccinationDate });
      res.locals.entityId = record.id;
      const full = await VaccinationRecord.findByPk(record.id, { include: recordIncludes });
      res.status(201).json(full);
    } catch (err) {
      if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({ message: err.errors?.[0]?.message || 'Patient, vaccine, or dose details are invalid' });
      }
      console.error('Failed to create vaccination record:', err);
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.update = async (req, res) => {
  try {
    const record = await VaccinationRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ message: 'Record not found' });
    await record.update(req.body);
    const full = await VaccinationRecord.findByPk(record.id, { include: recordIncludes });
    res.json(full);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const record = await VaccinationRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ message: 'Vaccination record not found' });

    const { patientId, vaccineId, doseNumber } = record;
    await record.destroy();
    // If the record was removed as a correction, reopen any matching completed
    // appointment so it can be followed up again.
    const matchingAppointment = await Appointment.findOne({
      where: { patientId, vaccineId, doseNumber, status: 'completed' },
      order: [['scheduledDate', 'DESC']],
    });
    if (matchingAppointment) await matchingAppointment.update({ status: 'scheduled' });
    res.json({ message: 'Vaccination record deleted' });
  } catch (err) {
    console.error('Failed to delete vaccination record:', err);
    res.status(500).json({ message: 'Could not delete vaccination record', error: err.message });
  }
};
