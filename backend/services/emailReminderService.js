const nodemailer = require('nodemailer');
const { Op } = require('sequelize');
const { Appointment, Patient, Vaccine } = require('../models');

let reminderTimer;
let running = false;

const dateInAppTimezone = (date) => {
  const timezone = process.env.APP_TIMEZONE || 'Africa/Bujumbura';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${part.year}-${part.month}-${part.day}`;
};

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));

const getTransport = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const from = process.env.SMTP_FROM;
  if (!host || !from) return null;

  const auth = process.env.SMTP_USER
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD || '' }
    : undefined;
  const secure = process.env.SMTP_SECURE === 'true';
  return {
    from,
    transport: nodemailer.createTransport({
      host,
      port,
      secure,
      requireTLS: !secure && port === 587,
      ...(auth ? { auth } : {}),
    }),
  };
};

const addOneCalendarMonth = (isoDate) => {
  const [year, month, day] = isoDate.split('-').map(Number);
  const firstOfTargetMonth = new Date(Date.UTC(year, month, 1));
  const lastDayOfTargetMonth = new Date(Date.UTC(
    firstOfTargetMonth.getUTCFullYear(),
    firstOfTargetMonth.getUTCMonth() + 1,
    0,
  )).getUTCDate();
  const targetDay = Math.min(day, lastDayOfTargetMonth);
  return `${firstOfTargetMonth.getUTCFullYear()}-${String(firstOfTargetMonth.getUTCMonth() + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
};

const sendOneMonthReminders = async () => {
  if (running) return;
  const mail = getTransport();
  if (!mail) return;
  running = true;
  try {
    const today = dateInAppTimezone(new Date());
    const oneMonthFromToday = addOneCalendarMonth(today);
    const appointments = await Appointment.findAll({
      where: {
        // Send when the appointment enters the next-month window. This also
        // catches appointments if the backend was offline on the first day.
        scheduledDate: { [Op.between]: [today, oneMonthFromToday] },
        status: 'scheduled',
        reminderSentAt: { [Op.is]: null },
      },
      include: [
        { model: Patient, as: 'patient', attributes: ['firstName', 'lastName', 'guardianName', 'guardianEmail'] },
        { model: Vaccine, as: 'vaccine', attributes: ['name'] },
      ],
    });

    for (const appointment of appointments) {
      const guardianEmail = appointment.patient?.guardianEmail;
      if (!guardianEmail) continue;
      const childName = `${appointment.patient.firstName} ${appointment.patient.lastName}`;
      const vaccineName = appointment.vaccine?.name || 'vaccine';
      const dateLabel = appointment.scheduledDate;
      const greetingName = appointment.patient.guardianName || 'Parent or guardian';
      const text = `Dear ${greetingName},\n\nVaccine appointment reminder for ${childName}:\nVaccine: ${vaccineName}\nDose: ${appointment.doseNumber}\nAppointment date: ${dateLabel}\nLocation: Kimironko Health Centre\n\nPlease contact the health centre if you need to change the appointment.`;
      const html = `<p>Dear ${escapeHtml(greetingName)},</p><p>Vaccine appointment reminder for <strong>${escapeHtml(childName)}</strong>:</p><ul><li>Vaccine: <strong>${escapeHtml(vaccineName)}</strong></li><li>Dose: <strong>${appointment.doseNumber}</strong></li><li>Appointment date: <strong>${escapeHtml(dateLabel)}</strong></li><li>Location: Kimironko Health Centre</li></ul><p>Please contact the health centre if you need to change the appointment.</p>`;

      try {
        await mail.transport.sendMail({
          from: mail.from,
          to: guardianEmail,
          subject: `${vaccineName} appointment reminder for ${childName}`,
          text,
          html,
        });
        await appointment.update({ reminderSentAt: new Date() });
        console.log(`Appointment reminder sent for appointment ${appointment.id}`);
      } catch (error) {
        console.error(`Appointment reminder failed for appointment ${appointment.id}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Appointment reminder scan failed:', error.message);
  } finally {
    running = false;
  }
};

/** Notify the guardian as soon as a dose is recorded, with the next scheduled vaccine. */
const sendNextVaccineNotification = async ({ patientId, vaccineId, doseNumber, vaccinationDate }) => {
  try {
    const mail = getTransport();
    if (!mail) return;
    const patient = await Patient.findByPk(patientId, {
      attributes: ['firstName', 'lastName', 'guardianName', 'guardianEmail'],
    });
    if (!patient?.guardianEmail) return;

    const givenVaccine = await Vaccine.findByPk(vaccineId, { attributes: ['name'] });
    const nextAppointment = await Appointment.findOne({
      where: { patientId, status: 'scheduled' },
      include: [{ model: Vaccine, as: 'vaccine', attributes: ['name'] }],
      order: [['scheduledDate', 'ASC']],
    });
    const childName = `${patient.firstName} ${patient.lastName}`;
    const greetingName = patient.guardianName || 'Parent or guardian';
    const nextVaccineName = nextAppointment?.vaccine?.name || 'a vaccine';
    const nextDetails = nextAppointment
      ? `Next vaccine to receive: ${nextVaccineName}. Dose: ${nextAppointment.doseNumber}. Appointment date: ${nextAppointment.scheduledDate}.`
      : '';
    const noNextDoseText = `Thank you for bringing ${childName} for vaccination. ${childName} received ${givenVaccine?.name || 'a vaccine'}, dose ${doseNumber}, on ${vaccinationDate}.`;
    const noNextDoseHtml = `<p>Thank you for bringing <strong>${escapeHtml(childName)}</strong> for vaccination. <strong>${escapeHtml(childName)}</strong> received <strong>${escapeHtml(givenVaccine?.name || 'a vaccine')}</strong>, dose ${Number(doseNumber)}, on <strong>${escapeHtml(vaccinationDate)}</strong>.</p>`;
    const text = `Dear ${greetingName},\n\n${nextAppointment
      ? `${childName} received ${givenVaccine?.name || 'a vaccine'}, dose ${doseNumber}, on ${vaccinationDate}. ${nextDetails}`
      : noNextDoseText}\n\nKimironko Health Centre`;
    const html = `<p>Dear ${escapeHtml(greetingName)},</p>${nextAppointment
      ? `<p><strong>${escapeHtml(childName)}</strong> received <strong>${escapeHtml(givenVaccine?.name || 'a vaccine')}</strong>, dose ${Number(doseNumber)}, on <strong>${escapeHtml(vaccinationDate)}</strong>.</p><p>${escapeHtml(nextDetails)}</p>`
      : noNextDoseHtml}<p>Kimironko Health Centre</p>`;
    await mail.transport.sendMail({
      from: mail.from,
      to: patient.guardianEmail,
      subject: nextAppointment
        ? `Next vaccine: ${nextVaccineName} for ${childName}`
        : `Thank you for vaccinating ${childName}`,
      text,
      html,
    });
    console.log(`Next vaccine email sent for patient ${patientId}`);
  } catch (error) {
    // Email failure must not undo a vaccination record that was saved successfully.
    console.error(`Next vaccine email failed for patient ${patientId}:`, error.message);
  }
};

const startEmailReminderService = () => {
  if (reminderTimer) return;
  if (!process.env.SMTP_HOST || !process.env.SMTP_FROM) {
    console.log('Email reminders are disabled. Configure SMTP_HOST and SMTP_FROM to enable them.');
    return;
  }
  // Scan hourly so appointment and server start times do not need to align.
  void sendOneMonthReminders();
  reminderTimer = setInterval(() => void sendOneMonthReminders(), 60 * 60 * 1000);
  reminderTimer.unref?.();
};

module.exports = { startEmailReminderService, sendOneMonthReminders, sendNextVaccineNotification };
