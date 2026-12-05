import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Clock, QrCode, Search, Snowflake, UserPlus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { clasesDelDia } from '../../data/seed'
import { textoParaAlumno } from '../../data/mensajes'
import {
  asistenciasDe,
  clasesDelPeriodo,
  cumpleHoy,
  detalleDelEstado,
  diaLocal,
  esHoy,
  ESTADO_TEXTO,
  ESTADO_TONO,
  estadoDe,
  haceCuanto,
  hora,
  planDe,
  primerNombre,
  soles,
  ultimaAsistencia,
  type Alumno,
} from '../../data/domain'
import { Avatar, Badge, BotonWhatsApp, Card, NotaDemo, PageTitle } from '../../components/ui'

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** La clase que está por empezar o empezó hace poco. */
/** La clase que toca ahora; con `disciplina`, la de ese alumno si hay una cerca (el de BJJ no entra a Boxeo). */
export function claseDeAhora(ahora: Date, disciplina?: string): string {
  const hhmm = ahora.toTimeString().slice(0, 5)
  const min = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))
  const todas = clasesDelDia(ahora)
  const suyas = disciplina ? todas.filter((c) => c.disciplina.startsWith(disciplina)) : []
  const elegir = (clases: typeof todas) =>
    clases.find((c) => min(c.hora) - min(hhmm) <= 45 && min(hhmm) - min(c.hora) <= 60) ?? clases.find((c) => c.hora > hhmm)
  const cerca = elegir(suyas) ?? elegir(todas)
  return cerca ? `${cerca.hora} ${cerca.disciplina}` : 'Entrenamiento libre'
}

type Fase = { k: 'buscar' } | { k: 'escaneando' } | { k: 'ficha'; id: string } | { k: 'listo'; id: string; clase: string; debia: boolean }

