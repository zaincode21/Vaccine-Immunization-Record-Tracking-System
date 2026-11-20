const { body, validationResult } = require('express-validator');
const { Appointment, Patient, Vaccine } = require('../models');

const include = [
  { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber', 'phone'] },
  { model: Vaccine, as: 'vaccine', attributes: ['name'] },
];

exports.getAll = async (req, res) => {
  try {
    const { status, date, vaccineId } = req.query;
    const where = {};
    if (status) where.status = status;
    if (date) where.scheduledDate = date;
    if (vaccineId) where.vaccineId = vaccineId;

    const appointments = await Appointment.findAll({
      where,
      include,
      order: [['scheduledDate', 'ASC']],
    });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.create = [
  body('patientId').notEmpty().withMessage('Patient required'),
  body('vaccineId').notEmpty().withMessage('Vaccine required'),
  body('doseNumber').isInt({ min: 1 }).withMessage('Valid dose number required'),
  body('scheduledDate').isDate().withMessage('Valid scheduled date required'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const appt = await Appointment.create(req.body);
      const full = await Appointment.findByPk(appt.id, { include });
      res.status(201).json(full);
    } catch (err) {
      res.status(500).json({ message: 'Server error', error: err.message });
    }
  },
];

exports.update = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    await appt.update(req.body);
    const full = await Appointment.findByPk(appt.id, { include });
    res.json(full);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const appt = await Appointment.findByPk(req.params.id);
    if (!appt) return res.status(404).json({ message: 'Appointment not found' });
    await appt.destroy();
    res.json({ message: 'Appointment deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
