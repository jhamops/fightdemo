import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Smartphone, Volume2, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDemo } from '../context/DemoStore'
import { diaLocal, fraseDelYape, haceCuanto, planDe, quienYapeo, soles2, type Cobro, type YapeEntrante } from '../data/domain'
import { decir, ding } from '../lib/voz'
import { ComprobanteModal } from './Comprobante'
import { Avatar } from './ui'

/** Yapes de hoy que todavía no se ligaron a un cobro. */
export function yapesSinAsignar(yapes: YapeEntrante[], ahora: Date) {
  return yapes.filter((y) => !y.cobroId && !y.aparte && diaLocal(y.fecha) === diaLocal(ahora))
}

/**
 * Cuando entra un Yape: suena, la caja lo dice en voz alta y propone de quién es.
 * Un toque lo cobra (mensualidad renovada + boleta). Nadie tiene que mirar el celular del dueño.
 */
export default function YapeEnVivo() {
  const { e, ahora, cobrar } = useDemo()
  const { notify } = useApp()
  const navigate = useNavigate()
  const vistos = useRef<Set<string> | null>(null)
  const [ocultos, setOcultos] = useState<Set<string>>(new Set())
  // Solo salta lo que llega con la pantalla abierta; lo de antes espera en la caja.
  const [enVivo, setEnVivo] = useState<Set<string>>(new Set())
  const [cobro, setCobro] = useState<Cobro | null>(null)

  // La primera vez solo aprende lo que ya estaba: no se leen los Yapes viejos al abrir.
  useEffect(() => {
    if (!vistos.current) {
      vistos.current = new Set(e.yapes.map((y) => y.id))
      return
    }
    for (const y of e.yapes) {
      if (vistos.current.has(y.id)) continue
      vistos.current.add(y.id)
      if (y.cobroId) continue
      setEnVivo((s) => new Set(s).add(y.id))
      ding()
      if (e.vozYape) setTimeout(() => void decir(fraseDelYape(y)), 450)
    }
  }, [e.yapes, e.vozYape])

  const pendientes = yapesSinAsignar(e.yapes, ahora).filter((y) => enVivo.has(y.id) && !ocultos.has(y.id))
  const y = pendientes[pendientes.length - 1]

  return (
    <>
      {y && (
        <div className="anim-pop fixed inset-x-3 top-3 z-[80] mx-auto max-w-xl border-2 bg-surface shadow-2xl sm:top-4" style={{ borderRadius: 'var(--a-radius)', borderColor: '#742284' }} role="alert">
          <TarjetaYape
            y={y}
            restantes={pendientes.length - 1}
            onCobrar={(alumnoId) => {
              const a = e.alumnos.find((x) => x.id === alumnoId)!
              const plan = planDe(a.planId)
              const c = cobrar({
                alumnoId: a.id,
                cliente: a.apoderado?.nombre ?? a.nombre,
                dni: a.dni,
                lineas: [{ tipo: 'plan', refId: plan.id, descripcion: `${plan.nombre} · ${a.nombre.split(' ')[0]}`, cantidad: 1, precio: plan.precio }],
                medio: 'YAPE',
                tipo: 'BOLETA',
                yapeId: y.id,
              })
              setCobro(c)
              notify(`Renovado: ${a.nombre.split(' ')[0]} hasta el ${new Date(c.venceNuevo!).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })}`)
            }}
            onOtro={(alumnoId) => {
              setOcultos((s) => new Set(s).add(y.id))
              navigate(`/panel/cobrar?yape=${y.id}${alumnoId ? `&alumno=${alumnoId}&sinplan=1` : ''}`)
            }}
            onDespues={() => setOcultos((s) => new Set(s).add(y.id))}
          />
        </div>
      )}
      <ComprobanteModal cobro={cobro} onClose={() => setCobro(null)} />
    </>
  )
}

function TarjetaYape({
  y,
  restantes,
  onCobrar,
  onOtro,
  onDespues,
}: {
  y: YapeEntrante
  restantes: number
  onCobrar: (alumnoId: string) => void
  onOtro: (alumnoId?: string) => void
  onDespues: () => void
}) {
  const { e, ahora } = useDemo()
  const sugerencias = quienYapeo(y, e.alumnos, ahora).slice(0, 2)
  return (
    <div className="p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center text-white" style={{ background: '#742284', borderRadius: 10 }}>
          <Smartphone size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#742284] uppercase">
            Yape recibido · {haceCuanto(y.fecha, ahora)}
            <button onClick={() => void decir(fraseDelYape(y))} className="cursor-pointer p-1 text-muted hover:text-text" title="Escuchar otra vez" aria-label="Escuchar otra vez">
              <Volume2 size={15} />
            </button>
          </div>
          <div className="mt-0.5 font-display text-3xl font-bold text-text">{soles2(y.monto)}</div>
          <div className="text-[15px] text-muted">
            de <strong className="text-text">{y.de}</strong>
          </div>
        </div>
        <button onClick={onDespues} className="cursor-pointer p-1.5 text-muted hover:text-text" aria-label="Después">
          <X size={18} />
        </button>
      </div>

      <div className="mt-4">
        {sugerencias.length > 0 ? (
          <>
            <div className="mb-2 text-sm font-semibold text-text">¿Es de {sugerencias.length > 1 ? 'alguno de ellos' : 'este alumno'}?</div>
            <div className="space-y-2">
              {sugerencias.map((s) => (
                <div key={s.alumno.id} className="flex flex-wrap items-center gap-3 border border-border bg-surface2 p-3" style={{ borderRadius: 'var(--a-radius)' }}>
                  <Avatar src={s.alumno.foto} name={s.alumno.nombre} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-text">{s.alumno.nombre}</div>
                    <div className="text-sm text-muted">{s.motivo}</div>
                  </div>
                  {s.coincideMonto ? (
                    <button
                      onClick={() => onCobrar(s.alumno.id)}
                      className="min-h-11 w-full cursor-pointer bg-primary px-4 text-sm font-bold tracking-wide text-onprimary uppercase hover:bg-primary-hover sm:w-auto"
                      style={{ borderRadius: 'var(--a-radius)' }}
                    >
                      Sí, renovar su plan
                    </button>
                  ) : (
                    <button
                      onClick={() => onOtro(s.alumno.id)}
                      className="min-h-11 w-full cursor-pointer border-2 border-primary px-4 text-sm font-bold text-primary hover:bg-primary hover:text-onprimary sm:w-auto"
                      style={{ borderRadius: 'var(--a-radius)' }}
                    >
                      Sí, ¿qué compró?
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-sm text-muted">No reconozco a nadie con ese nombre. Elige a quién va o regístralo como venta de la tienda.</div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => onOtro()} className="min-h-11 flex-1 cursor-pointer border border-border px-3 text-sm font-semibold text-text hover:border-muted" style={{ borderRadius: 'var(--a-radius)' }}>
          Es de otro / de la tienda
        </button>
        <button onClick={onDespues} className="min-h-11 cursor-pointer px-3 text-sm font-semibold text-muted hover:text-text">
          Después{restantes > 0 ? ` (+${restantes} más)` : ''}
        </button>
      </div>
    </div>
  )
}