export default function Recepcion() {
  const { academy, notify } = useApp()
  const { e, ahora, marcarIngreso, descongelar, registrarMensaje } = useDemo()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [q, setQ] = useState(params.get('buscar') ?? '')
  const [fase, setFase] = useState<Fase>({ k: 'buscar' })
  const input = useRef<HTMLInputElement>(null)

  const activos = useMemo(() => e.alumnos.filter((a) => !a.baja), [e.alumnos])
  const resultados = useMemo(() => {
    const t = sinTildes(q.trim())
    if (!t) return []
    return activos.filter((a) => sinTildes(a.nombre).includes(t) || a.dni.startsWith(t)).slice(0, 6)
  }, [q, activos])

  // Al volver de cobrar con «?marcar=ID», se marca el ingreso solo.
  useEffect(() => {
    const id = params.get('marcar')
    if (id) {
      const clase = claseDeAhora(new Date(), e.alumnos.find((a) => a.id === id)?.disciplina)
      marcarIngreso(id, clase)
      setFase({ k: 'listo', id, clase, debia: false })
      navigate('/panel/recepcion', { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (fase.k !== 'listo') return
    const t = setTimeout(() => {
      setFase({ k: 'buscar' })
      setQ('')
      input.current?.focus()
    }, 6000)
    return () => clearTimeout(t)
  }, [fase])

  const escanear = () => {
    setFase({ k: 'escaneando' })
    const candidatos = activos.filter((a) => !e.asistencias.some((x) => x.alumnoId === a.id && esHoy(x.fecha, ahora)))
    const a = candidatos[Math.floor(Math.random() * candidatos.length)] ?? activos[0]
    setTimeout(() => setFase({ k: 'ficha', id: a.id }), 1300)
  }

  const deHoy = e.asistencias.filter((x) => esHoy(x.fecha, ahora)).sort((x, y) => y.fecha.localeCompare(x.fecha))
  const alumno = fase.k === 'ficha' || fase.k === 'listo' ? e.alumnos.find((a) => a.id === fase.id) : undefined

  return (
    <div className="anim-fade-up">
      <PageTitle
        title={academy.terminology.checkIn}
        subtitle={`La tablet o la PC de la entrada · ahora: ${claseDeAhora(ahora)}`}
        porque="en la puerta se pierde plata: entra el que no pagó y nadie se entera. Aquí se ve al toque si está al día; si lo dejas pasar igual, queda anotado."
        action={
          <Link to="/panel/alumnos?nuevo=1" className="inline-flex min-h-11 items-center gap-2 border border-border px-4 text-sm font-semibold text-text hover:border-muted" style={{ borderRadius: 'var(--a-radius)' }}>
            <UserPlus size={17} /> Alumno nuevo
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          {fase.k === 'buscar' && (
            <Card className="p-5 sm:p-6">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={20} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
                  <input
                    ref={input}
                    autoFocus
                    value={q}
                    onChange={(ev) => setQ(ev.target.value)}
                    placeholder="Nombre o DNI"
                    className="min-h-14 w-full border-2 border-border bg-surface2 pr-4 pl-12 text-lg text-text outline-none focus:border-primary"
                    style={{ borderRadius: 'var(--a-radius)' }}
                  />
                </div>
                <button
                  onClick={escanear}
                  className="inline-flex min-h-14 shrink-0 cursor-pointer items-center gap-2 bg-primary px-4 font-bold text-onprimary uppercase hover:bg-primary-hover sm:px-5"
                  style={{ borderRadius: 'var(--a-radius)' }}
                >
                  <QrCode size={20} /> <span className="hidden sm:inline">Escanear QR</span>
                </button>
              </div>

              {q.trim() && resultados.length === 0 && <p className="mt-4 text-[15px] text-muted">No encontré a «{q}». ¿Es nuevo? Regístralo con «Alumno nuevo».</p>}

              <div className="mt-3 space-y-2">
                {resultados.map((a) => {
                  const est = estadoDe(a, ahora)
                  return (
                    <button
                      key={a.id}
                      onClick={() => setFase({ k: 'ficha', id: a.id })}
                      className="flex w-full cursor-pointer items-center gap-3 border border-border p-3 text-left hover:border-primary"
                      style={{ borderRadius: 'var(--a-radius)' }}
                    >
                      <Avatar src={a.foto} name={a.nombre} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[16px] font-semibold text-text">{a.nombre}</div>
                        <div className="text-sm text-muted">
                          {a.disciplina} · DNI {a.dni}
                        </div>
                      </div>
                      <Badge tone={ESTADO_TONO[est]}>{ESTADO_TEXTO[est]}</Badge>
                    </button>
                  )
                })}
              </div>
              {!q.trim() && <p className="mt-4 text-[15px] text-muted">Escribe las primeras letras del nombre, o que muestre el QR de su app.</p>}
            </Card>
          )}

          {fase.k === 'escaneando' && (
            <Card className="flex flex-col items-center p-10">
              <div className="relative h-40 w-40 overflow-hidden border-2 border-primary/60" style={{ borderRadius: 'var(--a-radius)' }}>
                <QrCode size={156} className="absolute inset-0 m-auto text-muted/40" />
                <div className="absolute inset-x-0 h-full bg-gradient-to-b from-transparent via-primary/40 to-transparent" style={{ animation: 'scanPulse 1.2s ease-in-out infinite' }} />
              </div>
              <div className="mt-5 font-display text-lg font-bold tracking-widest text-muted uppercase">Leyendo el QR…</div>
            </Card>
          )}

          {fase.k === 'ficha' && alumno && (
            <FichaEnLaPuerta
              a={alumno}
              onMarcar={(debia) => {
                const clase = claseDeAhora(ahora, alumno.disciplina)
                marcarIngreso(alumno.id, clase, debia)
                setFase({ k: 'listo', id: alumno.id, clase, debia })
              }}
              onCobrar={() => navigate(`/panel/cobrar?alumno=${alumno.id}&marcar=1`)}
              onDescongelar={() => {
                descongelar(alumno.id)
                notify('Descongelado: los días que no usó se le descuentan')
              }}
              onCancelar={() => setFase({ k: 'buscar' })}
            />
          )}

          {fase.k === 'listo' && alumno && (
            <Card className="anim-pop p-8 text-center">
              <CheckCircle2 size={64} className="mx-auto text-emerald-600" />
              <h2 className="display-lg mt-3 text-emerald-700">¡Adelante, {primerNombre(alumno.nombre)}!</h2>
              <p className="mt-1 text-[16px] text-muted">
                {fase.clase} · {hora(new Date().toISOString())}
              </p>
              {fase.debia && <p className="mt-3 font-semibold text-red-600">Quedó anotado que entró con el plan vencido.</p>}
              <SiguienteMensaje a={alumno} onEnviado={(clave, texto, tipo) => registrarMensaje({ clave, tipo, para: alumno.id, texto })} />
              <button onClick={() => setFase({ k: 'buscar' })} className="mt-6 min-h-12 cursor-pointer border border-border px-6 font-semibold text-text hover:border-muted" style={{ borderRadius: 'var(--a-radius)' }}>
                Siguiente
              </button>
            </Card>
          )}
          <NotaDemo>El QR es simulado: elige a un alumno al azar. En el sistema real lo lee la cámara de la tablet o un lector USB.</NotaDemo>
        </div>

        <section>
          <h2 className="display-sm mb-3 text-text">Entraron hoy ({deHoy.length})</h2>
          <Card className="max-h-[560px] divide-y divide-border overflow-y-auto">
            {deHoy.length === 0 && <div className="p-4 text-muted">Todavía nadie.</div>}
            {deHoy.map((x) => {
              const a = e.alumnos.find((y) => y.id === x.alumnoId)
              if (!a) return null
              return (
                <Link key={x.id} to={`/panel/alumnos/${a.id}`} className="flex items-center gap-3 p-3 hover:bg-surface2">
                  <Avatar src={a.foto} name={a.nombre} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-text">{a.nombre}</div>
                    <div className="text-sm text-muted">{x.clase}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-sm text-text">{hora(x.fecha)}</div>
                    {x.debia && <div className="text-xs font-bold text-red-600">DEBE</div>}
                  </div>
                </Link>
              )
            })}
          </Card>
        </section>
      </div>
    </div>
  )
}

function FichaEnLaPuerta({
  a,
  onMarcar,
  onCobrar,
  onDescongelar,
  onCancelar,
}: {
  a: Alumno
  onMarcar: (debia: boolean) => void
  onCobrar: () => void
  onDescongelar: () => void
  onCancelar: () => void
}) {
  const { e, ahora } = useDemo()
  const est = estadoDe(a, ahora)
  const plan = planDe(a.planId)
  const { usadas, total } = clasesDelPeriodo(a, e.asistencias)
  const sinClases = total !== null && usadas >= total
  const ultima = ultimaAsistencia(a.id, e.asistencias)
  const yaHoy = e.asistencias.find((x) => x.alumnoId === a.id && esHoy(x.fecha, ahora))
  const debe = est === 'vencido' || sinClases
  const color = debe ? 'border-red-500' : est === 'por_vencer' ? 'border-amber-500' : est === 'congelado' ? 'border-sky-500' : 'border-emerald-500'

  return (
    <Card className={`anim-pop border-2 p-5 sm:p-6 ${color}`}>
      <div className="flex items-start gap-4">
        <Avatar src={a.foto} name={a.nombre} size="xl" />
        <div className="min-w-0 flex-1">
          <h2 className="display-md text-text">{a.nombre}</h2>
          <div className="mt-1 text-[15px] text-muted">
            {a.disciplina} · {plan.nombre} · {a.grado.nombre}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge tone={ESTADO_TONO[est]}>{ESTADO_TEXTO[est]}</Badge>
            {cumpleHoy(a.nacimiento, ahora) && <Badge tone="primary">🎂 Cumple hoy</Badge>}
            {a.apoderado && <Badge>Apoderado: {a.apoderado.nombre}</Badge>}
          </div>
        </div>
      </div>

      <div className={`mt-5 p-4 text-[16px] ${debe ? 'bg-red-500/10 text-red-700' : est === 'por_vencer' ? 'bg-amber-500/10 text-amber-800' : 'bg-surface2 text-text'}`} style={{ borderRadius: 'var(--a-radius)' }}>
        <div className="flex items-center gap-2 font-bold">
          {debe ? <AlertTriangle size={19} /> : est === 'congelado' ? <Snowflake size={19} /> : <Clock size={19} />}
          {sinClases && est !== 'vencido' ? `Ya usó sus ${total} clases del plan` : detalleDelEstado(a, ahora)}
        </div>
        <div className="mt-1 text-[15px] opacity-90">
          {total !== null && !sinClases && `Le quedan ${total - usadas} de ${total} clases. `}
          {ultima ? `Vino por última vez ${haceCuanto(ultima, ahora)}.` : 'Es su primera clase.'}
          {debe && ` Debe ${soles(plan.precio)}.`}
        </div>
      </div>

      {a.notas[0] && (
        <p className="mt-3 border-l-2 border-amber-500 pl-3 text-[15px] text-text">
          <strong>Nota:</strong> {a.notas[0].texto}
        </p>
      )}

      {yaHoy && <p className="mt-3 text-[15px] font-semibold text-primary">Ya marcó hoy a las {hora(yaHoy.fecha)}.</p>}

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {est === 'congelado' ? (
          <BotonGrande onClick={onDescongelar}>Descongelar</BotonGrande>
        ) : debe ? (
          <>
            <BotonGrande onClick={onCobrar}>Cobrar {soles(plan.precio)} y marcar</BotonGrande>
            <BotonGrande secundario onClick={() => onMarcar(true)}>
              Dejar pasar hoy (queda anotado)
            </BotonGrande>
          </>
        ) : (
          <>
            <BotonGrande onClick={() => onMarcar(false)}>Marcar ingreso</BotonGrande>
            {est === 'por_vencer' && (
              <BotonGrande secundario onClick={onCobrar}>
                Renovar ahora ({soles(plan.precio)})
              </BotonGrande>
            )}
          </>
        )}
      </div>
      <button onClick={onCancelar} className="mt-3 min-h-10 cursor-pointer text-sm font-semibold text-muted hover:text-text">
        ← Buscar a otro
      </button>
    </Card>
  )
}

function BotonGrande({ children, onClick, secundario }: { children: ReactNode; onClick: () => void; secundario?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`min-h-14 cursor-pointer px-4 text-[15px] font-bold tracking-wide uppercase ${secundario ? 'border-2 border-border text-text hover:border-muted' : 'bg-primary text-onprimary hover:bg-primary-hover'}`}
      style={{ borderRadius: 'var(--a-radius)' }}
    >
      {children}
    </button>
  )
}

/** Después de marcar: si es su 1.ª o 3.ª clase, el mensaje que toca (se pierden en el mes 1). */
function SiguienteMensaje({ a, onEnviado }: { a: Alumno; onEnviado: (clave: string, texto: string, tipo: 'bienvenida' | 'tercera') => void }) {
  const { academy } = useApp()
  const { e, ahora } = useDemo()
  const n = asistenciasDe(a.id, e.asistencias).length
  const tipo = n === 1 ? 'bienvenida' : n === 3 ? 'tercera' : null
  if (!tipo) return null
  const texto = textoParaAlumno(tipo, a, e.asistencias, { academia: academy, ahora })
  const clave = `${tipo}:${a.id}:${diaLocal(ahora)}`
  return (
    <div className="mx-auto mt-5 max-w-md border border-emerald-600/30 bg-emerald-600/5 p-4 text-left" style={{ borderRadius: 'var(--a-radius)' }}>
      <div className="font-semibold text-text">{tipo === 'bienvenida' ? 'Es su primera clase.' : 'Es su tercera clase.'}</div>
      <p className="mt-1 text-sm text-muted">Los que se van, se van en el primer mes. Un mensaje hoy cambia eso:</p>
      <p className="mt-2 text-sm text-text italic">«{texto}»</p>
      <BotonWhatsApp className="mt-3" celular={a.celular} texto={texto} label="Mandárselo" onEnviado={() => onEnviado(clave, texto, tipo)} />
    </div>
  )
}
