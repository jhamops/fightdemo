import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import AppShell from './components/AppShell'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/admin/Dashboard'
import Students from './pages/admin/Students'
import StudentProfile from './pages/admin/StudentProfile'
import Memberships from './pages/admin/Memberships'
import Payments from './pages/admin/Payments'
import CheckIn from './pages/admin/CheckIn'
import Schedule from './pages/admin/Schedule'
import Branding from './pages/admin/Branding'
import StudentHome from './pages/StudentHome'
import type { ReactNode } from 'react'

function RequireRole({ role, children }: { role: 'admin' | 'student'; children: ReactNode }) {
  const { role: current } = useApp()
  if (current !== role) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/panel"
            element={
              <RequireRole role="admin">
                <AppShell />
              </RequireRole>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="alumnos" element={<Students />} />
            <Route path="alumnos/:id" element={<StudentProfile />} />
            <Route path="membresias" element={<Memberships />} />
            <Route path="pagos" element={<Payments />} />
            <Route path="asistencia" element={<CheckIn />} />
            <Route path="horarios" element={<Schedule />} />
            <Route path="identidad" element={<Branding />} />
          </Route>
          <Route
            path="/mi"
            element={
              <RequireRole role="student">
                <StudentHome />
              </RequireRole>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
