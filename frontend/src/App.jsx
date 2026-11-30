import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PatientList from './pages/patients/PatientList';
import PatientForm from './pages/patients/PatientForm';
import PatientDetails from './pages/patients/PatientDetails';
import VaccineList from './pages/vaccines/VaccineList';
import RecordList from './pages/records/RecordList';
import RecordForm from './pages/records/RecordForm';
import DoseTracking from './pages/tracking/DoseTracking';
import AppointmentList from './pages/appointments/AppointmentList';
import Reports from './pages/reports/Reports';
import UserList from './pages/users/UserList';
import Settings from './pages/Settings';
import ButtonColors from './pages/ButtonColors';

const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route element={<ProtectedRoute />}>
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/patients" element={<PatientList />} />
        <Route path="/patients/new" element={<PatientForm />} />
        <Route path="/patients/:id" element={<PatientDetails />} />
        <Route path="/patients/:id/edit" element={<PatientForm />} />
        <Route path="/vaccines" element={<VaccineList />} />
        <Route path="/records" element={<RecordList />} />
        <Route path="/records/new" element={<RecordForm />} />
        <Route path="/tracking" element={<DoseTracking />} />
        <Route path="/appointments" element={<AppointmentList />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/users" element={<UserList />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/buttons" element={<ButtonColors />} />
      </Route>
    </Route>
  </Routes>
);

export default App;
