const { body, validationResult } = require('express-validator');
const { Appointment, VaccinationRecord, VaccinationSchedule, Patient, Vaccine } = require('../models');

const include = [
  { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber', 'phone'] },
  { model: Vaccine, as: 'vaccine', attributes: ['name'] },
];

const firstDoseAgeDays = (recommendedAge = '') => {
  if (/\b(at\s+)?birth\b/i.test(recommendedAge)) return 0;
  const match = String(recommendedAge).match(/(\d+(?:\.\d+)?)\s*(days?|weeks?|months?|years?)/i);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  if (unit.startsWith('week')) return Math.round(amount * 7);
  if (unit.startsWith('month')) return Math.round(amount * 30.4375);
  if (unit.startsWith('year')) return Math.round(amount * 365.25);
  return Math.round(amount);
};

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

exports.getNextDose = async (req, res) => {
  try {
    const { patientId, vaccineId } = req.query;
    if (!patientId || !vaccineId) return res.status(400).json({ message: 'Patient and vaccine are required' });
    const vaccine = await Vaccine.findByPk(vaccineId);
    if (!vaccine) return res.status(404).json({ message: 'Vaccine not found' });
    const patient = await Patient.findByPk(patientId, { attributes: ['id', 'dateOfBirth'] });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    const completedRecords = await VaccinationRecord.findAll({
      where: { patientId, vaccineId },
      attributes: ['doseNumber', 'vaccinationDate'],
      order: [['doseNumber', 'DESC']],
      limit: 1,
    });
    const doseNumber = (completedRecords[0]?.doseNumber || 0) + 1;
    const schedule = doseNumber <= vaccine.numberOfDoses
      ? await VaccinationSchedule.findOne({ where: { vaccineId, doseNumber } })
      : null;
    let recommendedDate = null;
    if (doseNumber === 1 && (schedule?.recommendedAgeWeeks != null || firstDoseAgeDays(vaccine.recommendedAge) != null)) {
      const date = new Date(`${patient.dateOfBirth}T00:00:00.000Z`);
      const ageDays = schedule?.recommendedAgeWeeks != null
        ? schedule.recommendedAgeWeeks * 7
        : firstDoseAgeDays(vaccine.recommendedAge);
      date.setUTCDate(date.getUTCDate() + ageDays);
      recommendedDate = date.toISOString().slice(0, 10);
    } else if (completedRecords[0]) {
      const intervalDays = schedule?.intervalFromPreviousDays || vaccine.doseIntervalDays;
      if (intervalDays > 0) {
        const date = new Date(`${completedRecords[0].vaccinationDate}T00:00:00.000Z`);
        date.setUTCDate(date.getUTCDate() + intervalDays);
        recommendedDate = date.toISOString().slice(0, 10);
      }
    }
    const existingAppointment = doseNumber <= vaccine.numberOfDoses
      ? await Appointment.findOne({ where: { patientId, vaccineId, doseNumber, status: 'scheduled' }, order: [['scheduledDate', 'ASC']] })
      : null;

    res.json({
      doseNumber: doseNumber <= vaccine.numberOfDoses ? doseNumber : null,
      numberOfDoses: vaccine.numberOfDoses,
      recommendedDate,
      existingAppointment: existingAppointment ? { id: existingAppointment.id, scheduledDate: existingAppointment.scheduledDate } : null,
    });
  } catch (err) {
    res.status(500).json({ message: 'Could not determine the next dose', error: err.message });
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
    const updates = { ...req.body };
    if (updates.scheduledDate && updates.scheduledDate !== appt.scheduledDate) updates.reminderSentAt = null;
    if (updates.status && updates.status !== 'scheduled') updates.reminderSentAt = appt.reminderSentAt;
    await appt.update(updates);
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
