import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Users } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { avatar, daysFromNow, daysUntil, fmtDate, plans } from '../../data/mock'
import type { Student, StudentStatus } from '../../data/mock'
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, SectionTitle, inputCls } from '../../components/ui'

const statusMeta: Record<StudentStatus, { label: string; tone: 'green' | 'amber' | 'red' }> = {
  activo: { label: 'Activo', tone: 'green' },
  por_vencer: { label: 'Por vencer', tone: 'amber' },
  vencido: { label: 'Vencido', tone: 'red' },
}

function NewStudentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addStudent, notify, academy } = useApp()
  const [form, setForm] = useState({ nombre: '', whatsapp: '', disciplina: 'Muay Thai', planId: 'p1' })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const plan = plans.find((p) => p.id === form.planId)!
    const st: Student = {
      id: `st${Date.now()}`,
      name: form.nombre,
      age: 25,
      whatsapp: form.whatsapp,
      discipline: form.disciplina,
      level: 'Principiante',
      planId: plan.id,
      plan: plan.name,
      status: 'activo',
      startDate: daysFromNow(0),
      lastAttendance: daysFromNow(0),
      expiry: daysFromNow(30),
      photo: avatar('men', Math.floor(Math.random() * 90)),
      trainings: 0,
      streak: 0,
    }
    addStudent(st)
    notify(`${academy.terminology.student} registrado correctamente`)
    onClose()
    setForm({ nombre: '', whatsapp: '', disciplina: 'Muay Thai', planId: 'p1' })
  }

  return (
    <Modal open={open} onClose={onClose} title={`Nuevo ${academy.terminology.student.toLowerCase()}`}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nombre completo">
          <input required className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} placeholder="Ej. Diego Ramírez"
            value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        </Field>
        <Field label="WhatsApp">
          <input required type="tel" className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} placeholder="+51 999 999 999"
            value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Disciplina">
            <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }}
              value={form.disciplina} onChange={(e) => setForm({ ...form, disciplina: e.target.value })}>
              {['MMA', 'Muay Thai', 'Boxeo', 'BJJ'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
          <Field label="Plan">
            <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }}
              value={form.planId} onChange={(e) => setForm({ ...form, planId: e.target.value })}>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Fecha de inicio">
          <input type="date" className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} defaultValue={new Date().toISOString().slice(0, 10)} />
        </Field>
        <Button type="submit" className="w-full py-3 font-bold">GUARDAR {academy.terminology.student.toUpperCase()}</Button>
      </form>
    </Modal>
  )
}

export default function Students() {
  const { students, academy } = useApp()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'todos' | StudentStatus>('todos')
  const [discFilter, setDiscFilter] = useState('todas')
  const [modalOpen, setModalOpen] = useState(false)
  const navigate = useNavigate()
  const t = academy.terminology

  const filtered = useMemo(
    () =>
      students.filter(
        (st) =>
          (filter === 'todos' || st.status === filter) &&
          (discFilter === 'todas' || st.discipline === discFilter) &&
          st.name.toLowerCase().includes(q.toLowerCase()),
      ),
    [students, q, filter, discFilter],
  )

  const counts = {
    todos: students.length,
    activo: students.filter((st) => st.status === 'activo').length,
    por_vencer: students.filter((st) => st.status === 'por_vencer').length,
    vencido: students.filter((st) => st.status === 'vencido').length,
  }

  return (
    <div className="anim-fade-up">
      <SectionTitle
        title={t.students}
        subtitle={`${students.length} registrados en total`}
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={16} /> NUEVO {t.student.toUpperCase()}
          </Button>
        }
      />

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(['todos', 'activo', 'por_vencer', 'vencido'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted hover:border-muted hover:text-text'
            }`}
            style={{ borderRadius: 999 }}
          >
            {f === 'todos' ? 'Todos' : statusMeta[f].label} · {counts[f]}
          </button>
        ))}
        <select
          className="w-auto cursor-pointer border border-border bg-surface2 px-3 py-1.5 text-xs font-semibold text-muted outline-none transition-colors hover:text-text"
          style={{ borderRadius: 999 }}
          value={discFilter}
          onChange={(e) => setDiscFilter(e.target.value)}
        >
          <option value="todas">Todas las disciplinas</option>
          {['MMA', 'Muay Thai', 'Boxeo', 'BJJ'].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <div className="relative ml-auto w-full sm:w-64">
          <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            className={`${inputCls} pl-9`}
            style={{ borderRadius: 999 }}
            placeholder={`Buscar ${t.student.toLowerCase()}…`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Users size={32} />} title="Sin resultados" text={`Ningún ${t.student.toLowerCase()} coincide con la búsqueda o los filtros aplicados.`} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] tracking-wider text-muted uppercase">
                <th className="px-4 py-3 font-semibold">Nombre</th>
                <th className="px-4 py-3 font-semibold">Disciplina</th>
                <th className="px-4 py-3 font-semibold">Plan</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 font-semibold">Última asistencia</th>
                <th className="px-4 py-3 font-semibold">Vencimiento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((st) => {
                const du = daysUntil(st.expiry)
                return (
                  <tr
                    key={st.id}
                    onClick={() => navigate(`/panel/alumnos/${st.id}`)}
                    className="cursor-pointer transition-colors hover:bg-surface2"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={st.photo} name={st.name} size="sm" />
                        <span className="font-semibold text-text">{st.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{st.discipline}</td>
                    <td className="px-4 py-3 text-muted">{st.plan}</td>
                    <td className="px-4 py-3">
                      <Badge tone={statusMeta[st.status].tone}>{statusMeta[st.status].label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{fmtDate(st.lastAttendance)}</td>
                    <td className={`px-4 py-3 ${du < 0 ? 'font-semibold text-red-500' : du <= 4 ? 'font-semibold text-amber-500' : 'text-muted'}`}>
                      {fmtDate(st.expiry)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}

      <NewStudentModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
