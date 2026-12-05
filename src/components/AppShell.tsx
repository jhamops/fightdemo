import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Palette,
  ScanLine,
  Users,
  Wallet,
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Logo, Toasts } from '../components/ui'

const moduleMeta = {
  dashboard: { label: 'Panel', icon: LayoutDashboard, to: '/panel' },
  students: { label: 'Alumnos', icon: Users, to: '/panel/alumnos' },
  memberships: { label: 'Membresías', icon: BadgeCheck, to: '/panel/membresias' },
  payments: { label: 'Pagos', icon: Wallet, to: '/panel/pagos' },
  checkin: { label: 'Asistencia', icon: ScanLine, to: '/panel/asistencia' },
  schedule: { label: 'Horarios', icon: CalendarDays, to: '/panel/horarios' },
  branding: { label: 'Identidad', icon: Palette, to: '/panel/identidad' },
} as const

function useNavItems() {
  const { academy } = useApp()
  return academy.enabledModules.map((m) => ({
    ...moduleMeta[m],
    label: m === 'students' ? academy.terminology.students : m === 'checkin' ? academy.terminology.checkIn : moduleMeta[m].label,
  }))
}

const linkCls = (active: boolean) =>
  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
    active ? 'bg-surface2 text-text' : 'text-muted hover:bg-surface2/60 hover:text-text'
  }`

function SideNav() {
  const items = useNavItems()
  const { academy } = useApp()
  return (
    <nav className="flex flex-col gap-1 p-3">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/panel'} className={({ isActive }) => linkCls(isActive)}
          style={({ isActive }) => ({
            borderRadius: 'var(--a-radius)',
            borderLeft: academy.navigation === 'left' ? `3px solid ${isActive ? 'var(--a-primary)' : 'transparent'}` : undefined,
            borderRight: academy.navigation === 'right' ? `3px solid ${isActive ? 'var(--a-primary)' : 'transparent'}` : undefined,
          })}
        >
          <Icon size={17} strokeWidth={2} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function TopNav() {
  const items = useNavItems()
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/panel'}
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 text-sm font-semibold transition-colors ${
              isActive ? 'text-primary' : 'text-muted hover:text-text'
            }`
          }
          style={{ borderRadius: 'var(--a-radius)' }}
        >
          <Icon size={15} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Selector de academia — SOLO PARA LA DEMO */
export function DemoSwitcher() {
  const { academyId, setAcademy } = useApp()
  return (
    <div className="fixed right-4 bottom-[76px] z-[70] flex items-center gap-1 border border-border bg-surface/95 p-1 shadow-xl backdrop-blur md:bottom-4" style={{ borderRadius: 999 }}>
      <span className="hidden pl-3 text-[10px] font-bold tracking-widest text-muted uppercase sm:block">Demo</span>
      {(['sparta', 'bulls'] as const).map((id) => (
        <button
          key={id}
          onClick={() => setAcademy(id)}
          className={`cursor-pointer px-3 py-1.5 text-xs font-bold transition-all ${
            academyId === id ? 'bg-primary text-onprimary' : 'text-muted hover:text-text'
          }`}
          style={{ borderRadius: 999 }}
        >
          {id === 'sparta' ? 'Sparta' : 'Bulls FC'}
        </button>
      ))}
    </div>
  )
}

function UserMenu() {
  const { role, logout, academy } = useApp()
  const navigate = useNavigate()
  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <div className="text-sm font-semibold text-text">{role === 'admin' ? 'Omar Pecho' : 'Diego Ramírez'}</div>
        <div className="text-[11px] text-muted">{role === 'admin' ? 'Administrador' : academy.terminology.student}</div>
      </div>
      <button
        onClick={() => {
          logout()
          navigate('/')
        }}
        className="cursor-pointer p-2 text-muted transition-colors hover:text-text"
        title="Cerrar sesión"
      >
        <LogOut size={17} />
      </button>
    </div>
  )
}

function BottomNav() {
  const items = useNavItems().slice(0, 5)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-border bg-surface/95 py-2 backdrop-blur md:hidden">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/panel'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-2 text-[10px] font-semibold ${isActive ? 'text-primary' : 'text-muted'}`
          }
        >
          <Icon size={19} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Shell del panel administrativo. La posición de navegación depende de academy.navigation. */
export default function AppShell() {
  const { academy } = useApp()
  const isSidebar = academy.navigation !== 'top'
  const sidebar = (
    <aside
      className={`fixed inset-y-0 z-30 hidden w-60 flex-col border-border bg-surface md:flex ${
        academy.navigation === 'right' ? 'right-0 border-l' : 'left-0 border-r'
      }`}
    >
      <div className="border-b border-border p-4">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        <SideNav />
      </div>
      <div className="border-t border-border p-3 text-[11px] text-muted">
        Plataforma white-label · v0.1 demo
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-bg">
      {isSidebar && sidebar}

      <header
        className={`sticky top-0 z-20 border-b border-border bg-bg/85 backdrop-blur ${
          isSidebar ? (academy.navigation === 'right' ? 'md:mr-60' : 'md:ml-60') : ''
        }`}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
          {academy.navigation === 'top' ? (
            <>
              <Logo size="sm" />
              <TopNav />
            </>
          ) : (
            <div className="md:hidden">
              <Logo size="sm" />
            </div>
          )}
          <div className="ml-auto">
            <UserMenu />
          </div>
        </div>
      </header>

      <main
        className={`px-4 pt-6 pb-24 md:px-8 md:pb-16 ${
          isSidebar ? (academy.navigation === 'right' ? 'md:mr-60' : 'md:ml-60') : 'mx-auto max-w-7xl'
        }`}
      >
        <Outlet />
      </main>

      <BottomNav />
      <DemoSwitcher />
      <Toasts />
    </div>
  )
}
