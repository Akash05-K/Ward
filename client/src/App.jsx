import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './components/ToastNotification'
import ProtectedRoute from './components/ProtectedRoute'

import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Announcements from './pages/Announcements'
import PublicComplaints from './pages/PublicComplaints'

import ResidentDashboard from './pages/resident/Dashboard'
import NewComplaint from './pages/resident/NewComplaint'
import ResidentComplaintDetail from './pages/resident/ComplaintDetail'

import CouncillorDashboard from './pages/councillor/Dashboard'
import CouncillorComplaints from './pages/councillor/Complaints'
import CouncillorComplaintDetail from './pages/councillor/ComplaintDetail'
import CouncillorAnnouncements from './pages/councillor/Announcements'
import CouncillorMap from './pages/councillor/MapView'
import CouncillorProfile from './pages/councillor/Profile'

function RedirectIfLoggedIn({ children }) {
  const { user } = useAuth()
  if (user) return <Navigate to={user.role === 'councillor' ? '/councillor/dashboard' : '/resident/dashboard'} replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<RedirectIfLoggedIn><Login /></RedirectIfLoggedIn>} />
            <Route path="/register" element={<RedirectIfLoggedIn><Register /></RedirectIfLoggedIn>} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/complaints/public" element={<PublicComplaints />} />

            {/* Resident */}
            <Route path="/resident/dashboard" element={<ProtectedRoute role="resident"><ResidentDashboard /></ProtectedRoute>} />
            <Route path="/resident/complaint/new" element={<ProtectedRoute role="resident"><NewComplaint /></ProtectedRoute>} />
            <Route path="/resident/complaint/:id" element={<ProtectedRoute role="resident"><ResidentComplaintDetail /></ProtectedRoute>} />

            {/* Councillor */}
            <Route path="/councillor/dashboard" element={<ProtectedRoute role="councillor"><CouncillorDashboard /></ProtectedRoute>} />
            <Route path="/councillor/complaints" element={<ProtectedRoute role="councillor"><CouncillorComplaints /></ProtectedRoute>} />
            <Route path="/councillor/complaints/:id" element={<ProtectedRoute role="councillor"><CouncillorComplaintDetail /></ProtectedRoute>} />
            <Route path="/councillor/announcements" element={<ProtectedRoute role="councillor"><CouncillorAnnouncements /></ProtectedRoute>} />
            <Route path="/councillor/map" element={<ProtectedRoute role="councillor"><CouncillorMap /></ProtectedRoute>} />
            <Route path="/councillor/profile" element={<ProtectedRoute role="councillor"><CouncillorProfile /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
