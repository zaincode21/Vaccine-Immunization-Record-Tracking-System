const { Op, fn, col, literal } = require('sequelize');
const { Patient, Vaccine, VaccinationRecord, Appointment, User, AuditLog } = require('../models');

exports.getDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const [totalPatients, totalVaccines, totalRecords, upcomingDoses, overdueDoses, totalWorkers] =
      await Promise.all([
        Patient.count(),
        Vaccine.count({ where: { isActive: true } }),
        VaccinationRecord.count(),
        Appointment.count({ where: { scheduledDate: { [Op.between]: [today, nextWeek] }, status: 'scheduled' } }),
        Appointment.count({ where: { scheduledDate: { [Op.lt]: today }, status: 'scheduled' } }),
        User.count({ where: { role: 'healthcare_worker', isActive: true } }),
      ]);

    const monthlyTrend = await VaccinationRecord.findAll({
      attributes: [
        [fn('TO_CHAR', fn('DATE_TRUNC', 'month', col('vaccinationDate')), 'Mon YYYY'), 'month'],
        [fn('COUNT', col('id')), 'count'],
      ],
      where: { vaccinationDate: { [Op.gte]: literal("NOW() - INTERVAL '6 months'") } },
      group: [fn('DATE_TRUNC', 'month', col('vaccinationDate'))],
      order: [[fn('DATE_TRUNC', 'month', col('vaccinationDate')), 'ASC']],
      raw: true,
    });

    const recentActivity = await VaccinationRecord.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber'] },
        { model: Vaccine, as: 'vaccine', attributes: ['name'] },
        { model: User, as: 'administeredBy', attributes: ['firstName', 'lastName'] },
      ],
    });

    const upcomingAppointments = await Appointment.findAll({
      where: { scheduledDate: { [Op.between]: [today, nextWeek] }, status: 'scheduled' },
      limit: 5,
      order: [['scheduledDate', 'ASC']],
      include: [
        { model: Patient, as: 'patient', attributes: ['firstName', 'lastName'] },
        { model: Vaccine, as: 'vaccine', attributes: ['name'] },
      ],
    });

    res.json({
      stats: { totalPatients, totalVaccines, totalRecords, upcomingDoses, overdueDoses, totalWorkers },
      monthlyTrend,
      recentActivity,
      upcomingAppointments,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getVaccinations = async (req, res) => {
  try {
    const { startDate, endDate, vaccineId } = req.query;
    const where = {};
    if (startDate && endDate) where.vaccinationDate = { [Op.between]: [startDate, endDate] };
    if (vaccineId) where.vaccineId = vaccineId;

    const records = await VaccinationRecord.findAll({
      where,
      include: [
        { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'patientNumber'] },
        { model: Vaccine, as: 'vaccine', attributes: ['name', 'diseasePrevented'] },
        { model: User, as: 'administeredBy', attributes: ['firstName', 'lastName'] },
      ],
      order: [['vaccinationDate', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getPatients = async (req, res) => {
  try {
    const patients = await Patient.findAll({ order: [['createdAt', 'DESC']] });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.findAll({
      limit: 100,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'user', attributes: ['firstName', 'lastName', 'email'] }],
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
