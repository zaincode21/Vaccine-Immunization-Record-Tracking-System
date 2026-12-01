const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

test('sends due appointment reminders to the guardian and marks them sent', async () => {
  const sentMessages = [];
  const updatedAppointments = [];
  let appointmentQuery;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Bujumbura',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const appointment = {
    id: 'appointment-test',
    scheduledDate: today,
    doseNumber: 1,
    status: 'scheduled',
    patient: {
      firstName: 'Test',
      lastName: 'Child',
      guardianName: 'Test Guardian',
      guardianEmail: 'guardian@example.com',
    },
    vaccine: { name: 'OPV' },
    async update(values) { updatedAppointments.push(values); },
  };

  const modelsPath = require.resolve('../models');
  const nodemailerPath = require.resolve('nodemailer');
  const originalModels = require.cache[modelsPath];
  const originalNodemailer = require.cache[nodemailerPath];
  require.cache[modelsPath] = {
    id: modelsPath,
    filename: modelsPath,
    loaded: true,
    exports: {
      Appointment: {
        async findAll(options) {
          appointmentQuery = options;
          return [appointment];
        },
      },
      Patient: {},
      Vaccine: {},
    },
  };
  require.cache[nodemailerPath] = {
    id: nodemailerPath,
    filename: nodemailerPath,
    loaded: true,
    exports: {
      createTransport() {
        return { async sendMail(message) { sentMessages.push(message); } };
      },
    },
  };

  const servicePath = path.resolve(__dirname, '../services/emailReminderService.js');
  delete require.cache[servicePath];
  const originalEnv = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    SMTP_FROM: process.env.SMTP_FROM,
  };
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.test.invalid',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'sender@example.com',
    SMTP_PASSWORD: 'test-password',
    SMTP_FROM: 'sender@example.com',
  });

  try {
    const { sendOneMonthReminders } = require(servicePath);
    await sendOneMonthReminders();

    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].to, 'guardian@example.com');
    assert.match(sentMessages[0].subject, /OPV appointment reminder/);
    assert.equal(updatedAppointments.length, 1);
    assert.ok(updatedAppointments[0].reminderSentAt instanceof Date);
    assert.ok(appointmentQuery);
  } finally {
    delete require.cache[servicePath];
    if (originalModels) require.cache[modelsPath] = originalModels;
    else delete require.cache[modelsPath];
    if (originalNodemailer) require.cache[nodemailerPath] = originalNodemailer;
    else delete require.cache[nodemailerPath];
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('does not mention a next dose when no follow-up appointment exists', async () => {
  const sentMessages = [];
  const modelsPath = require.resolve('../models');
  const nodemailerPath = require.resolve('nodemailer');
  const originalModels = require.cache[modelsPath];
  const originalNodemailer = require.cache[nodemailerPath];
  const originalEnv = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_SECURE: process.env.SMTP_SECURE,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASSWORD: process.env.SMTP_PASSWORD,
    SMTP_FROM: process.env.SMTP_FROM,
  };

  require.cache[modelsPath] = {
    id: modelsPath,
    filename: modelsPath,
    loaded: true,
    exports: {
      Patient: { async findByPk() { return { firstName: 'Test', lastName: 'Child', guardianName: 'Test Guardian', guardianEmail: 'guardian@example.com' }; } },
      Vaccine: { async findByPk() { return { name: 'OPV' }; } },
      Appointment: { async findOne() { return null; } },
    },
  };
  require.cache[nodemailerPath] = {
    id: nodemailerPath,
    filename: nodemailerPath,
    loaded: true,
    exports: {
      createTransport() {
        return { async sendMail(message) { sentMessages.push(message); } };
      },
    },
  };
  Object.assign(process.env, {
    SMTP_HOST: 'smtp.test.invalid',
    SMTP_PORT: '587',
    SMTP_SECURE: 'false',
    SMTP_USER: 'sender@example.com',
    SMTP_PASSWORD: 'test-password',
    SMTP_FROM: 'sender@example.com',
  });

  const servicePath = path.resolve(__dirname, '../services/emailReminderService.js');
  delete require.cache[servicePath];
  try {
    const { sendNextVaccineNotification } = require(servicePath);
    await sendNextVaccineNotification({ patientId: 'patient-test', vaccineId: 'vaccine-test', doseNumber: 2, vaccinationDate: '2026-12-01' });

    assert.equal(sentMessages.length, 1);
    assert.equal(sentMessages[0].subject, 'Thank you for vaccinating Test Child');
    assert.match(sentMessages[0].text, /Thank you for bringing Test Child for vaccination/);
    assert.match(sentMessages[0].text, /received OPV, dose 2/);
    assert.doesNotMatch(sentMessages[0].text, /Next vaccine|next dose|appointment date/i);
    assert.doesNotMatch(sentMessages[0].html, /Next vaccine|next dose|appointment date/i);
  } finally {
    delete require.cache[servicePath];
    if (originalModels) require.cache[modelsPath] = originalModels;
    else delete require.cache[modelsPath];
    if (originalNodemailer) require.cache[nodemailerPath] = originalNodemailer;
    else delete require.cache[nodemailerPath];
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
