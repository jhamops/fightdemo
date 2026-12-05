import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { DemoStoreProvider } from './context/DemoStore'
import AppShell from './components/AppShell'
import Landing from './pages/Landing'
import ElegirAcademia from './pages/ElegirAcademia'
import Profesor from './pages/Profesor'
import Login from './pages/Login'
import Dashboard from './pages/admin/Dashboard'
import Recepcion from './pages/admin/Recepcion'
import Cobrar from './pages/admin/Cobrar'
import Caja from './pages/admin/Caja'
import Alumnos from './pages/admin/Alumnos'
import FichaAlumno from './pages/admin/FichaAlumno'
import Interesados from './pages/admin/Interesados'
import WhatsApp from './pages/admin/WhatsApp'
import Mensajes from './pages/admin/Mensajes'
import Tienda from './pages/admin/Tienda'
import Numeros from './pages/admin/Numeros'
import Memberships from './pages/admin/Memberships'
import Schedule from './pages/admin/Schedule'
import Branding from './pages/admin/Branding'
import StudentHome from './pages/StudentHome'

function RequireRole({ role, children }: { role: 'admin' | 'student'; children: ReactNode }) {
  const { role: current, elegida } = useApp()
  if (!elegida) return <Navigate to="/" replace />
  if (current !== role) return <Navigate to="/login" replace />
  return <>{children}</>
}

/** Sin academia elegida, la portada es la pantalla para elegir. */
function Portada() {
  const { elegida } = useApp()
  return elegida ? <Landing /> : <ElegirAcademia />
}

function ConAcademia({ children }: { children: ReactNode }) {
  const { elegida } = useApp()
  return elegida ? <>{children}</> : <Navigate to="/" replace />
}

export default function App() {
  return (
    <AppProvider>
      <DemoStoreProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Portada />} />
            <Route
              path="/profesor"
              element={
                <ConAcademia>
                  <Profesor />
                </ConAcademia>
              }
            />
            <Route
              path="/login"
              element={
                <ConAcademia>
                  <Login />
                </ConAcademia>
              }
            />
            <Route
              path="/panel"
              element={
                <RequireRole role="admin">
                  <AppShell />
                </RequireRole>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="recepcion" element={<Recepcion />} />
              <Route path="cobrar" element={<Cobrar />} />
              <Route path="caja" element={<Caja />} />
              <Route path="alumnos" element={<Alumnos />} />
              <Route path="alumnos/:id" element={<FichaAlumno />} />
              <Route path="interesados" element={<Interesados />} />
              <Route path="whatsapp" element={<WhatsApp />} />
              <Route path="mensajes" element={<Mensajes />} />
              <Route path="tienda" element={<Tienda />} />
              <Route path="numeros" element={<Numeros />} />
              <Route path="planes" element={<Memberships />} />
              <Route path="horarios" element={<Schedule />} />
              <Route path="identidad" element={<Branding />} />
              {/* rutas de la versión anterior de la demo */}
              <Route path="asistencia" element={<Navigate to="/panel/recepcion" replace />} />
              <Route path="pagos" element={<Navigate to="/panel/caja" replace />} />
              <Route path="membresias" element={<Navigate to="/panel/planes" replace />} />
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
      </DemoStoreProvider>
    </AppProvider>
  )
}
