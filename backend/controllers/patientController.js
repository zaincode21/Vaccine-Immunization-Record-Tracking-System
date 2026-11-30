const { Op } = require('sequelize');
const { body, validationResult } = require('express-validator');
const { Patient, VaccinationRecord, Vaccine, User } = require('../models');
const { ensureNextDoseAppointments } = require('../services/appointmentScheduler');
const { buildPatientSchedule } = require('../services/patientSchedule');

const generatePatientNumber = async () => {
  const count = await Patient.count();
  return `KHC-${String(count + 1).padStart(5, '0')}`;
};

const validate = [
  body('firstName').trim().notEmpty().withMessage('First name required'),
  body('lastName').trim().notEmpty().withMessage('Last name required'),
  body('dateOfBirth').isDate().withMessage('Valid date of birth required'),
  body('gender').isIn(['male', 'female']).withMessage('Gender must be male or female'),
  body('guardianEmail').optional({ nullable: true, checkFalsy: true }).isEmail().withMessage('Enter a valid guardian email'),
];

exports.getAll = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const where = search
      ? {
          [Op.or]: [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { patientNumber: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : {};

    const { count, rows } = await Patient.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']],
    });

    res.json({ total: count, page: parseInt(page), totalPages: Math.ceil(count / limit), patients: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    await ensureNextDoseAppointments(req.params.id);
    const patient = await Patient.findByPk(req.params.id, {
      include: [
        {
          model: VaccinationRecord,
          as: 'records',
          include: [
            { model: Vaccine, as: 'vaccine', attributes: ['name', 'diseasePrevented'] },
            { model: User, as: 'administeredBy', attributes: ['firstName', 'lastName'] },
          ],
          order: [['vaccinationDate', 'DESC']],
        },
      ],
    });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    const result = patient.toJSON();
    result.schedule = await buildPatientSchedule(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.create = [
  ...validate,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const patientNumber = await generatePatientNumber();
      const patient = await Patient.create({
        ...req.body,
        guardianEmail: req.body.guardianEmail?.trim() || null,
        patientNumber,
      });
      try {
        await ensureNextDoseAppointments();
      } catch (scheduleError) {
        // Patient registration should still succeed; tracking retries schedule generation.
        console.error('Could not create initial dose appointments:', scheduleError.message);
      }
      res.locals.entityId = patient.id;
      res.status(201).json(patient);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.update = [
  ...validate,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const patient = await Patient.findByPk(req.params.id);
      if (!patient) return res.status(404).json({ message: 'Patient not found' });
      const guardianEmail = req.body.guardianEmail === undefined
        ? patient.guardianEmail
        : req.body.guardianEmail?.trim() || null;
      await patient.update({ ...req.body, guardianEmail });
      res.json(patient);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.delete = async (req, res) => {
  try {
    const patient = await Patient.findByPk(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    await patient.destroy();
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
