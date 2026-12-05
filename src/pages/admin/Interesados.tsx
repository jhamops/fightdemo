import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarPlus, Check, Plus, UserCheck, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { clasesDelDia } from '../../data/seed'
import { coachDe } from '../../data/profesores'
import { textoParaInteresado } from '../../data/mensajes'
import { diaLocal, diasHasta, fechaCorta, haceCuanto, MOTIVOS_PERDIDO, ORIGENES, primerNombre, sumarDias, type Etapa, type Interesado, type Origen } from '../../data/domain'
import { BotonWhatsApp, Button, Card, Chips, Field, inputCls, Modal, PageTitle } from '../../components/ui'
import { NuevoAlumno } from './Alumnos'

const COLUMNAS: { id: Etapa; titulo: string; ayuda: string }[] = [
  { id: 'pregunto', titulo: 'Preguntó', ayuda: 'Contestar rápido: el que responde primero, inscribe' },
  { id: 'agendo', titulo: 'Prueba agendada', ayuda: 'Recordarle el día antes' },
  { id: 'vino', titulo: 'Vino a la prueba', ayuda: 'Inscribirlo ese mismo día' },
  { id: 'inscrito', titulo: 'Se inscribió', ayuda: '' },
  { id: 'perdido', titulo: 'No siguió', ayuda: 'Y por qué: eso enseña' },
]

