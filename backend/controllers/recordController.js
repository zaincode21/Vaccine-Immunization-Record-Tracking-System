const { body, validationResult } = require('express-validator');
const { VaccinationRecord, Patient, Vaccine, User } = require('../models');

const recordIncludes = [
  { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber'] },
  { model: Vaccine, as: 'vaccine', attributes: ['name', 'diseasePrevented'] },
  { model: User, as: 'administeredBy', attributes: ['firstName', 'lastName'] },
];

exports.getAll = async (req, res) => {
  try {
    const { patientId, page = 1, limit = 20 } = req.query;
    const where = patientId ? { patientId } : {};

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
