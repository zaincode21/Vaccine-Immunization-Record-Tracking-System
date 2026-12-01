const { Appointment, Vaccine, VaccinationSchedule } = require('../models');
const { addRecommendedAgeWeeks, addDoseInterval } = require('./scheduleDates');

const parseFirstDoseAgeDays = (recommendedAge = '') => {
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

const buildPatientSchedule = async (patient) => {
  const [vaccines, appointments] = await Promise.all([
    Vaccine.findAll({ include: [{ model: VaccinationSchedule, as: 'schedules' }], order: [['name', 'ASC']] }),
    Appointment.findAll({ where: { patientId: patient.id } }),
  ]);
  const records = patient.records ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const schedule = [];

  for (const vaccine of vaccines) {
    const vaccineRecords = records.filter((record) => record.vaccineId === vaccine.id);
    const vaccineAppointments = appointments.filter((appointment) => appointment.vaccineId === vaccine.id);
    if (!vaccine.isActive && vaccineRecords.length === 0 && vaccineAppointments.length === 0) continue;

    const doseSchedules = new Map(vaccine.schedules.map((item) => [item.doseNumber, item]));
    let previousTargetDate = null;
    for (let doseNumber = 1; doseNumber <= vaccine.numberOfDoses; doseNumber += 1) {
      const record = vaccineRecords.find((item) => Number(item.doseNumber) === doseNumber);
      const appointment = vaccineAppointments.find((item) => Number(item.doseNumber) === doseNumber);
      let targetDate = record?.vaccinationDate || appointment?.scheduledDate || null;

      if (!targetDate && doseNumber === 1) {
        const doseSchedule = doseSchedules.get(doseNumber);
        const ageDays = doseSchedule?.recommendedAgeWeeks != null
          ? null
          : parseFirstDoseAgeDays(vaccine.recommendedAge);
        if (doseSchedule?.recommendedAgeWeeks != null) {
          targetDate = addRecommendedAgeWeeks(patient.dateOfBirth, doseSchedule.recommendedAgeWeeks);
        } else if (ageDays != null) targetDate = addDoseInterval(patient.dateOfBirth, ageDays);
      } else if (!targetDate && previousTargetDate) {
        const doseSchedule = doseSchedules.get(doseNumber);
        const intervalDays = doseSchedule?.intervalFromPreviousDays || vaccine.doseIntervalDays;
        if (intervalDays > 0) targetDate = addDoseInterval(previousTargetDate, intervalDays);
      }

      let status;
      if (record) status = 'completed';
      else if (appointment?.status === 'completed') status = 'completed';
      else if (appointment?.status === 'missed') status = 'missed';
      else if (appointment?.status === 'cancelled') status = 'cancelled';
      else if (appointment) status = targetDate < today ? 'overdue' : 'scheduled';
      else if (targetDate && targetDate < today) status = 'overdue';
      else if (targetDate === today) status = 'due today';
      else if (targetDate) status = 'planned';
      else status = 'date not configured';

      schedule.push({
        id: `${vaccine.id}-${doseNumber}`,
        vaccineId: vaccine.id,
        vaccineName: vaccine.name,
        doseNumber,
        scheduledDate: targetDate,
        status,
        isAppointment: Boolean(appointment),
      });
      previousTargetDate = targetDate || previousTargetDate;
    }
  }
  return schedule.sort((a, b) => {
    const aCompleted = a.status === 'completed';
    const bCompleted = b.status === 'completed';
    if (aCompleted !== bCompleted) return aCompleted ? 1 : -1;
    if (a.scheduledDate && b.scheduledDate) {
      return aCompleted
        ? b.scheduledDate.localeCompare(a.scheduledDate)
        : a.scheduledDate.localeCompare(b.scheduledDate);
    }
    if (a.scheduledDate) return -1;
    if (b.scheduledDate) return 1;
    return a.vaccineName.localeCompare(b.vaccineName) || a.doseNumber - b.doseNumber;
  });
};

module.exports = { buildPatientSchedule };