export default function Interesados() {
  const { e, ahora } = useDemo()
  const [nuevo, setNuevo] = useState(false)
  const [agendar, setAgendar] = useState<Interesado | null>(null)
  const [perder, setPerder] = useState<Interesado | null>(null)
  const [inscribir, setInscribir] = useState<Interesado | null>(null)
  const { moverInteresado } = useDemo()
  const navigate = useNavigate()

  const ultimos30 = e.interesados.filter((l) => -diasHasta(l.creado, ahora) <= 30)
  const embudo = [
    { t: 'Preguntaron', n: ultimos30.length },
    { t: 'Agendaron prueba', n: ultimos30.filter((l) => l.prueba || l.etapa === 'inscrito').length },
    { t: 'Vinieron', n: ultimos30.filter((l) => l.etapa === 'vino' || l.etapa === 'inscrito').length },
    { t: 'Se inscribieron', n: ultimos30.filter((l) => l.etapa === 'inscrito').length },
  ]
  const conversion = embudo[0].n ? Math.round((embudo[3].n / embudo[0].n) * 100) : 0

  return (
    <div className="anim-fade-up">
      <PageTitle
        title="Interesados"
        subtitle="Del «¿cuánto cuesta?» por WhatsApp a la inscripción. Nadie se pierde en el chat."
        porque="el que pregunta y no recibe respuesta se va a otra academia. Aquí ves en qué paso está cada uno, y por qué no siguió el que se cayó: eso te dice qué cambiar (precio, horario)."
        action={
          <Button className="min-h-11" onClick={() => setNuevo(true)}>
            <Plus size={17} /> Interesado
          </Button>
        }
      />

      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="display-sm text-text">Últimos 30 días</h2>
          <span className="text-[15px] text-muted">
            De cada 10 que preguntan, se inscriben <strong className="text-text">{Math.round(conversion / 10)}</strong>
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {embudo.map((x, i) => (
            <div key={x.t}>
              <div className="font-display text-4xl font-bold text-text">{x.n}</div>
              <div className="text-sm text-muted">{x.t}</div>
              <div className="mt-2 h-2 bg-surface2" style={{ borderRadius: 99 }}>
                <div className="h-full bg-primary" style={{ width: `${embudo[0].n ? (x.n / embudo[0].n) * 100 : 0}%`, borderRadius: 99, opacity: 1 - i * 0.15 }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">
          Por dónde llegan:{' '}
          {ORIGENES.map((o) => ({ o, n: ultimos30.filter((l) => l.origen === o).length }))
            .filter((x) => x.n)
            .sort((x, y) => y.n - x.n)
            .map((x) => `${x.o} ${x.n}`)
            .join(' · ')}
        </p>
      </Card>

      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:px-0 min-[1360px]:grid min-[1360px]:grid-cols-4 min-[1360px]:overflow-visible">
        {COLUMNAS.map((col) => {
          const items = e.interesados.filter((l) => l.etapa === col.id)
          return (
            <section key={col.id} className="w-[290px] shrink-0 snap-start min-[1360px]:w-auto min-[1360px]:min-w-0">
              <div className="mb-2 flex items-baseline justify-between px-1">
                <h3 className="font-semibold text-text">{col.titulo}</h3>
                <span className="text-sm font-bold text-muted">{items.length}</span>
              </div>
              {col.ayuda && <p className="mb-2 px-1 text-xs text-muted">{col.ayuda}</p>}
              <div className="space-y-2">
                {items.map((l) => (
                  <Tarjeta
                    key={l.id}
                    l={l}
                    onAgendar={() => setAgendar(l)}
                    onPerder={() => setPerder(l)}
                    onVino={() => moverInteresado(l.id, { etapa: 'vino' })}
                    onInscribir={() => setInscribir(l)}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <NuevoInteresado open={nuevo} onClose={() => setNuevo(false)} />
      {agendar && <Agendar l={agendar} onClose={() => setAgendar(null)} />}
      {perder && <Perder l={perder} onClose={() => setPerder(null)} />}
      {inscribir && (
        <NuevoAlumno
          open
          onClose={() => setInscribir(null)}
          inicial={{ nombre: inscribir.nombre, celular: inscribir.celular, disciplina: inscribir.disciplina, origen: inscribir.origen }}
          onCreado={(id) => {
            moverInteresado(inscribir.id, { etapa: 'inscrito', alumnoId: id })
            navigate(`/panel/cobrar?alumno=${id}`)
          }}
        />
      )}
    </div>
  )
}

function Tarjeta({ l, onAgendar, onPerder, onVino, onInscribir }: { l: Interesado; onAgendar: () => void; onPerder: () => void; onVino: () => void; onInscribir: () => void }) {
  const { academy } = useApp()
  const { ahora, moverInteresado, registrarMensaje } = useDemo()
  const ctx = { academia: academy, ahora }
  const sinContestar = l.etapa === 'pregunto' && !l.contactado
  const pruebaPasada = l.prueba && diasHasta(l.prueba.fecha, ahora) <= 0
  return (
    <Card className={`p-3.5 ${sinContestar ? 'border-l-4 border-l-red-500' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold text-text">{l.nombre}</div>
          <div className="text-sm text-muted">
            {l.disciplina} · {l.origen}
          </div>
        </div>
        <span className="shrink-0 text-xs text-muted">{haceCuanto(l.creado, ahora)}</span>
      </div>
      {sinContestar && <div className="mt-2 text-sm font-semibold text-red-600">Sin contestar</div>}
      {l.prueba && l.etapa !== 'inscrito' && (
        <div className="mt-2 text-sm text-text">
          Prueba: <strong>{diasHasta(l.prueba.fecha, ahora) === 0 ? 'hoy' : diasHasta(l.prueba.fecha, ahora) === 1 ? 'mañana' : fechaCorta(l.prueba.fecha)}</strong> {l.prueba.clase}
        </div>
      )}
      {l.motivo && <div className="mt-2 text-sm text-muted">Motivo: {l.motivo}</div>}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {l.etapa === 'pregunto' && (
          <>
            <BotonWhatsApp
              celular={l.celular}
              texto={textoParaInteresado('interesado', l, ctx)}
              label={sinContestar ? 'Contestar' : 'Escribir'}
              onEnviado={() => {
                moverInteresado(l.id, { contactado: new Date().toISOString() })
                registrarMensaje({ clave: `interesado:${l.id}:${diaLocal(new Date())}`, tipo: 'interesado', para: l.id, texto: textoParaInteresado('interesado', l, ctx) })
              }}
            />
            <Mini onClick={onAgendar}>
              <CalendarPlus size={14} /> Agendar prueba
            </Mini>
          </>
        )}
        {l.etapa === 'agendo' && (
          <>
            {pruebaPasada ? (
              <>
                <Mini onClick={onVino} fuerte>
                  <Check size={14} /> Vino
                </Mini>
                <Mini onClick={onPerder}>
                  <X size={14} /> No vino
                </Mini>
              </>
            ) : (
              <BotonWhatsApp celular={l.celular} texto={textoParaInteresado('prueba', l, ctx)} label="Recordarle" />
            )}
          </>
        )}
        {l.etapa === 'vino' && (
          <>
            <Mini onClick={onInscribir} fuerte>
              <UserCheck size={14} /> Inscribir
            </Mini>
            <BotonWhatsApp celular={l.celular} texto={`Hola ${primerNombre(l.nombre)}, ¿qué tal te pareció la clase? 🥊 Si te inscribes esta semana, la matrícula va gratis.`} label="Escribir" />
            <Mini onClick={onPerder}>No siguió</Mini>
          </>
        )}
        {l.etapa === 'inscrito' && l.alumnoId && (
          <Link to={`/panel/alumnos/${l.alumnoId}`} className="text-sm font-semibold text-primary hover:underline">
            Ver su ficha →
          </Link>
        )}
        {l.etapa === 'perdido' && <BotonWhatsApp celular={l.celular} texto={`Hola ${primerNombre(l.nombre)}, ¿cómo estás? Este mes abrimos horario nuevo en ${academy.name}. ¿Te animas a otra clase de prueba? 🥊`} label="Volver a escribir" />}
      </div>
    </Card>
  )
}

function Mini({ children, onClick, fuerte }: { children: ReactNode; onClick: () => void; fuerte?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-3 text-sm font-semibold ${fuerte ? 'bg-primary text-onprimary' : 'border border-border text-text hover:border-muted'}`}
      style={{ borderRadius: 'var(--a-radius)' }}
    >
      {children}
    </button>
  )
}

function NuevoInteresado({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { agregarInteresado } = useDemo()
  const [f, setF] = useState({ nombre: '', celular: '', disciplina: 'Muay Thai', origen: 'Instagram' as Origen })
  const ok = f.nombre.trim() && f.celular.replace(/\D/g, '').length === 9
  return (
    <Modal open={open} onClose={onClose} title="Nuevo interesado">
      <form
        className="space-y-4"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (!ok) return
          agregarInteresado({ nombre: f.nombre.trim(), celular: f.celular, disciplina: f.disciplina, origen: f.origen })
          setF({ nombre: '', celular: '', disciplina: 'Muay Thai', origen: 'Instagram' })
          onClose()
        }}
      >
        <Field label="Nombre">
          <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.nombre} onChange={(ev) => setF({ ...f, nombre: ev.target.value })} />
        </Field>
        <Field label="Celular">
          <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} inputMode="tel" value={f.celular} onChange={(ev) => setF({ ...f, celular: ev.target.value })} placeholder="9…" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Disciplina">
            <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.disciplina} onChange={(ev) => setF({ ...f, disciplina: ev.target.value })}>
              {['Muay Thai', 'Boxeo', 'MMA', 'BJJ', 'Kids'].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
          <Field label="Llegó por">
            <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.origen} onChange={(ev) => setF({ ...f, origen: ev.target.value as Origen })}>
              {ORIGENES.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
        </div>
        <Button type="submit" disabled={!ok} className="min-h-12 w-full">
          Guardar
        </Button>
      </form>
    </Modal>
  )
}

function Agendar({ l, onClose }: { l: Interesado; onClose: () => void }) {
  const { ahora, moverInteresado } = useDemo()
  const { academy } = useApp()
  const dias = Array.from({ length: 7 }, (_, i) => new Date(sumarDias(ahora, i))).filter((d) => clasesDelDia(d).length > 0)
  const [dia, setDia] = useState(0)
  const d = dias[dia]
  const todas = clasesDelDia(d)
  const suyas = todas.filter((c) => c.disciplina.startsWith(l.disciplina))
  const clases = suyas.length ? suyas : todas
  return (
    <Modal open onClose={onClose} title={`Prueba para ${primerNombre(l.nombre)}`}>
      <div className="space-y-4">
        <Chips
          value={String(dia)}
          onChange={(v) => setDia(Number(v))}
          options={dias.map((x, i) => ({ id: String(i), label: i === 0 && diasHasta(x.toISOString(), ahora) === 0 ? 'Hoy' : x.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' }) }))}
        />
        <div className="space-y-2">
          {clases.map((c) => (
            <button
              key={c.hora + c.disciplina}
              onClick={() => {
                moverInteresado(l.id, { etapa: 'agendo', prueba: { fecha: d.toISOString(), clase: `${c.hora} ${c.disciplina}` }, contactado: l.contactado ?? new Date().toISOString() })
                onClose()
              }}
              className="flex min-h-12 w-full cursor-pointer items-center gap-3 border border-border px-3 text-left hover:border-primary"
              style={{ borderRadius: 'var(--a-radius)' }}
            >
              <span className="font-mono font-bold text-primary">{c.hora}</span>
              <span className="flex-1 text-text">{c.disciplina}</span>
              <span className="text-sm text-muted">{coachDe(academy.id, c.coach)}</span>
            </button>
          ))}
          {clases.length === 0 && <p className="text-muted">Ese día no hay clase de {l.disciplina}.</p>}
        </div>
      </div>
    </Modal>
  )
}

function Perder({ l, onClose }: { l: Interesado; onClose: () => void }) {
  const { moverInteresado } = useDemo()
  return (
    <Modal open onClose={onClose} title={`¿Por qué no siguió ${primerNombre(l.nombre)}?`}>
      <div className="grid gap-2">
        {MOTIVOS_PERDIDO.map((m) => (
          <button
            key={m}
            onClick={() => {
              moverInteresado(l.id, { etapa: 'perdido', motivo: m })
              onClose()
            }}
            className="min-h-12 cursor-pointer border border-border px-4 text-left text-[15px] text-text hover:border-primary"
            style={{ borderRadius: 'var(--a-radius)' }}
          >
            {m}
          </button>
        ))}
      </div>
    </Modal>
  )
}
