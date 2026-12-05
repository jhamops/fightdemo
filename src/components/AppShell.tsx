import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  Banknote,
  Bot,
  BarChart3,
  CalendarDays,
  LogOut,
  Menu,
  MessageCircle,
  Palette,
  ScanLine,
  ShoppingBag,
  Smartphone,
  Sun,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDemo } from '../context/DemoStore'
import type { ModuleId } from '../config/types'
import { pendientesDeHoy } from '../data/mensajes'
import { Logo, Toasts, varsOscuras } from './ui'
import DemoDock from './DemoDock'
import YapeEnVivo, { yapesSinAsignar } from './YapeEnVivo'

type Grupo = 'Mostrador' | 'Alumnos' | 'Negocio' | 'Marca'

const META: Record<ModuleId, { label: string; icon: LucideIcon; to: string; grupo: Grupo }> = {
  dashboard: { label: 'Hoy', icon: Sun, to: '/panel', grupo: 'Mostrador' },
  checkin: { label: 'Recepción', icon: ScanLine, to: '/panel/recepcion', grupo: 'Mostrador' },
  cobrar: { label: 'Cobrar', icon: Banknote, to: '/panel/cobrar', grupo: 'Mostrador' },
  caja: { label: 'Caja del día', icon: Wallet, to: '/panel/caja', grupo: 'Mostrador' },
  students: { label: 'Alumnos', icon: Users, to: '/panel/alumnos', grupo: 'Alumnos' },
  leads: { label: 'Interesados', icon: UserPlus, to: '/panel/interesados', grupo: 'Alumnos' },
  inbox: { label: 'WhatsApp', icon: Bot, to: '/panel/whatsapp', grupo: 'Alumnos' },
  messages: { label: 'Mensajes', icon: MessageCircle, to: '/panel/mensajes', grupo: 'Alumnos' },
  shop: { label: 'Tienda', icon: ShoppingBag, to: '/panel/tienda', grupo: 'Negocio' },
  numbers: { label: 'Números', icon: BarChart3, to: '/panel/numeros', grupo: 'Negocio' },
  memberships: { label: 'Planes', icon: BadgeCheck, to: '/panel/planes', grupo: 'Negocio' },
  schedule: { label: 'Horarios', icon: CalendarDays, to: '/panel/horarios', grupo: 'Negocio' },
  branding: { label: 'Identidad', icon: Palette, to: '/panel/identidad', grupo: 'Marca' },
}

interface Item {
  id: ModuleId
  label: string
  icon: LucideIcon
  to: string
  grupo: Grupo
  badge?: number
}

function useNavItems(): Item[] {
  const { academy } = useApp()
  const { e, ahora } = useDemo()
  const pendientes = pendientesDeHoy(e.alumnos, e.asistencias, e.interesados, e.mensajes, { academia: academy, ahora })
  const badges: Partial<Record<ModuleId, number>> = {
    leads: e.interesados.filter((l) => l.etapa === 'pregunto' && !l.contactado).length,
    messages: pendientes.length,
    inbox: e.chats.filter((c) => c.estado === 'te_espera').length,
    caja: yapesSinAsignar(e.yapes, ahora).length,
  }
  return academy.enabledModules.map((id) => ({
    id,
    ...META[id],
    label: id === 'students' ? academy.terminology.students : id === 'checkin' ? academy.terminology.checkIn : META[id].label,
    badge: badges[id] || undefined,
  }))
}

function Badge({ n, activo }: { n?: number; activo?: boolean }) {
  if (!n) return null
  return (
    <span className={`ml-auto inline-flex min-w-6 items-center justify-center px-1.5 text-xs font-bold ${activo ? 'bg-onprimary text-primary' : 'bg-primary text-onprimary'}`} style={{ borderRadius: 999 }}>
      {n}
    </span>
  )
}

