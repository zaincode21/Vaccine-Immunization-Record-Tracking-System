const { Op } = require('sequelize');
const { Appointment, Patient, Vaccine } = require('../models');

const include = [
  { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber', 'phone'] },
  { model: Vaccine, as: 'vaccine', attributes: ['name'] },
];

exports.getUpcoming = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const appointments = await Appointment.findAll({
      where: {
        scheduledDate: { [Op.between]: [today, nextWeek] },
        status: 'scheduled',
      },
      include,
      order: [['scheduledDate', 'ASC']],
    });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getOverdue = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await Appointment.findAll({
      where: {
        scheduledDate: { [Op.lt]: today },
        status: 'scheduled',
      },
      include,
      order: [['scheduledDate', 'ASC']],
    });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
