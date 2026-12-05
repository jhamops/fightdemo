import { useMemo, useState } from 'react'
import { BadgeDollarSign, CircleAlert, Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { fmtDate, money } from '../../data/mock'
import type { Payment, PaymentMethod } from '../../data/mock'
import { Badge, Button, Card, Field, Modal, SectionTitle, StatCard, inputCls } from '../../components/ui'

const methods: PaymentMethod[] = ['Yape', 'Plin', 'Efectivo', 'Transferencia']

const methodBadge: Record<PaymentMethod, string> = {
  Yape: 'bg-purple-500/12 text-purple-400 border-purple-500/25',
  Plin: 'bg-cyan-500/12 text-cyan-500 border-cyan-500/25',
  Efectivo: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/25',
  Transferencia: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
}

function NewPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { students, addPayment, notify } = useApp()
  const [form, setForm] = useState({ studentId: students[0]?.id ?? '', amount: '120', method: 'Yape' as PaymentMethod })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const st = students.find((x) => x.id === form.studentId)
    if (!st) return
    const p: Payment = {
      id: `pay${Date.now()}`,
      studentId: st.id,
      studentName: st.name,
      concept: st.plan,
      amount: Number(form.amount),
      method: form.method,
      date: new Date().toISOString(),
      status: 'pagado',
    }
    addPayment(p)
    notify(`Pago de ${money(p.amount)} registrado`)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Registrar pago">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Alumno">
          <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }}
            value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
            {students.map((st) => (
              <option key={st.id} value={st.id}>{st.name}</option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Monto (S/)">
            <input required type="number" min="1" className={inputCls} style={{ borderRadius: 'var(--a-radius)' }}
              value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </Field>
          <Field label="Método">
            <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }}
              value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })}>
              {methods.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Fecha">
          <input type="date" className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} defaultValue={new Date().toISOString().slice(0, 10)} />
        </Field>
        <div className="flex gap-2">
          {methods.map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setForm({ ...form, method: m })}
              className={`flex-1 cursor-pointer border px-2 py-2 text-xs font-bold transition-colors ${
                form.method === m ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted hover:text-text'
              }`}
              style={{ borderRadius: 'var(--a-radius)' }}
            >
              {m}
            </button>
          ))}
        </div>
        <Button type="submit" className="w-full py-3 font-bold">CONFIRMAR PAGO</Button>
      </form>
    </Modal>
  )
}

export default function Payments() {
  const { payments, academy } = useApp()
  const [open, setOpen] = useState(false)

  const { ingresos, pendientes, pendientesTotal } = useMemo(() => {
    const pagados = payments.filter((p) => p.status === 'pagado')
    const pend = payments.filter((p) => p.status === 'pendiente')
    return {
      ingresos: pagados.reduce((a, p) => a + p.amount, 0),
      pendientes: pend.length,
      pendientesTotal: pend.reduce((a, p) => a + p.amount, 0),
    }
  }, [payments])

  return (
    <div className="anim-fade-up">
      <SectionTitle
        title="Pagos"
        subtitle={`Cobros y pendientes de ${academy.name}`}
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} /> REGISTRAR PAGO
          </Button>
        }
      />

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Ingresos del mes" value={money(ingresos)} hint="+8% vs. mes anterior" icon={<BadgeDollarSign size={17} />} />
        <StatCard label="Pagos pendientes" value={String(pendientes)} hint={money(pendientesTotal)} icon={<CircleAlert size={17} />} />
        <StatCard label="Ticket promedio" value={money(Math.round(ingresos / Math.max(1, payments.filter((p) => p.status === 'pagado').length)))} hint="Por membresía" />
      </div>

      <SectionTitle title="Movimientos recientes" />
      <Card className="divide-y divide-border">
        {payments.slice(0, 12).map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-text">{p.studentName}</div>
              <div className="text-xs text-muted">
                {p.concept} · {fmtDate(p.date)}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className={`hidden border px-2 py-0.5 text-[11px] font-semibold sm:inline-flex ${methodBadge[p.method]}`} style={{ borderRadius: 999 }}>
                {p.method}
              </span>
              <span className="font-display text-base font-bold text-text">{money(p.amount)}</span>
              <Badge tone={p.status === 'pagado' ? 'green' : 'amber'}>{p.status === 'pagado' ? 'Pagado' : 'Pendiente'}</Badge>
            </div>
          </div>
        ))}
      </Card>

      <NewPaymentModal open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