function SideNav() {
  const items = useNavItems()
  const { academy } = useApp()
  const grupos = [...new Set(items.map((i) => i.grupo))]
  return (
    <nav className="flex flex-col gap-4 p-3">
      {grupos.map((g) => (
        <div key={g}>
          <div className="px-3 pb-1 text-[11px] font-bold tracking-widest text-muted uppercase">{g}</div>
          <div className="flex flex-col gap-0.5">
            {items
              .filter((i) => i.grupo === g)
              .map(({ to, label, icon: Icon, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/panel'}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 px-3 text-[15px] font-medium transition-colors duration-150 ${isActive ? 'bg-surface2 font-semibold text-text' : 'text-ink-700 hover:bg-surface2/60 hover:text-text'}`
                  }
                  style={({ isActive }) => ({
                    borderRadius: 'var(--a-radius)',
                    borderLeft: academy.navigation === 'left' ? `3px solid ${isActive ? 'var(--a-primary)' : 'transparent'}` : undefined,
                    borderRight: academy.navigation === 'right' ? `3px solid ${isActive ? 'var(--a-primary)' : 'transparent'}` : undefined,
                  })}
                >
                  <Icon size={18} strokeWidth={2} />
                  {label}
                  <Badge n={badge} />
                </NavLink>
              ))}
          </div>
        </div>
      ))}
    </nav>
  )
}

