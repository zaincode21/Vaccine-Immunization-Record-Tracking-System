const { Op } = require('sequelize');
const { Appointment, Patient, Vaccine } = require('../models');
const { ensureNextDoseAppointments } = require('../services/appointmentScheduler');

const include = [
  { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber', 'phone'] },
  { model: Vaccine, as: 'vaccine', attributes: ['name'] },
];

exports.getUpcoming = async (req, res) => {
  try {
    await ensureNextDoseAppointments();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const { count, rows } = await Appointment.findAndCountAll({
      where: {
        scheduledDate: { [Op.between]: [today, nextWeek] },
        status: 'scheduled',
      },
      include,
      order: [['scheduledDate', 'ASC']],
      limit,
      offset: (page - 1) * limit,
    });
    res.json({ items: rows, total: count, page, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOverdue = async (req, res) => {
  try {
    await ensureNextDoseAppointments();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { count, rows } = await Appointment.findAndCountAll({
      where: {
        scheduledDate: { [Op.lt]: today },
        status: 'scheduled',
      },
      include,
      order: [['scheduledDate', 'ASC']],
      limit,
      offset: (page - 1) * limit,
    });
    res.json({ items: rows, total: count, page, totalPages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
