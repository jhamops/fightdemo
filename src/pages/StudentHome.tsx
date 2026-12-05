import { useNavigate } from 'react-router-dom'
import { CalendarDays, Flame, LogOut, TrendingUp } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { daysUntil, fmtDate, fmtDateLong, recentAttendance, students, todayClasses } from '../data/mock'
import { Avatar, Badge, Button, Card, Toasts } from '../components/ui'
import { DemoSwitcher } from '../components/AppShell'

/** Panel del alumno: simple, directo, casi como app móvil. */
export default function StudentHome() {
  const { academy, logout, notify } = useApp()
  const navigate = useNavigate()
  // Alumno demo
  const me = students.find((s) => s.id === 'st6')! // Diego Ramírez
  const du = daysUntil(me.expiry)
  const next = todayClasses[0]

  return (
    <div className="min-h-screen bg-bg pb-24">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Avatar src={me.photo} name={me.name} />
            <div>
              <div className="font-display text-lg font-bold text-text">Hola, {me.name.split(' ')[0]}</div>
              <div className="text-xs text-muted">{academy.name}</div>
            </div>
          </div>
          <button
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="cursor-pointer p-2 text-muted transition-colors hover:text-text"
            title="Salir"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="stagger mx-auto max-w-lg space-y-4 px-4 pt-6">
        {/* Membresía */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-widest text-muted uppercase">Membresía</span>
            <Badge tone="green">Activa</Badge>
          </div>
          <div className="mt-3 font-display text-xl font-bold text-text">{me.plan}</div>
          <div className="mt-1 text-sm text-muted">Vence el {fmtDateLong(me.expiry)}</div>
          <div className="mt-4 h-2 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
            <div className="h-full bg-emerald-500" style={{ width: `${(du / 30) * 100}%` }} />
          </div>
          <div className="mt-1.5 text-xs font-semibold text-emerald-500">{du} días restantes</div>
        </Card>

        {/* Próxima clase */}
        <Card className="p-5">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Próxima clase</span>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-2xl font-extrabold text-text uppercase">{next.discipline}</div>
              <div className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <CalendarDays size={14} className="text-primary" /> Hoy · {next.time}
              </div>
              <div className="mt-0.5 text-sm text-muted">
                {academy.terminology.coach} {next.coach}
              </div>
            </div>
            <Button className="px-6 py-3 font-bold" onClick={() => notify('Clase reservada para hoy')}>
              RESERVAR
            </Button>
          </div>
        </Card>

        {/* Mi actividad */}
        <Card className="p-5">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Mi actividad</span>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="border border-border bg-surface2 p-4 text-center" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="font-display text-3xl font-extrabold text-text">8</div>
              <div className="mt-0.5 text-xs text-muted">entrenamientos este mes</div>
            </div>
            <div className="border border-border bg-surface2 p-4 text-center" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="flex items-center justify-center gap-1.5 font-display text-3xl font-extrabold text-primary">
                <Flame size={22} /> {me.streak}
              </div>
              <div className="mt-0.5 text-xs text-muted">racha de entrenamientos</div>
            </div>
          </div>
        </Card>

        {/* Mi progreso */}
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <TrendingUp size={15} className="text-primary" />
            <span className="text-xs font-bold tracking-widest text-muted uppercase">Mi progreso</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <div className="text-sm text-muted">{me.discipline}</div>
              <div className="font-display text-lg font-bold text-text">Nivel {me.level}</div>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-extrabold text-text">{me.trainings}</div>
              <div className="text-xs text-muted">entrenamientos acumulados</div>
            </div>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
            <div className="h-full bg-primary" style={{ width: '62%' }} />
          </div>
          <div className="mt-1.5 text-xs text-muted">62% hacia nivel Avanzado</div>
        </Card>

        {/* Últimas asistencias */}
        <Card className="p-5">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Últimas asistencias</span>
          <ul className="mt-3 divide-y divide-border">
            {recentAttendance.map((a, i) => (
              <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-medium text-text">{a.discipline}</span>
                <span className="text-muted">
                  {fmtDate(a.date)} · {a.time}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </main>

      <DemoSwitcher />
      <Toasts />
    </div>
  )
}
