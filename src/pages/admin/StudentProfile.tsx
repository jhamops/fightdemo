import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, Flame, TrendingUp } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { daysUntil, fmtDate, fmtDateLong, money } from '../../data/mock'
import { Avatar, Badge, Button, Card, EmptyState, SectionTitle } from '../../components/ui'

export default function StudentProfile() {
  const { id } = useParams()
  const { students, payments, academy } = useApp()
  const st = students.find((x) => x.id === id)

  if (!st) {
    return (
      <EmptyState
        icon={<ArrowLeft size={32} />}
        title={`${academy.terminology.student} no encontrado`}
        text="El registro que buscas no existe o fue eliminado."
      />
    )
  }

  const du = daysUntil(st.expiry)
  const stPayments = payments.filter((p) => p.studentId === st.id).slice(0, 4)
  const tone = st.status === 'activo' ? 'green' : st.status === 'por_vencer' ? 'amber' : 'red'

  return (
    <div className="anim-fade-up">
      <Link to="/panel/alumnos" className="mb-6 inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-text">
        <ArrowLeft size={15} /> Volver a {academy.terminology.students.toLowerCase()}
      </Link>

      {/* Cabecera */}
      <Card className="mb-6 p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar src={st.photo} name={st.name} size="xl" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl font-extrabold text-text uppercase">{st.name}</h1>
              <Badge tone={tone}>{st.status === 'activo' ? 'Activo' : st.status === 'por_vencer' ? 'Por vencer' : 'Vencido'}</Badge>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              <span>{st.age} años</span>
              <span>{st.whatsapp}</span>
              <span>{st.discipline} · Nivel {st.level}</span>
              <span>Miembro desde {fmtDate(st.startDate)}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Editar</Button>
            <Button>Renovar membresía</Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Membresía */}
        <Card className="p-6">
          <h3 className="mb-4 text-xs font-bold tracking-widest text-muted uppercase">Membresía</h3>
          <div className="font-display text-xl font-bold text-text">{st.plan}</div>
          <div className="mt-1 text-sm text-muted">Vence el {fmtDateLong(st.expiry)}</div>
          <div className="mt-4 h-2 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
            <div
              className={`h-full ${du < 0 ? 'bg-red-500' : du <= 4 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.max(4, Math.min(100, (du / 30) * 100))}%` }}
            />
          </div>
          <div className={`mt-2 text-sm font-semibold ${du < 0 ? 'text-red-500' : du <= 4 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {du < 0 ? `Venció hace ${Math.abs(du)} días` : `${du} días restantes`}
          </div>
        </Card>

        {/* Progreso */}
        <Card className="p-6">
          <h3 className="mb-4 text-xs font-bold tracking-widest text-muted uppercase">Progreso</h3>
          <div className="flex items-center gap-2 font-display text-lg font-bold text-text uppercase">
            <TrendingUp size={17} className="text-primary" /> {st.discipline}
          </div>
          <div className="mt-1 text-sm text-muted">Nivel: {st.level}</div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="border border-border bg-surface2 p-3 text-center" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="font-display text-2xl font-extrabold text-text">{st.trainings}</div>
              <div className="text-[11px] text-muted">Entrenamientos</div>
            </div>
            <div className="border border-border bg-surface2 p-3 text-center" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="flex items-center justify-center gap-1 font-display text-2xl font-extrabold text-primary">
                <Flame size={18} /> {st.streak}
              </div>
              <div className="text-[11px] text-muted">Racha actual</div>
            </div>
          </div>
        </Card>

        {/* Asistencias */}
        <Card className="p-6">
          <h3 className="mb-4 text-xs font-bold tracking-widest text-muted uppercase">Asistencias</h3>
          <div className="flex items-center gap-2">
            <CalendarCheck size={16} className="text-primary" />
            <span className="text-sm text-text">
              Última: <strong>{fmtDate(st.lastAttendance)}</strong>
            </span>
          </div>
          <div className="mt-3 text-sm text-muted">
            {Math.min(8, st.trainings)} entrenamientos este mes · asistencia del {Math.min(97, 62 + (st.streak * 4))}%
          </div>
          <div className="mt-4 flex gap-1">
            {Array.from({ length: 14 }).map((_, i) => (
              <div
                key={i}
                className={`h-8 flex-1 ${i % 7 === 5 || i % 7 === 6 ? 'bg-surface2' : i < st.streak + 4 ? 'bg-primary/70' : 'bg-surface2'}`}
                style={{ borderRadius: 3 }}
                title={`Día ${i + 1}`}
              />
            ))}
          </div>
          <div className="mt-1.5 text-[11px] text-muted">Últimas 2 semanas</div>
        </Card>
      </div>

      {/* Pagos recientes */}
      <div className="mt-6">
        <SectionTitle title="Pagos recientes" />
        <Card className="divide-y divide-border">
          {stPayments.length === 0 && (
            <div className="p-6 text-sm text-muted">Aún no hay pagos registrados para este {academy.terminology.student.toLowerCase()}.</div>
          )}
          {stPayments.map((p) => (
            <div key={p.id} className="flex items-center justify-between p-4">
              <div>
                <div className="text-sm font-semibold text-text">{p.concept}</div>
                <div className="text-xs text-muted">
                  {fmtDate(p.date)} · {p.method}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-base font-bold text-text">{money(p.amount)}</span>
                <Badge tone={p.status === 'pagado' ? 'green' : 'amber'}>{p.status === 'pagado' ? 'Pagado' : 'Pendiente'}</Badge>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
