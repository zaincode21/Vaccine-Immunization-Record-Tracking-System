const bcrypt = require('bcryptjs');
const { sequelize, User, Vaccine, Patient, Appointment, VaccinationRecord, VaccinationSchedule } = require('../models');

const seed = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database synced');

    // Seed admin
    const existing = await User.findOne({ where: { email: 'admin@kimironko.rw' } });
    if (!existing) {
      const hashed = await bcrypt.hash('Admin@1234', 12);
      await User.create({
        firstName: 'System',
        lastName: 'Administrator',
        email: 'admin@kimironko.rw',
        password: hashed,
        role: 'admin',
        isActive: true,
      });
      console.log('Admin seeded: admin@kimironko.rw / Admin@1234');
    } else {
      console.log('Admin already exists');
    }

    // Seed sample vaccines (WHO EPI schedule vaccines)
    const vaccines = [
      { name: 'BCG', description: 'Bacillus Calmette-Guérin vaccine', diseasePrevented: 'Tuberculosis', numberOfDoses: 1, doseIntervalDays: 0, recommendedAge: 'At birth' },
      { name: 'OPV', description: 'Oral Polio Vaccine', diseasePrevented: 'Poliomyelitis', numberOfDoses: 4, doseIntervalDays: 28, recommendedAge: 'Birth, 6, 10, 14 weeks' },
      { name: 'DTP-HepB-Hib', description: 'Pentavalent vaccine', diseasePrevented: 'Diphtheria, Tetanus, Pertussis, Hepatitis B, Hib', numberOfDoses: 3, doseIntervalDays: 28, recommendedAge: '6, 10, 14 weeks' },
      { name: 'PCV', description: 'Pneumococcal Conjugate Vaccine', diseasePrevented: 'Pneumococcal disease', numberOfDoses: 3, doseIntervalDays: 28, recommendedAge: '6, 10, 14 weeks' },
      { name: 'Rotavirus', description: 'Rotavirus vaccine', diseasePrevented: 'Rotavirus diarrhea', numberOfDoses: 2, doseIntervalDays: 28, recommendedAge: '6, 10 weeks' },
      { name: 'MR', description: 'Measles-Rubella vaccine', diseasePrevented: 'Measles and Rubella', numberOfDoses: 2, doseIntervalDays: 180, recommendedAge: '9 months, 15 months' },
      { name: 'Yellow Fever', description: 'Yellow Fever vaccine', diseasePrevented: 'Yellow Fever', numberOfDoses: 1, doseIntervalDays: 0, recommendedAge: '9 months' },
      { name: 'HPV', description: 'Human Papillomavirus vaccine', diseasePrevented: 'Cervical cancer', numberOfDoses: 2, doseIntervalDays: 180, recommendedAge: '12-15 years (girls)' },
    ];

    for (const v of vaccines) {
      await Vaccine.findOrCreate({ where: { name: v.name }, defaults: v });
    }
    console.log('Vaccines seeded');

    // Seed a demo care team. Password for these local demo accounts is Demo@1234.
    const workerPassword = await bcrypt.hash('Demo@1234', 12);
    const workers = [];
    for (const details of [
      { firstName: 'Aline', lastName: 'Uwase', email: 'aline.uwase@kimironko.rw' },
      { firstName: 'Jean', lastName: 'Ndayishimiye', email: 'jean.ndayishimiye@kimironko.rw' },
      { firstName: 'Marie', lastName: 'Iradukunda', email: 'marie.iradukunda@kimironko.rw' },
    ]) {
      const [worker] = await User.findOrCreate({
        where: { email: details.email },
        defaults: { ...details, password: workerPassword, role: 'healthcare_worker', isActive: true },
      });
      workers.push(worker);
    }
    console.log('Healthcare workers seeded');

    const people = [
      ['VCN-1001', 'Amani', 'Niyonzima', '2025-11-19', 'male', 'Chantal Niyonzima', '+250788100101', 'Kimironko, Gasabo'],
      ['VCN-1002', 'Keza', 'Mukamana', '2025-08-03', 'female', 'Eric Mukamana', '+250788100102', 'Kibagabaga, Gasabo'],
      ['VCN-1003', 'Ishimwe', 'Habimana', '2025-04-22', 'male', 'Alice Habimana', '+250788100103', 'Nyagatovu, Gasabo'],
      ['VCN-1004', 'Imani', 'Uwimana', '2024-12-10', 'female', 'Patrick Uwimana', '+250788100104', 'Kimironko, Gasabo'],
      ['VCN-1005', 'Mugisha', 'Jean Claude', '2024-06-15', 'male', 'Diane Mugisha', '+250788100105', 'Kibagabaga, Gasabo'],
      ['VCN-1006', 'Ineza', 'Uwera', '2023-10-01', 'female', 'Solange Uwera', '+250788100106', 'Remera, Gasabo'],
      ['VCN-1007', 'Nkurunziza', 'Eric', '2022-03-27', 'male', 'Odette Nkurunziza', '+250788100107', 'Kimironko, Gasabo'],
      ['VCN-1008', 'Mutesi', 'Diane', '2014-07-09', 'female', 'Diane Mutesi', '+250788100108', 'Kibagabaga, Gasabo'],
      ['VCN-1009', 'Byiringiro', 'Fabrice', '2021-01-18', 'male', 'Claudine Byiringiro', '+250788100109', 'Nyagatovu, Gasabo'],
      ['VCN-1010', 'Uwase', 'Grace', '2025-02-12', 'female', 'Emmanuel Uwase', '+250788100110', 'Remera, Gasabo'],
      ['VCN-1011', 'Munyaneza', 'David', '2020-09-05', 'male', 'Beata Munyaneza', '+250788100111', 'Kimironko, Gasabo'],
      ['VCN-1012', 'Ariane', 'Niyigena', '2018-05-30', 'female', 'Fidele Niyigena', '+250788100112', 'Kibagabaga, Gasabo'],
      ['VCN-1013', 'Tuyisenge', 'Samuel', '2024-02-14', 'male', 'Vestine Tuyisenge', '+250788100113', 'Nyagatovu, Gasabo'],
      ['VCN-1014', 'Mukamana', 'Olive', '2012-11-21', 'female', 'Olive Mukamana', '+250788100114', 'Kimironko, Gasabo'],
      ['VCN-1015', 'Habimana', 'Patrick', '2023-06-08', 'male', 'Jeannette Habimana', '+250788100115', 'Remera, Gasabo'],
      ['VCN-1016', 'Umutoni', 'Sandra', '2025-05-16', 'female', 'Samuel Umutoni', '+250788100116', 'Kibagabaga, Gasabo'],
      ['VCN-1017', 'Nsengimana', 'Peter', '2019-12-02', 'male', 'Esperance Nsengimana', '+250788100117', 'Kimironko, Gasabo'],
      ['VCN-1018', 'Munyakazi', 'Esther', '2022-08-24', 'female', 'Jean Munyakazi', '+250788100118', 'Nyagatovu, Gasabo'],
      ['VCN-1019', 'Iradukunda', 'Emmanuel', '2024-09-11', 'male', 'Agnes Iradukunda', '+250788100119', 'Remera, Gasabo'],
      ['VCN-1020', 'Uwimana', 'Chantal', '2016-04-19', 'female', 'Chantal Uwimana', '+250788100120', 'Kibagabaga, Gasabo'],
    ];
    const patients = [];
    for (const [patientNumber, firstName, lastName, dateOfBirth, gender, guardianName, phone, address] of people) {
      const [patient] = await Patient.findOrCreate({
        where: { patientNumber }, defaults: { patientNumber, firstName, lastName, dateOfBirth, gender, guardianName, phone, address },
      });
      patients.push(patient);
    }
    console.log('20 demo patients seeded');

    // Fill the dose schedule for every vaccine, with age/interval guidance where applicable.
    const scheduleAges = { BCG: [0], OPV: [0, 6, 10, 14], 'DTP-HepB-Hib': [6, 10, 14], PCV: [6, 10, 14], Rotavirus: [6, 10], MR: [39, 65], 'Yellow Fever': [39], HPV: [624, 624] };
    for (const vaccine of await Vaccine.findAll()) {
      const ages = scheduleAges[vaccine.name] || [];
      for (let doseNumber = 1; doseNumber <= vaccine.numberOfDoses; doseNumber += 1) {
        await VaccinationSchedule.findOrCreate({
          where: { vaccineId: vaccine.id, doseNumber },
          defaults: { vaccineId: vaccine.id, doseNumber, recommendedAgeWeeks: ages[doseNumber - 1] ?? null, intervalFromPreviousDays: doseNumber === 1 ? 0 : vaccine.doseIntervalDays },
        });
      }
    }
    console.log('Vaccination schedules seeded');

    const vaccineByName = Object.fromEntries((await Vaccine.findAll()).map((v) => [v.name, v]));
    const today = new Date();
    const dateOffset = (days) => {
      const date = new Date(today);
      date.setDate(date.getDate() + days);
      return date.toISOString().slice(0, 10);
    };
    // Seed completed immunizations for the youngest children and a mix of appointment states.
    for (let i = 0; i < 10; i += 1) {
      const patient = patients[i];
      const vaccine = vaccineByName[['BCG', 'OPV', 'DTP-HepB-Hib', 'PCV', 'Rotavirus'][i % 5]];
      const vaccinationDate = dateOffset(-30 - i * 12);
      const record = await VaccinationRecord.findOne({ where: { patientId: patient.id, vaccineId: vaccine.id, doseNumber: 1 } });
      if (!record) {
        await VaccinationRecord.create({ patientId: patient.id, vaccineId: vaccine.id, administeredById: workers[i % workers.length].id, doseNumber: 1, vaccinationDate, batchNumber: `DEMO-${vaccine.name.replace(/[^A-Z0-9]/gi, '').toUpperCase()}-${100 + i}`, nextDoseDate: vaccine.numberOfDoses > 1 ? dateOffset(14 + i) : null, notes: 'Demo seed record' });
      }
      if (vaccine.numberOfDoses > 1) {
        const scheduledDate = dateOffset(i % 3 === 0 ? -2 : 3 + i * 2);
        const status = i % 3 === 0 ? 'missed' : 'scheduled';
        const appointment = await Appointment.findOne({ where: { patientId: patient.id, vaccineId: vaccine.id, doseNumber: 2 } });
        if (!appointment) await Appointment.create({ patientId: patient.id, vaccineId: vaccine.id, doseNumber: 2, scheduledDate, status, notes: 'Follow-up dose' });
      }
    }
    const extraAppointments = [
      [10, 'MR', 1, 7, 'scheduled'], [11, 'HPV', 1, 10, 'scheduled'], [12, 'DTP-HepB-Hib', 2, 1, 'scheduled'],
      [13, 'MR', 2, -5, 'missed'], [14, 'PCV', 3, 2, 'scheduled'], [15, 'BCG', 1, -15, 'completed'],
      [16, 'OPV', 3, 5, 'scheduled'], [17, 'Yellow Fever', 1, -1, 'cancelled'], [18, 'Rotavirus', 2, 12, 'scheduled'],
      [19, 'HPV', 2, 20, 'scheduled'],
    ];
    for (const [patientIndex, vaccineName, doseNumber, dayOffset, status] of extraAppointments) {
      const data = { patientId: patients[patientIndex].id, vaccineId: vaccineByName[vaccineName].id, doseNumber, scheduledDate: dateOffset(dayOffset), status };
      const existingAppointment = await Appointment.findOne({ where: { ...data } });
      if (!existingAppointment) await Appointment.create({ ...data, notes: 'Demo seed appointment' });
    }
    console.log('Demo vaccination records and appointments seeded');

    console.log('\n✅ Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exit(1);
  }
};

seed();