function TopNav() {
  const items = useNavItems()
  return (
    <nav className="hidden border-t border-border md:block">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-1.5 md:px-8">
        {items.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/panel'}
            className={({ isActive }) =>
              `flex min-h-10 shrink-0 items-center gap-2 px-3 text-sm font-semibold transition-colors ${isActive ? 'bg-primary text-onprimary' : 'text-ink-700 hover:bg-surface2 hover:text-text'}`
            }
            style={{ borderRadius: 'var(--a-radius)' }}
          >
            {({ isActive }) => (
              <>
                <Icon size={16} />
                {label}
                <Badge n={badge} activo={isActive} />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

function UserMenu() {
  const { logout, academy } = useApp()
  const navigate = useNavigate()
  const { e, ahora } = useDemo()
  const sinAsignar = yapesSinAsignar(e.yapes, ahora).length
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {sinAsignar > 0 && (
        <button
          onClick={() => navigate('/panel/caja')}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-sm font-semibold whitespace-nowrap"
          style={{ borderRadius: 999, borderColor: '#742284', color: '#742284', background: '#FFFFFF' }}
        >
          <Smartphone size={15} /> {sinAsignar} Yape{sinAsignar > 1 ? 's' : ''}<span className="hidden sm:inline">sin asignar</span>
        </button>
      )}
      <div className="hidden text-right sm:block">
        <div className="text-sm font-semibold text-text">{academy.id === 'sparta' ? 'Omar Salazar' : 'Farid Buendía'}</div>
        <div className="text-xs text-muted">Administrador</div>
      </div>
      <button
        onClick={() => {
          logout()
          navigate('/')
        }}
        className="cursor-pointer p-2 text-muted transition-colors hover:text-text"
        title="Cerrar sesión"
        aria-label="Cerrar sesión"
      >
        <LogOut size={18} />
      </button>
    </div>
  )
}

/** Abajo en el celular: lo del mostrador a un toque; lo demás en «Más». */
function BottomNav() {
  const items = useNavItems()
  const [mas, setMas] = useState(false)
  const loc = useLocation()
  const principales = items.filter((i) => ['dashboard', 'checkin', 'cobrar', 'students'].includes(i.id))
  const resto = items.filter((i) => !principales.includes(i))
  const enResto = resto.some((i) => loc.pathname.startsWith(i.to))
  const badgeResto = resto.reduce((t, i) => t + (i.badge ?? 0), 0)
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-border bg-surface/95 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        {principales.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/panel'} className={({ isActive }) => `flex min-w-16 flex-col items-center gap-0.5 px-1 py-1 text-[11px] font-semibold ${isActive ? 'text-primary' : 'text-muted'}`}>
            <Icon size={22} />
            {label}
          </NavLink>
        ))}
        <button onClick={() => setMas(true)} className={`relative flex min-w-16 cursor-pointer flex-col items-center gap-0.5 px-1 py-1 text-[11px] font-semibold ${enResto ? 'text-primary' : 'text-muted'}`}>
          <Menu size={22} />
          Más
          {badgeResto > 0 && <span className="absolute top-0 right-3 h-2.5 w-2.5 rounded-full bg-red-500" />}
        </button>
      </nav>
      {mas && (
        <div className="fixed inset-0 z-[75] md:hidden" role="dialog" aria-modal="true">
          <div className="anim-fade-in absolute inset-0 bg-black/50" onClick={() => setMas(false)} />
          <div className="anim-pop absolute inset-x-0 bottom-0 border-t border-border bg-surface p-4 pb-8" style={{ borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold tracking-widest text-muted uppercase">Más</span>
              <button onClick={() => setMas(false)} className="cursor-pointer p-1 text-muted" aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {resto.map(({ to, label, icon: Icon, badge }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMas(false)}
                  className={({ isActive }) => `relative flex min-h-20 flex-col items-center justify-center gap-1.5 border p-2 text-center text-[13px] font-semibold ${isActive ? 'border-primary text-primary' : 'border-border text-text'}`}
                  style={{ borderRadius: 'var(--a-radius)' }}
                >
                  <Icon size={22} />
                  {label}
                  {badge ? (
                    <span className="absolute top-1.5 right-1.5 inline-flex min-w-5 items-center justify-center bg-primary px-1 text-[11px] font-bold text-onprimary" style={{ borderRadius: 999 }}>
                      {badge}
                    </span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

/** Shell del panel. La posición del menú depende de la academia (marca blanca). */
export default function AppShell() {
  const { academy } = useApp()
  const isSidebar = academy.navigation !== 'top'
  const lado = academy.navigation === 'right' ? 'md:mr-60' : 'md:ml-60'

  return (
    <div className="min-h-screen bg-bg">
      {isSidebar && (
        <aside className={`fixed inset-y-0 z-30 hidden w-60 flex-col border-border bg-surface md:flex ${academy.navigation === 'right' ? 'right-0 border-l' : 'left-0 border-r'}`}>
          <div className="border-b border-border p-4">
            <Logo />
          </div>
          <div className="flex-1 overflow-y-auto py-1">
            <SideNav />
          </div>
          <div className="border-t border-border p-3 text-xs text-muted">Demo · datos ficticios de hoy</div>
        </aside>
      )}

      {/* Con el menú arriba, la barra va del color oscuro de la marca (el negro del toro,
          el azul noche de Sparta) con una línea dorada: se reconoce la academia de un vistazo. */}
      <header
        className={`sticky top-0 z-20 border-b border-border bg-bg/90 backdrop-blur ${isSidebar ? lado : ''}`}
        style={isSidebar ? undefined : { ...varsOscuras(academy.colors), borderBottom: `3px solid ${academy.colors.accent}`, background: academy.colors.brand800 }}
      >
        <div className={`flex items-center justify-between gap-3 px-4 py-2.5 md:px-8 ${isSidebar ? '' : 'mx-auto max-w-7xl'}`}>
          {isSidebar ? (
            <div className="md:hidden">
              <Logo size="sm" />
            </div>
          ) : (
            <Logo size="md" onDark />
          )}
          <div className="ml-auto">
            <UserMenu />
          </div>
        </div>
        {!isSidebar && <TopNav />}
      </header>

      <main className={`px-4 pt-6 pb-28 md:px-8 md:pb-16 ${isSidebar ? lado : 'mx-auto max-w-7xl'}`}>
        <Outlet />
      </main>

      <BottomNav />
      <YapeEnVivo />
      <DemoDock />
      <Toasts />
    </div>
  )
}

/** Compatibilidad: Login, Landing y la app del alumno usan el mismo control de la demo. */
export const DemoSwitcher = DemoDock
