import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Banknote, FileText, ScanLine, Snowflake, UserMinus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { claseDeAhora } from './Recepcion'
import {
  asistenciasDe,
  clasesDelPeriodo,
  detalleDelEstado,
  diaLocal,
  diasHasta,
  edad,
  ESTADO_TEXTO,
  ESTADO_TONO,
  estadoDe,
  fechaCorta,
  fechaLarga,
  hora,
  MOTIVOS_DE_BAJA,
  planDe,
  primerNombre,
  progresoDeGrado,
  soles,
  soles2,
  sumarDias,
  type Alumno,
} from '../../data/domain'
import { textoDelComprobante } from '../../components/Comprobante'
import { Avatar, Badge, BotonWhatsApp, Button, Card, Chips, inputCls, Modal, NotaDemo } from '../../components/ui'

export default function FichaAlumno() {
  const { id } = useParams()
  const { academy, notify } = useApp()
  const { e, ahora, marcarIngreso, agregarNota } = useDemo()
  const a = e.alumnos.find((x) => x.id === id)
  const [nota, setNota] = useState('')
  const [congelar, setCongelar] = useState(false)
  const [baja, setBaja] = useState(false)
  const [todosLosPagos, setTodosLosPagos] = useState(false)

  if (!a) return <p className="text-muted">No existe ese alumno.</p>

  const est = estadoDe(a, ahora)
  const plan = planDe(a.planId)
  const periodo = clasesDelPeriodo(a, e.asistencias)
  const g = progresoDeGrado(a, e.asistencias)
  const asis = asistenciasDe(a.id, e.asistencias)
  const cobros = e.cobros.filter((c) => c.alumnoId === a.id).sort((x, y) => y.fecha.localeCompare(x.fecha))
  const mensajes = e.mensajes.filter((m) => m.para === a.id).sort((x, y) => y.fecha.localeCompare(x.fecha))
  const meses = Math.max(0, Math.round(-diasHasta(a.inicio, ahora) / 30))
  const cel = a.apoderado?.celular ?? a.celular
  const yaVinoHoy = asis.some((x) => diaLocal(x.fecha) === diaLocal(ahora))

  // asistencia por mes: este y el anterior
  const mes = (desplazo: number) => {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - desplazo, 1)
    return asis.filter((x) => {
      const f = new Date(x.fecha)
      return f.getMonth() === d.getMonth() && f.getFullYear() === d.getFullYear()
    }).length
  }
  const esteMes = mes(0)
  const mesPasado = mes(1)
  const diaDelMes = ahora.getDate()
  const proyectado = Math.round((esteMes / diaDelMes) * 30)
  const bajando = mesPasado >= 6 && proyectado < mesPasado * 0.6

  return (
    <div className="anim-fade-up space-y-6">
      <Link to="/panel/alumnos" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-muted hover:text-text">
        <ArrowLeft size={16} /> {academy.terminology.students}
      </Link>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start gap-4">
          <Avatar src={a.foto} name={a.nombre} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="display-md text-text">{a.nombre}</h1>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge tone={ESTADO_TONO[est]}>{ESTADO_TEXTO[est]}</Badge>
              <Badge>{a.disciplina}</Badge>
              <Badge tone="primary">{a.grado.nombre}</Badge>
              {bajando && <Badge tone="amber">Viene menos que antes</Badge>}
            </div>
            <div className="mt-3 grid gap-x-6 gap-y-1 text-[15px] text-muted sm:grid-cols-2">
              <span>DNI {a.dni}</span>
              <span>
                {edad(a.nacimiento, ahora)} años · cumple el {fechaCorta(a.nacimiento)}
              </span>
              <span>Celular {a.celular}</span>
              <span>
                Llegó por {a.origen} · {meses === 0 ? 'este mes' : `hace ${meses} ${meses === 1 ? 'mes' : 'meses'}`}
              </span>
            </div>
          </div>
        </div>

        {!a.baja && (
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={`/panel/cobrar?alumno=${a.id}`} className="inline-flex min-h-12 items-center gap-2 bg-primary px-5 font-bold tracking-wide text-onprimary uppercase hover:bg-primary-hover" style={{ borderRadius: 'var(--a-radius)' }}>
              <Banknote size={18} /> Cobrar
            </Link>
            <Button
              variant="outline"
              className="min-h-12"
              disabled={yaVinoHoy || est === 'congelado'}
              onClick={() => {
                marcarIngreso(a.id, claseDeAhora(ahora, a.disciplina), est === 'vencido')
                notify(`Ingreso marcado: ${primerNombre(a.nombre)}`)
              }}
            >
              <ScanLine size={17} /> {yaVinoHoy ? 'Ya vino hoy' : 'Marcar ingreso'}
            </Button>
            <BotonWhatsApp grande celular={cel} texto={`Hola ${primerNombre(a.apoderado?.nombre ?? a.nombre)}, te escribimos de ${academy.name}. `} />
            <Button variant="ghost" className="min-h-12" onClick={() => setCongelar(true)} disabled={est === 'congelado'}>
              <Snowflake size={17} /> Congelar
            </Button>
            <Button variant="ghost" className="min-h-12 text-red-600" onClick={() => setBaja(true)}>
              <UserMinus size={17} /> Dar de baja
            </Button>
          </div>
        )}
        {a.baja && (
          <p className="mt-4 border-l-2 border-border pl-3 text-[15px] text-muted">
            Se fue el {fechaLarga(a.baja.fecha)} · motivo: <strong className="text-text">{a.baja.motivo}</strong> · constancia {a.baja.constancia}. No se le vuelve a cobrar.
          </p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="display-sm text-text">Plan</h2>
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-text">{plan.nombre}</div>
              <div className="text-[15px] text-muted">{plan.detalle}</div>
            </div>
            <div className="font-display text-2xl font-bold text-primary">{soles(plan.precio)}</div>
          </div>
          <div className={`mt-4 text-[16px] font-semibold ${est === 'vencido' ? 'text-red-600' : est === 'por_vencer' ? 'text-amber-700' : 'text-text'}`}>{detalleDelEstado(a, ahora)}</div>
          <div className="text-sm text-muted">Fecha: {fechaLarga(a.vence)}</div>
          {periodo.total !== null && (
            <div className="mt-3">
              <Barra valor={periodo.usadas} max={periodo.total} />
              <div className="mt-1 text-sm text-muted">
                Usó {periodo.usadas} de {periodo.total} clases
              </div>
            </div>
          )}
          {a.congelado && est === 'congelado' && (
            <p className="mt-3 text-sm text-sky-700">
              Congelado por «{a.congelado.motivo}» hasta el {fechaCorta(a.congelado.hasta)}. Los días se le devuelven.
            </p>
          )}
          {a.apoderado && (
            <div className="mt-4 border-t border-border pt-4 text-[15px]">
              <div className="text-xs font-bold tracking-widest text-muted uppercase">Apoderado (paga y recibe los avisos)</div>
              <div className="mt-1 font-semibold text-text">
                {a.apoderado.nombre} · {a.apoderado.parentesco}
              </div>
              <div className="text-muted">{a.apoderado.celular}</div>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="display-sm text-text">Asistencia</h2>
            <span className="text-sm text-muted">últimas 12 semanas</span>
          </div>
          <Calor fechas={asis.map((x) => x.fecha)} ahora={ahora} />
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Cifra n={esteMes} t="este mes" />
            <Cifra n={mesPasado} t="mes pasado" />
            <Cifra n={asis.length} t="en total" />
          </div>
          {bajando && <p className="mt-3 text-sm font-semibold text-amber-700">Al ritmo de este mes llegaría a {proyectado} clases (el mes pasado vino {mesPasado}). Es el momento de escribirle.</p>}
        </Card>

        <Card className="p-5">
          <h2 className="display-sm text-text">Grado</h2>
          <div className="mt-3 text-[16px] text-text">
            <strong>{g.actual}</strong>
            {g.siguiente ? (
              <>
                {' '}
                → {g.siguiente}
              </>
            ) : (
              ' (el más alto)'
            )}
          </div>
          {g.siguiente && (
            <>
              <div className="mt-3">
                <Barra valor={Math.min(g.hechas, g.requeridas)} max={g.requeridas} />
              </div>
              <div className="mt-1 text-sm text-muted">
                {g.hechas} de {g.requeridas} clases desde su último grado ({fechaCorta(a.grado.desde)})
              </div>
              {g.listo ? (
                <Link to={`/panel/cobrar?alumno=${a.id}`} className="mt-3 inline-flex min-h-11 items-center bg-primary px-4 text-sm font-bold text-onprimary uppercase" style={{ borderRadius: 'var(--a-radius)' }}>
                  Listo: cobrar examen ({soles(g.examen)})
                </Link>
              ) : (
                <p className="mt-2 text-sm text-muted">Le faltan {g.faltan} clases para el examen.</p>
              )}
            </>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="display-sm text-text">Notas</h2>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(ev) => {
              ev.preventDefault()
              if (!nota.trim()) return
              agregarNota(a.id, nota.trim())
              setNota('')
            }}
          >
            <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={nota} onChange={(ev) => setNota(ev.target.value)} placeholder="Lesión, objetivo, quién lo recomendó…" />
            <Button type="submit" variant="outline">
              Anotar
            </Button>
          </form>
          <ul className="mt-3 space-y-2">
            {a.notas.length === 0 && <li className="text-sm text-muted">Sin notas.</li>}
            {a.notas.map((n, i) => (
              <li key={i} className="text-[15px] text-text">
                <span className="text-sm text-muted">{fechaCorta(n.fecha)} · </span>
                {n.texto}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="display-sm text-text">Pagos y comprobantes</h2>
          <div className="mt-3 divide-y divide-border">
            {cobros.length === 0 && <p className="py-2 text-muted">Todavía no pagó.</p>}
            {(todosLosPagos ? cobros : cobros.slice(0, 5)).map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3 py-3">
                <FileText size={18} className="shrink-0 text-muted" />
                <div className="min-w-0 flex-1 basis-48">
                  <div className="font-semibold text-text">{c.lineas.map((l) => l.descripcion).join(' + ')}</div>
                  <div className="text-sm text-muted">
                    {c.numero} · {fechaCorta(c.fecha)} {hora(c.fecha)} · {c.medio}
                  </div>
                </div>
                <div className="font-display text-lg font-bold text-text">{soles2(c.total)}</div>
                <BotonWhatsApp celular={cel} texto={textoDelComprobante(c, academy.name)} label="Reenviar" />
              </div>
            ))}
          </div>
          {cobros.length > 5 && !todosLosPagos && (
            <button onClick={() => setTodosLosPagos(true)} className="mt-2 min-h-11 cursor-pointer text-[15px] font-semibold text-primary">
              Ver los {cobros.length} pagos
            </button>
          )}
        </Card>

        {mensajes.length > 0 && (
          <Card className="p-5 lg:col-span-2">
            <h2 className="display-sm text-text">Mensajes que se le mandaron</h2>
            <ul className="mt-3 space-y-2">
              {mensajes.map((m) => (
                <li key={m.id} className="text-[15px] text-text">
                  <span className="text-sm text-muted">
                    {fechaCorta(m.fecha)} {hora(m.fecha)} · {m.auto ? 'automático' : 'a mano'} ·{' '}
                  </span>
                  {m.texto.length > 110 ? `${m.texto.slice(0, 110)}…` : m.texto}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <Congelar a={a} open={congelar} onClose={() => setCongelar(false)} />
      <DarDeBaja a={a} open={baja} onClose={() => setBaja(false)} />
    </div>
  )
}

function Barra({ valor, max }: { valor: number; max: number }) {
  return (
    <div className="h-2.5 w-full overflow-hidden bg-surface2" style={{ borderRadius: 99 }}>
      <div className="h-full bg-primary" style={{ width: `${Math.min(100, (valor / Math.max(1, max)) * 100)}%` }} />
    </div>
  )
}

function Cifra({ n, t }: { n: number; t: string }) {
  return (
    <div className="border border-border bg-surface2 p-3" style={{ borderRadius: 'var(--a-radius)' }}>
      <div className="font-display text-3xl font-bold text-text">{n}</div>
      <div className="text-xs text-muted">{t}</div>
    </div>
  )
}

/** 12 semanas × 7 días: cada cuadro es un día; lleno = vino. */
function Calor({ fechas, ahora }: { fechas: string[]; ahora: Date }) {
  const vino = new Set(fechas.map((f) => diaLocal(f)))
  const lunes = new Date(ahora)
  lunes.setHours(0, 0, 0, 0)
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7) - 7 * 11)
  const semanas = Array.from({ length: 12 }, (_, s) => Array.from({ length: 7 }, (_, d) => new Date(sumarDias(lunes, s * 7 + d))))
  return (
    <div className="mt-3 flex gap-1 overflow-x-auto">
      <div className="mr-1 grid grid-rows-7 gap-1 text-[10px] leading-[14px] text-muted">
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      {semanas.map((sem, i) => (
        <div key={i} className="grid grid-rows-7 gap-1">
          {sem.map((d) => {
            const k = diaLocal(d)
            const futuro = d > ahora
            return <span key={k} title={`${fechaCorta(d.toISOString())}${vino.has(k) ? ' · vino' : ''}`} className={`h-3.5 w-3.5 ${futuro ? 'bg-transparent' : vino.has(k) ? 'bg-primary' : 'bg-surface2'}`} style={{ borderRadius: 3 }} />
          })}
        </div>
      ))}
    </div>
  )
}

function Congelar({ a, open, onClose }: { a: Alumno; open: boolean; onClose: () => void }) {
  const { congelar } = useDemo()
  const { notify } = useApp()
  const [dias, setDias] = useState<'7' | '15' | '30'>('15')
  const [motivo, setMotivo] = useState('Lesión')
  return (
    <Modal open={open} onClose={onClose} title={`Congelar a ${primerNombre(a.nombre)}`}>
      <div className="space-y-4">
        <div>
          <div className="mb-2 text-sm font-semibold text-text">¿Cuántos días?</div>
          <Chips value={dias} onChange={setDias} options={[{ id: '7', label: '7 días' }, { id: '15', label: '15 días' }, { id: '30', label: '30 días' }]} />
        </div>
        <div>
          <div className="mb-2 text-sm font-semibold text-text">¿Por qué?</div>
          <Chips value={motivo} onChange={setMotivo} options={['Lesión', 'Viaje', 'Trabajo', 'Salud', 'Otro'].map((m) => ({ id: m, label: m }))} />
        </div>
        <p className="text-[15px] text-text">
          Los días se le devuelven: su plan pasa a vencer el <strong>{fechaLarga(sumarDias(a.vence, Number(dias)))}</strong> (antes {fechaCorta(a.vence)}).
        </p>
        <Button
          className="min-h-12 w-full"
          onClick={() => {
            congelar(a.id, Number(dias), motivo)
            notify(`Congelado ${dias} días`)
            onClose()
          }}
        >
          Congelar {dias} días
        </Button>
      </div>
    </Modal>
  )
}

function DarDeBaja({ a, open, onClose }: { a: Alumno; open: boolean; onClose: () => void }) {
  const { academy } = useApp()
  const { darDeBaja, registrarMensaje } = useDemo()
  const [motivo, setMotivo] = useState(MOTIVOS_DE_BAJA[0])
  const [constancia, setConstancia] = useState<string | null>(null)
  const texto = constancia
    ? `Hola ${primerNombre(a.apoderado?.nombre ?? a.nombre)}, confirmamos tu baja en ${academy.name} el ${fechaLarga(new Date().toISOString())}. Constancia N.° ${constancia}. No se te hará ningún cobro más. ¡Las puertas quedan abiertas! 🥊`
    : ''
  return (
    <Modal
      open={open}
      onClose={() => {
        setConstancia(null)
        onClose()
      }}
      title={constancia ? 'Baja registrada' : `Dar de baja a ${primerNombre(a.nombre)}`}
    >
      {constancia ? (
        <div className="space-y-4">
          <div className="border border-border bg-surface2 p-4 text-[15px] text-text" style={{ borderRadius: 'var(--a-radius)' }}>
            <div className="text-xs font-bold tracking-widest text-muted uppercase">Constancia de baja</div>
            <div className="mt-1 font-display text-2xl font-bold">N.° {constancia}</div>
            <div className="mt-1">
              {a.nombre} · {fechaLarga(new Date().toISOString())} · motivo: {motivo}
            </div>
          </div>
          <BotonWhatsApp grande className="w-full" celular={a.apoderado?.celular ?? a.celular} texto={texto} label="Mandarle la constancia" onEnviado={() => registrarMensaje({ clave: `constancia:${a.id}`, tipo: 'constancia', para: a.id, texto })} />
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <div className="mb-2 text-sm font-semibold text-text">¿Por qué se va?</div>
            <Chips value={motivo} onChange={setMotivo} options={MOTIVOS_DE_BAJA.map((m) => ({ id: m, label: m }))} />
          </div>
          <p className="text-[15px] text-text">No se le vuelve a cobrar ni a recordar el pago. Queda una constancia con número y fecha, y se le manda por WhatsApp.</p>
          <Button variant="danger" className="min-h-12 w-full" onClick={() => setConstancia(darDeBaja(a.id, motivo))}>
            Dar de baja
          </Button>
          <NotaDemo>Indecopi sanciona a gimnasios que ponen trabas para darse de baja o cobran después. Aquí darse de baja toma un toque y deja constancia.</NotaDemo>
        </div>
      )}
    </Modal>
  )
}
