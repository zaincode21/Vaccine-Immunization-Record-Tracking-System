# VCN — Vaccine Immunization Record System
### Kimironko Health Centre

A full-stack web application for managing patient vaccination records, appointments, and dose tracking.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS, React Router v7 |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (via Sequelize ORM) |
| Auth | JWT (JSON Web Tokens) |

---

## Prerequisites

Make sure the following are installed on your machine before proceeding:

- **Node.js** v18 or higher — https://nodejs.org
- **npm** v9 or higher (comes with Node.js)
- **PostgreSQL** v14 or higher — https://www.postgresql.org/download

Verify your installations:
```bash
node -v
npm -v
psql --version
```

---

## Project Structure

```
VCN/
├── backend/       # Express API server
└── frontend/      # React + Vite client
```

---

## Step 1 — Set Up the Database

Open your PostgreSQL shell (or pgAdmin) and create the database:

```sql
CREATE DATABASE vcn_db;
```

If your PostgreSQL user or password is different from the defaults, note them for the next step.

---

## Step 2 — Configure the Backend

Copy `backend/.env.example` to `backend/.env`, then update the values to match your PostgreSQL and email setup:

```bash
cp backend/.env.example backend/.env
```

> Change `DB_USER` and `DB_PASSWORD` to match your local PostgreSQL credentials.

To enable vaccine emails, configure the SMTP values above with your email provider and add a **Parent or guardian email** to each patient. After any vaccination is recorded, the backend emails the guardian with the dose given and the next scheduled vaccine or dose and date. It also sends a reminder when an appointment enters the next-month window; the appointment must still have status `scheduled`.

---

## Step 3 — Install Dependencies

Open two terminals — one for the backend, one for the frontend.

**Backend:**
```bash
cd VCN/backend
npm install
```

**Frontend:**
```bash
cd VCN/frontend
npm install
```

---

## Step 4 — Seed the Database

This creates all the tables and populates them with:
- An admin account and 3 demo healthcare worker accounts
- 8 standard WHO EPI schedule vaccines and their dose schedules
- 20 demo patients, sample vaccination records, and appointments with scheduled, completed, missed, and cancelled statuses

```bash
cd VCN/backend
npm run seed
```

Expected output:
```
Database synced
Admin seeded: admin@kimironko.rw / Admin@1234
Vaccines seeded
Healthcare workers seeded
20 demo patients seeded
Vaccination schedules seeded
Demo vaccination records and appointments seeded

✅ Seeding complete!
```

---

## Step 5 — Run the Application

**Start the backend** (from `VCN/backend`):
```bash
npm run dev
```
The API will be available at: `http://localhost:5000`

**Start the frontend** (from `VCN/frontend`):
```bash
npm run dev
```
The app will be available at: `http://localhost:5173`

---

## Step 6 — Log In

Open your browser and go to `http://localhost:5173`

Use the seeded admin credentials:

| Field | Value |
|-------|-------|
| Email | `admin@kimironko.rw` |
| Password | `Admin@1234` |

Demo healthcare worker accounts use `aline.uwase@kimironko.rw`, `jean.ndayishimiye@kimironko.rw`, or `marie.iradukunda@kimironko.rw`; each uses password `Demo@1234`.

> It is strongly recommended to change the admin password after your first login via **Settings**.

---

## Available Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Overview stats, monthly vaccination chart, recent activity |
| **Patients** | Register, search, view, edit, and delete patients |
| **Vaccines** | Manage vaccine catalog (admin only: add/edit/delete/toggle) |
| **Vaccination Records** | Record vaccinations, filter by patient |
| **Dose Tracking** | View upcoming doses (next 7 days) and overdue vaccinations |
| **Appointments** | Schedule and manage patient appointments |
| **Reports** | Export-ready vaccination and patient reports, audit log (admin) |
| **User Management** | Create and manage healthcare worker accounts (admin only) |
| **Settings** | Update your profile and change your password |

---

## User Roles

| Role | Access |
|------|--------|
| `admin` | Full access including user management, vaccine management, and audit logs |
| `healthcare_worker` | Can manage patients, record vaccinations, and view reports |

---

## API Base URL

All API endpoints are prefixed with `/api`:

```
http://localhost:5000/api
```

Key endpoints:
- `POST /api/auth/login`
- `GET  /api/patients`
- `GET  /api/vaccines`
- `POST /api/vaccination-records`
- `GET  /api/doses/upcoming`
- `GET  /api/doses/overdue`
- `GET  /api/appointments`
- `GET  /api/reports/dashboard`

---

## Troubleshooting

**Database connection failed**
- Ensure PostgreSQL is running: `sudo service postgresql start` (Linux) or start it from pgAdmin
- Double-check `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `backend/.env`

**Port already in use**
- Backend default is `5000`, frontend default is `5173`
- Change `PORT` in `backend/.env` if needed, and update `baseURL` in `frontend/src/api/axios.js` accordingly

**`npm install` fails**
- Try deleting `node_modules` and `package-lock.json`, then run `npm install` again

**Seed fails with "relation does not exist"**
- The seeder runs `sequelize.sync({ alter: true })` which creates tables automatically — make sure the database `vcn_db` exists and the credentials are correct
