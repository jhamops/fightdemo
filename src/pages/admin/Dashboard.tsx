import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, BadgeDollarSign, CalendarClock, CalendarDays, UserX, Users } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  attentionItems,
  daysUntil,
  fmtDateLong,
  money,
  todayClasses,
  weekSchedule,
} from '../../data/mock'
import type { AttentionItem } from '../../data/mock'
import { Avatar, Badge, Button, Card, Modal, SectionTitle, StatCard } from '../../components/ui'

const attentionIcon = { inactivo: UserX, vencimiento: CalendarClock, pago: BadgeDollarSign }
const attentionTone = { inactivo: 'text-amber-500', vencimiento: 'text-primary', pago: 'text-red-500' } as const

function TodaySection() {
  const { academy } = useApp()
  return (
    <section>
      <SectionTitle title="Hoy" subtitle={new Date().toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })} />
      <div className="grid gap-3 sm:grid-cols-2">
        {todayClasses.map((c, i) => (
          <Card key={i} className="flex items-center justify-between p-5 transition-colors hover:border-muted">
            <div>
              <div className="font-display text-lg font-bold text-text uppercase">{c.discipline}</div>
              <div className="mt-0.5 text-sm text-muted">
                {c.time} · {academy.terminology.coach} {c.coach}
              </div>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-extrabold text-primary">{c.enrolled}</div>
              <div className="text-[11px] text-muted">{academy.terminology.students.toLowerCase()}</div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}

function MetricsSection() {
  const { students, payments, academy } = useApp()
  const activos = students.filter((s) => s.status === 'activo').length
  const porVencer = students.filter((s) => s.status === 'por_vencer').length
  const ingresos = payments.filter((p) => p.status === 'pagado').reduce((a, p) => a + p.amount, 0)
  return (
    <section>
      <SectionTitle title="Métricas" subtitle="Resumen del mes en curso" />
      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={`${academy.terminology.students} activos`} value={String(activos)} hint={`${porVencer} por vencer`} icon={<Users size={17} />} />
        <StatCard label="Ingresos del mes" value={money(ingresos)} hint="+8% vs. mes anterior" icon={<BadgeDollarSign size={17} />} />
        <StatCard label="Membresías por vencer" value={String(porVencer)} hint="Próximos 7 días" icon={<CalendarClock size={17} />} />
        <StatCard label="Asistencia promedio" value="76%" hint="Últimas 4 semanas" icon={<CalendarDays size={17} />} />
      </div>
    </section>
  )
}

function AttentionSection() {
  const { students } = useApp()
  const [selected, setSelected] = useState<AttentionItem | null>(null)
  const navigate = useNavigate()
  const st = selected ? students.find((x) => x.id === selected.studentId) : null

  return (
    <section>
      <SectionTitle
        title="Atención requerida"
        subtitle="Situaciones que conviene resolver hoy"
        action={<Badge tone="amber">{attentionItems.length} pendientes</Badge>}
      />
      <Card className="divide-y divide-border">
        {attentionItems.map((a) => {
          const Icon = attentionIcon[a.type]
          return (
            <button
              key={a.id}
              onClick={() => setSelected(a)}
              className="flex w-full cursor-pointer items-center gap-4 p-4 text-left transition-colors hover:bg-surface2"
            >
              <div className={`shrink-0 ${attentionTone[a.type]}`}>
                <AlertTriangle size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-text">{a.title}</div>
                <div className="truncate text-xs text-muted">{a.detail}</div>
              </div>
              <Icon size={16} className="shrink-0 text-muted" />
              <ArrowRight size={15} className="shrink-0 text-muted" />
            </button>
          )
        })}
      </Card>

      <Modal open={!!selected && !!st} onClose={() => setSelected(null)} title="Detalle">
        {st && selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar src={st.photo} name={st.name} size="lg" />
              <div>
                <div className="font-display text-lg font-bold text-text">{st.name}</div>
                <div className="text-sm text-muted">
                  {st.discipline} · {st.plan}
                </div>
                <div className="mt-1">
                  <Badge tone={st.status === 'activo' ? 'green' : st.status === 'por_vencer' ? 'amber' : 'red'}>
                    {st.status === 'activo' ? 'Activo' : st.status === 'por_vencer' ? 'Por vencer' : 'Vencido'}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="border border-border bg-surface2 p-4 text-sm" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="font-semibold text-text">{selected.detail}</div>
              <div className="mt-1 text-muted">
                Última asistencia: {fmtDateLong(st.lastAttendance)} · Vence: {fmtDateLong(st.expiry)}
                {daysUntil(st.expiry) >= 0 ? ` (en ${daysUntil(st.expiry)} días)` : ''}
              </div>
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => navigate(`/panel/alumnos/${st.id}`)}>
                Ver perfil
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => setSelected(null)}>
                Recordar por WhatsApp
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}

function SchedulePreview() {
  const { academy } = useApp()
  const todayIdx = (new Date().getDay() + 6) % 7 // lunes = 0
  const day = weekSchedule[Math.min(todayIdx, weekSchedule.length - 1)]
  return (
    <section>
      <SectionTitle
        title="Horario de hoy"
        action={
          <Link to="/panel/horarios" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Semana completa <ArrowRight size={14} />
          </Link>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {day.classes.map((c, i) => (
          <Card key={i} className="p-4">
            <div className="font-mono text-sm font-bold text-primary">{c.time}</div>
            <div className="mt-1 font-display text-base font-bold text-text uppercase">{c.discipline}</div>
            <div className="mt-1 text-xs text-muted">
              {academy.terminology.coach} {c.coach}
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
              <div className="h-full bg-primary" style={{ width: `${Math.round((c.enrolled / c.capacity) * 100)}%` }} />
            </div>
            <div className="mt-1.5 text-[11px] text-muted">
              {c.enrolled}/{c.capacity} inscritos
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}

export default function Dashboard() {
  const { academy } = useApp()
  const sections = useMemo(
    () =>
      ({
        today: <TodaySection key="today" />,
        metrics: <MetricsSection key="metrics" />,
        attention: <AttentionSection key="attention" />,
        schedule: <SchedulePreview key="schedule" />,
      }) as const,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [academy.id],
  )

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="anim-fade-up space-y-10">
      <div>
        <p className="text-xs font-bold tracking-[0.25em] text-primary uppercase">{academy.name}</p>
        <h1
          className="mt-1 font-display text-3xl font-extrabold text-text md:text-4xl"
          style={{ letterSpacing: academy.typography.displayTracking, textTransform: academy.typography.uppercaseDisplay ? 'uppercase' : 'none' }}
        >
          {greeting}, Omar.
        </h1>
      </div>
      {academy.dashboardLayout.map((k) => sections[k])}
    </div>
  )
}
