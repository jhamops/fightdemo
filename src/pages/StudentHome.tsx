import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarDays, ChevronRight, FileText, LogOut, Smartphone, Volume2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDemo } from '../context/DemoStore'
import { clasesDelDia } from '../data/seed'
import { coachDe, profesorDe } from '../data/profesores'
import {
  asistenciasDe,
  clasesDelPeriodo,
  diaLocal,
  diasHasta,
  ESTADO_TEXTO,
  ESTADO_TONO,
  estadoDe,
  fechaCorta,
  fechaLarga,
  fraseDelYape,
  hora,
  nombreComoLlegaEnYape,
  planDe,
  primerNombre,
  progresoDeGrado,
  soles,
  soles2,
  sumarDias,
} from '../data/domain'
import { decir, ding } from '../lib/voz'
import { Avatar, Badge, Button, Card, Modal, NotaDemo, Toasts } from '../components/ui'
import { Ticket } from '../components/Comprobante'
import DemoDock from '../components/DemoDock'

const YO = 'st6'

/** Un QR de mentira, pero con la forma de uno (para que se vea en la demo). */
function QrFalso({ texto, size = 168 }: { texto: string; size?: number }) {
  const n = 25
  let h = 0
  for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) | 0
  const lleno = (x: number, y: number) => {
    const ojo = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7
    if (ojo(0, 0) || ojo(n - 7, 0) || ojo(0, n - 7)) {
      const lx = x < 7 ? x : x - (n - 7)
      const ly = y < 7 ? y : y - (n - 7)
      return lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4)
    }
    const v = Math.sin(x * 12.9898 + y * 78.233 + h) * 43758.5453
    return v - Math.floor(v) > 0.52
  }
  const c = size / n
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Código QR del carnet">
      <rect width={size} height={size} fill="#fff" />
      {Array.from({ length: n * n }, (_, i) => {
        const x = i % n
        const y = Math.floor(i / n)
        return lleno(x, y) ? <rect key={i} x={x * c} y={y * c} width={c + 0.3} height={c + 0.3} fill="#000" /> : null
      })}
    </svg>
  )
}

