import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Hash, QrCode, TriangleAlert } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { daysUntil, students as allStudents } from '../../data/mock'
import type { Student } from '../../data/mock'
import { Avatar, Button, SectionTitle, inputCls } from '../../components/ui'

type Phase =
  | { kind: 'idle' }
  | { kind: 'scanning' }
  | { kind: 'ok'; student: Student }
  | { kind: 'expired'; student: Student }

/** Simula el resultado del "escaneo QR" con un alumno activo y uno vencido. */
const demoOk = allStudents.find((s) => s.id === 'st1')! // Juan Pérez — activo
const demoExpired = allStudents.find((s) => s.id === 'st4')! // Luis Torres — vencido

export default function CheckIn() {
  const { academy, notify } = useApp()
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const [code, setCode] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const simulateScan = (expired: boolean) => {
    setPhase({ kind: 'scanning' })
    timer.current = setTimeout(() => {
      setPhase(expired ? { kind: 'expired', student: demoExpired } : { kind: 'ok', student: demoOk })
    }, 1900)
  }

  const lookup = (e: React.FormEvent) => {
    e.preventDefault()
    const q = code.trim().toLowerCase()
    if (!q) return
    const found = allStudents.find(
      (st) => st.name.toLowerCase().includes(q) || st.id.toLowerCase() === q,
    )
    if (found) {
      setPhase(found.status === 'vencido' ? { kind: 'expired', student: found } : { kind: 'ok', student: found })
    } else {
      notify('Código no encontrado', 'info')
    }
    setCode('')
  }

  const reset = () => setPhase({ kind: 'idle' })

  return (
    <div className="anim-fade-up mx-auto max-w-2xl">
      <SectionTitle title={academy.terminology.checkIn} subtitle="Modo recepción · tablet en la entrada" />

      <div
        className="relative overflow-hidden border border-border bg-surface p-6 text-center sm:p-10"
        style={{ borderRadius: 'var(--a-radius)' }}
      >
        {/* estado: idle */}
        {phase.kind === 'idle' && (
          <div className="anim-fade-up">
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center border-2 border-dashed border-border text-muted" style={{ borderRadius: 'var(--a-radius)' }}>
              <QrCode size={44} />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-text uppercase">Registrar asistencia</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted">
              El {academy.terminology.student.toLowerCase()} muestra su código QR en la entrada o digita su DNI / código.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <Button className="py-4 font-bold" onClick={() => simulateScan(false)}>
                <QrCode size={18} /> ESCANEAR QR
              </Button>
              <Button variant="outline" className="py-4 font-bold" onClick={() => simulateScan(true)}>
                Simular membresía vencida
              </Button>
            </div>
            <form onSubmit={lookup} className="mx-auto mt-6 flex max-w-sm gap-2">
              <div className="relative flex-1">
                <Hash size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
                <input
                  className={`${inputCls} pl-9`}
                  style={{ borderRadius: 'var(--a-radius)' }}
                  placeholder="Ingresar DNI / código / nombre"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <Button type="submit" variant="outline">Ingresar</Button>
            </form>
          </div>
        )}

        {/* estado: escaneando */}
        {phase.kind === 'scanning' && (
          <div className="anim-fade-up py-10">
            <div className="relative mx-auto mb-6 h-40 w-40 overflow-hidden border-2 border-primary/60" style={{ borderRadius: 'var(--a-radius)' }}>
              <QrCode size={156} className="absolute inset-0 m-auto text-muted/40" />
              <div
                className="absolute inset-x-0 h-full bg-gradient-to-b from-transparent via-primary/40 to-transparent"
                style={{ animation: 'scanPulse 1.4s ease-in-out infinite' }}
              />
            </div>
            <div className="font-display text-lg font-bold tracking-widest text-muted uppercase">Escaneando…</div>
          </div>
        )}

        {/* estado: acceso ok */}
        {phase.kind === 'ok' && (
          <div className="anim-pop py-4">
            <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
            <h2 className="mt-4 font-display text-3xl font-black text-emerald-500 uppercase">
              ¡{phase.student.name.split(' ').slice(0, 2).join(' ')}!
            </h2>
            <p className="mt-1 text-sm text-muted">
              {phase.student.discipline} — 19:00 · Membresía activa · {daysUntil(phase.student.expiry)} días restantes
            </p>
            <p className="mt-4 font-display text-lg font-bold text-text uppercase">Buen entrenamiento</p>
            <Button variant="outline" className="mt-6" onClick={reset}>Siguiente</Button>
          </div>
        )}

        {/* estado: vencido — no bloquea, avisa */}
        {phase.kind === 'expired' && (
          <div className="anim-pop py-4">
            <TriangleAlert size={56} className="mx-auto text-amber-500" />
            <h2 className="mt-4 font-display text-2xl font-black text-amber-500 uppercase">Membresía vencida</h2>
            <div className="mx-auto mt-4 flex max-w-xs items-center gap-3 border border-border bg-surface2 p-4 text-left" style={{ borderRadius: 'var(--a-radius)' }}>
              <Avatar src={phase.student.photo} name={phase.student.name} />
              <div>
                <div className="text-sm font-bold text-text">{phase.student.name}</div>
                <div className="text-xs text-muted">
                  Venció hace {Math.abs(daysUntil(phase.student.expiry))} días · {phase.student.plan}
                </div>
              </div>
            </div>
            <div className="mx-auto mt-6 flex max-w-xs gap-2">
              <Button
                className="flex-1"
                onClick={() => {
                  notify(`Ingreso permitido: ${phase.student.name}`)
                  reset()
                }}
              >
                PERMITIR INGRESO
              </Button>
              <Button variant="outline" className="flex-1" onClick={reset}>Cancelar</Button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-muted">
        El QR es simulado para la demo. Un miembro vencido no se bloquea automáticamente: recepción decide.
      </p>
    </div>
  )
}
