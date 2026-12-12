import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import MainLayout from './layout/MainLayout.jsx'
import Login from './pages/Login.jsx'
import Overview from './pages/Overview.jsx'
import Farms from './pages/Farms.jsx'
import FarmDetails from './pages/FarmDetails.jsx'
import Devices from './pages/Devices.jsx'
import DiseaseAnalytics from './pages/DiseaseAnalytics.jsx'
import IrrigationAnalytics from './pages/IrrigationAnalytics.jsx'
import Alerts from './pages/Alerts.jsx'
import Users from './pages/Users.jsx'
import Settings from './pages/Settings.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Overview />} />
        <Route path="farms" element={<Farms />} />
        <Route path="farms/:id" element={<FarmDetails />} />
        <Route path="devices" element={<Devices />} />
        <Route path="disease" element={<DiseaseAnalytics />} />
        <Route path="irrigation" element={<IrrigationAnalytics />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