export default function StudentHome() {
  const { academy, logout, notify } = useApp()
  const { e, ahora, llegaYape, alternarReserva, darDeBaja } = useDemo()
  const navigate = useNavigate()
  const me = e.alumnos.find((a) => a.id === YO)!
  const [pagar, setPagar] = useState(false)
  const [pagado, setPagado] = useState<string | null>(null)
  const [verCobro, setVerCobro] = useState<string | null>(null)
  const [baja, setBaja] = useState(false)

  const est = estadoDe(me, ahora)
  const plan = planDe(me.planId)
  const dias = diasHasta(me.vence, ahora)
  const g = progresoDeGrado(me, e.asistencias)
  const asis = asistenciasDe(me.id, e.asistencias)
  const esteMes = asis.filter((x) => new Date(x.fecha).getMonth() === ahora.getMonth()).length
  const periodo = clasesDelPeriodo(me, e.asistencias)
  const cobros = e.cobros.filter((c) => c.alumnoId === me.id).sort((x, y) => y.fecha.localeCompare(x.fecha))
  const cobroVisto = verCobro ? e.cobros.find((c) => c.id === verCobro) : undefined
  const yapePendiente = pagado ? e.yapes.find((y) => y.id === pagado) : undefined

  const proximos = [0, 1].flatMap((d) => {
    const f = new Date(sumarDias(ahora, d))
    const dia = diaLocal(f)
    return clasesDelDia(f)
      .filter((c) => (d > 0 || c.hora > ahora.toTimeString().slice(0, 5)) && (c.disciplina.startsWith(me.disciplina) || c.disciplina.startsWith('Sparring')))
      .map((c) => ({ ...c, d, dia, reservas: e.reservas.filter((r) => r.dia === dia && r.hora === c.hora).length, mia: e.reservas.some((r) => r.dia === dia && r.hora === c.hora && r.alumnoId === me.id) }))
  })

  const yapear = () => {
    const y = llegaYape(nombreComoLlegaEnYape(me.nombre), plan.precio)
    setPagado(y.id)
    setPagar(false)
    ding()
    setTimeout(() => void decir(fraseDelYape(y)), 450)
  }

  return (
    <div className="min-h-screen bg-bg pb-28">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Avatar src={me.foto} name={me.nombre} />
            <div>
              <div className="display-sm text-text">Hola, {primerNombre(me.nombre)}</div>
              <div className="text-sm text-muted">{academy.name}</div>
            </div>
          </div>
          <button
            onClick={() => {
              logout()
              navigate('/')
            }}
            className="cursor-pointer p-2 text-muted hover:text-text"
            aria-label="Salir"
          >
            <LogOut size={19} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-4 px-4 pt-5">
        {/* Carnet */}
        <div className="overflow-hidden text-white shadow-lg" style={{ background: 'var(--a-brand-800)', borderRadius: 'var(--a-radius)' }}>
          <div className="flex items-center justify-between px-5 pt-4">
            <span className="text-xs font-bold tracking-[0.2em] uppercase opacity-80">{academy.shortName} · Carnet</span>
            <Badge tone={ESTADO_TONO[est]}>{ESTADO_TEXTO[est]}</Badge>
          </div>
          <div className="flex items-center gap-4 p-5">
            <div className="shrink-0 bg-white p-2" style={{ borderRadius: 8 }}>
              <QrFalso texto={me.id + me.dni} size={116} />
            </div>
            <div className="min-w-0">
              <div className="font-display text-2xl leading-tight font-bold uppercase">{me.nombre}</div>
              <div className="mt-1 text-sm opacity-80">
                {me.disciplina} · {me.grado.nombre}
              </div>
              <div className="mt-2 text-sm opacity-80">Muéstralo en la entrada</div>
            </div>
          </div>
        </div>

        {/* Plan */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-widest text-muted uppercase">Mi plan</span>
            <span className="text-sm text-muted">{soles(plan.precio)}</span>
          </div>
          <div className="display-sm mt-2 text-text">{plan.nombre}</div>
          <div className={`mt-1 text-[16px] font-semibold ${dias < 0 ? 'text-red-600' : dias <= 5 ? 'text-amber-700' : 'text-emerald-700'}`}>
            {dias < 0 ? `Venció hace ${-dias} días` : dias === 0 ? 'Vence hoy' : `Te quedan ${dias} días`}
          </div>
          <div className="text-sm text-muted">Vence el {fechaLarga(me.vence)}</div>
          <div className="mt-3 h-2.5 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
            <div className="h-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, (dias / plan.dias) * 100))}%` }} />
          </div>
          {periodo.total !== null && <div className="mt-1 text-sm text-muted">Usaste {periodo.usadas} de {periodo.total} clases</div>}

          {yapePendiente ? (
            yapePendiente.cobroId ? (
              <div className="mt-4 bg-emerald-600/10 p-3 text-[15px] text-emerald-800" style={{ borderRadius: 'var(--a-radius)' }}>
                ✅ Recepción confirmó tu Yape. Tu plan ya está renovado.
                <button onClick={() => setVerCobro(yapePendiente.cobroId!)} className="ml-1 cursor-pointer font-semibold underline">
                  Ver boleta
                </button>
              </div>
            ) : (
              <div className="mt-4 border border-[#742284]/40 bg-[#742284]/8 p-3 text-[15px] text-text" style={{ borderRadius: 'var(--a-radius)' }}>
                <div className="flex items-center gap-2 font-semibold">
                  <Volume2 size={16} className="text-[#742284]" /> En la recepción sonó: «{fraseDelYape(yapePendiente)}»
                </div>
                <p className="mt-1 text-sm text-muted">Apenas lo confirmen, tu plan se renueva y te llega la boleta por WhatsApp. (Entra como admin desde el botón Demo para confirmarlo.)</p>
              </div>
            )
          ) : (
            <Button className="mt-4 min-h-12 w-full" onClick={() => setPagar(true)}>
              <Smartphone size={18} /> Renovar con Yape
            </Button>
          )}
        </Card>

        {/* Su profesor: un toque a la presentación */}
        <Link to="/profesor" className="flex items-center gap-4 border border-border bg-surface p-4" style={{ borderRadius: 'var(--a-radius)' }}>
          <img src={profesorDe(academy.id).foto} alt="" className="h-16 w-16 shrink-0 object-cover" style={{ borderRadius: 999, objectPosition: profesorDe(academy.id).fotoPos }} />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold tracking-widest text-muted uppercase">Tu {academy.terminology.coach.toLowerCase()} principal</div>
            <div className="font-display text-lg font-bold text-text">{profesorDe(academy.id).nombre}</div>
            <div className="text-sm text-muted">{profesorDe(academy.id).roles[1]}</div>
          </div>
          <ChevronRight size={20} className="shrink-0 text-muted" />
        </Link>

        {/* Reservar */}
        <Card className="p-5">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Reservar clase</span>
          <div className="mt-3 space-y-2">
            {proximos.length === 0 && <p className="text-muted">No hay más clases de {me.disciplina} hoy ni mañana.</p>}
            {proximos.map((c) => {
              const lleno = c.reservas >= c.aforo && !c.mia
              return (
                <div key={c.dia + c.hora} className="flex items-center gap-3 border border-border p-3" style={{ borderRadius: 'var(--a-radius)' }}>
                  <CalendarDays size={18} className="shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-text">
                      {c.d === 0 ? 'Hoy' : 'Mañana'} {c.hora} · {c.disciplina}
                    </div>
                    <div className="text-sm text-muted">
                      {coachDe(academy.id, c.coach)} · quedan {Math.max(0, c.aforo - c.reservas)} cupos
                    </div>
                  </div>
                  <button
                    disabled={lleno}
                    onClick={() => {
                      alternarReserva(me.id, c.dia, c.hora)
                      notify(c.mia ? 'Reserva cancelada' : 'Reservado. ¡Te esperamos!')
                    }}
                    className={`min-h-10 shrink-0 cursor-pointer px-3 text-sm font-bold uppercase disabled:opacity-40 ${c.mia ? 'border border-border text-text' : 'bg-primary text-onprimary'}`}
                    style={{ borderRadius: 'var(--a-radius)' }}
                  >
                    {c.mia ? 'Cancelar' : lleno ? 'Lleno' : 'Reservar'}
                  </button>
                </div>
              )
            })}
          </div>
        </Card>

        {/* Progreso */}
        <Card className="p-5">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Mi progreso</span>
          <div className="mt-3 grid grid-cols-2 gap-3 text-center">
            <div className="border border-border bg-surface2 p-3" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="font-display text-3xl font-bold text-text">{esteMes}</div>
              <div className="text-xs text-muted">clases este mes</div>
            </div>
            <div className="border border-border bg-surface2 p-3" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="font-display text-3xl font-bold text-text">{asis.length}</div>
              <div className="text-xs text-muted">clases en total</div>
            </div>
          </div>
          {g.siguiente && (
            <div className="mt-4">
              <div className="flex justify-between text-[15px]">
                <span className="text-text">
                  {g.actual} → <strong>{g.siguiente}</strong>
                </span>
                <span className="text-muted">
                  {Math.min(g.hechas, g.requeridas)}/{g.requeridas}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
                <div className="h-full bg-primary" style={{ width: `${Math.min(100, (g.hechas / g.requeridas) * 100)}%` }} />
              </div>
              <div className="mt-1 text-sm text-muted">{g.listo ? '¡Ya puedes dar tu examen! Pregunta en recepción.' : `Te faltan ${g.faltan} clases para tu examen.`}</div>
            </div>
          )}
          <div className="mt-4 text-xs font-bold tracking-widest text-muted uppercase">Últimas veces</div>
          <ul className="mt-1 divide-y divide-border">
            {asis.slice(0, 4).map((x) => (
              <li key={x.id} className="flex justify-between py-2 text-[15px]">
                <span className="text-text">{x.clase.replace(/^\d\d:\d\d /, '')}</span>
                <span className="text-muted">
                  {fechaCorta(x.fecha)} · {hora(x.fecha)}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Comprobantes */}
        <Card className="p-5">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Mis comprobantes</span>
          <ul className="mt-2 divide-y divide-border">
            {cobros.slice(0, 5).map((c) => (
              <li key={c.id}>
                <button onClick={() => setVerCobro(c.id)} className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left">
                  <FileText size={17} className="text-muted" />
                  <span className="flex-1 text-[15px] text-text">
                    {c.numero} · {fechaCorta(c.fecha)}
                  </span>
                  <span className="font-semibold text-text">{soles2(c.total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {!me.baja ? (
          <button onClick={() => setBaja(true)} className="min-h-11 w-full cursor-pointer text-sm font-semibold text-muted underline">
            Quiero dejar de entrenar
          </button>
        ) : (
          <p className="text-center text-sm text-muted">
            Te diste de baja el {fechaCorta(me.baja.fecha)} · constancia {me.baja.constancia}. No se te cobrará más.
          </p>
        )}
      </main>

      <Modal open={pagar} onClose={() => setPagar(false)} title="Renovar con Yape">
        <div className="space-y-4 text-center">
          <p className="text-[15px] text-text">Yapea a la academia desde tu app de Yape:</p>
          <div className="mx-auto inline-block bg-white p-3" style={{ borderRadius: 10 }}>
            <QrFalso texto={academy.landing.whatsapp} size={150} />
          </div>
          <div>
            <div className="font-display text-4xl font-bold text-text">{soles2(plan.precio)}</div>
            <div className="text-[15px] text-muted">
              al {academy.landing.whatsapp} · {academy.name}
            </div>
          </div>
          <Button className="min-h-12 w-full" onClick={yapear}>
            Ya yapeé
          </Button>
          <NotaDemo>Demo: «Ya yapeé» simula el Yape que entra al celular de la academia. Ahí suena y recepción lo liga a tu plan con un toque.</NotaDemo>
        </div>
      </Modal>

      <Modal open={!!cobroVisto} onClose={() => setVerCobro(null)} title="Comprobante">
        {cobroVisto && <Ticket cobro={cobroVisto} />}
      </Modal>

      <Modal open={baja} onClose={() => setBaja(false)} title="¿Dejar de entrenar?">
        <div className="space-y-4">
          <p className="text-[15px] text-text">Te damos de baja ahora mismo. No se te cobra nada más y te llega una constancia. Si vuelves, te esperamos.</p>
          <Button
            variant="danger"
            className="min-h-12 w-full"
            onClick={() => {
              const n = darDeBaja(me.id, 'Lo pidió desde la app')
              notify(`Baja registrada · constancia ${n}`)
              setBaja(false)
            }}
          >
            Darme de baja
          </Button>
          <NotaDemo>Darse de baja tiene que ser tan fácil como inscribirse (Indecopi sanciona lo contrario).</NotaDemo>
        </div>
      </Modal>

      <DemoDock />
      <Toasts />
    </div>
  )
}
