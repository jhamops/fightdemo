import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Search, UserPlus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { textoParaAlumno } from '../../data/mensajes'
import {
  detalleDelEstado,
  diasHasta,
  DIAS_SIN_VENIR,
  diasSinVenir,
  ESTADO_TEXTO,
  ESTADO_TONO,
  estadoDe,
  ORIGENES,
  PLANES,
  planDe,
  progresoDeGrado,
  type Origen,
} from '../../data/domain'
import { Avatar, Badge, BotonWhatsApp, Button, Card, Chips, Field, inputCls, Modal, PageTitle } from '../../components/ui'

type Filtro = 'todos' | 'al_dia' | 'por_vencer' | 'vencido' | 'sin_venir' | 'nuevos' | 'examen' | 'congelado' | 'baja'

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Alumnos() {
  const { academy } = useApp()
  const { e, ahora } = useDemo()
  const [params, setParams] = useSearchParams()
  const filtro = (params.get('filtro') as Filtro) || 'todos'
  const [q, setQ] = useState('')
  const [nuevo, setNuevo] = useState(params.get('nuevo') === '1')

  const cumple: Record<Filtro, (a: (typeof e.alumnos)[number]) => boolean> = useMemo(
    () => ({
      todos: (a) => !a.baja,
      al_dia: (a) => estadoDe(a, ahora) === 'al_dia',
      por_vencer: (a) => estadoDe(a, ahora) === 'por_vencer',
      vencido: (a) => estadoDe(a, ahora) === 'vencido',
      sin_venir: (a) => {
        const est = estadoDe(a, ahora)
        const d = diasSinVenir(a, e.asistencias, ahora)
        return (est === 'al_dia' || est === 'por_vencer') && d !== null && d >= DIAS_SIN_VENIR
      },
      nuevos: (a) => !a.baja && -diasHasta(a.inicio, ahora) <= 30,
      examen: (a) => !a.baja && progresoDeGrado(a, e.asistencias).listo,
      congelado: (a) => estadoDe(a, ahora) === 'congelado',
      baja: (a) => !!a.baja,
    }),
    [ahora, e.asistencias],
  )

  const opciones: { id: Filtro; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'al_dia', label: 'Al día' },
    { id: 'por_vencer', label: 'Por vencer' },
    { id: 'vencido', label: 'Vencidos' },
    { id: 'sin_venir', label: `No vienen (${DIAS_SIN_VENIR}+ días)` },
    { id: 'nuevos', label: 'Nuevos del mes' },
    { id: 'examen', label: 'Listos para examen' },
    { id: 'congelado', label: 'Congelados' },
    { id: 'baja', label: 'Se fueron' },
  ]

  const lista = e.alumnos
    .filter(cumple[filtro])
    .filter((a) => !q.trim() || sinTildes(a.nombre).includes(sinTildes(q.trim())) || a.dni.startsWith(q.trim()))
    .sort((x, y) => x.vence.localeCompare(y.vence))

  return (
    <div className="anim-fade-up">
      <PageTitle
        title={academy.terminology.students}
        subtitle={`${e.alumnos.filter((a) => !a.baja).length} activos · ordenados por el que vence primero`}
        porque="el que vence y no renueva se va en silencio. Ordenados por vencimiento, ves primero a quién escribirle, y los filtros te dicen quién no viene o ya puede dar examen."
        action={
          <Button className="min-h-11" onClick={() => setNuevo(true)}>
            <UserPlus size={17} /> Nuevo
          </Button>
        }
      />

      <div className="mb-4 space-y-3">
        <div className="relative max-w-md">
          <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Buscar por nombre o DNI" className={`${inputCls} pl-11`} style={{ borderRadius: 'var(--a-radius)' }} />
        </div>
        <Chips
          value={filtro}
          onChange={(v) => setParams(v === 'todos' ? {} : { filtro: v })}
          options={opciones.map((o) => ({ ...o, count: e.alumnos.filter(cumple[o.id]).length }))}
        />
      </div>

      <Card className="divide-y divide-border">
        {lista.length === 0 && <div className="p-5 text-[15px] text-muted">Nadie en esta lista.</div>}
        {lista.map((a) => {
          const est = estadoDe(a, ahora)
          const sin = diasSinVenir(a, e.asistencias, ahora)
          const tipo = est === 'vencido' ? 'vencido' : est === 'por_vencer' ? 'vence_pronto' : filtro === 'sin_venir' ? 'te_extranamos' : null
          return (
            <div key={a.id} className="flex flex-wrap items-center gap-3 p-3.5 sm:flex-nowrap">
              <Link to={`/panel/alumnos/${a.id}`} className="flex min-w-0 flex-1 basis-64 items-center gap-3">
                <Avatar src={a.foto} name={a.nombre} />
                <div className="min-w-0">
                  <div className="truncate text-[16px] font-semibold text-text">{a.nombre}</div>
                  <div className="truncate text-sm text-muted">
                    {a.disciplina} · {planDe(a.planId).nombre}
                    {a.apoderado ? ` · ${a.apoderado.parentesco.toLowerCase()}: ${a.apoderado.nombre.split(' ')[0]}` : ''}
                  </div>
                </div>
              </Link>
              <div className="w-40 text-sm">
                <Badge tone={ESTADO_TONO[est]}>{ESTADO_TEXTO[est]}</Badge>
                <div className="mt-1 text-muted">{detalleDelEstado(a, ahora)}</div>
              </div>
              <div className="hidden w-32 text-sm text-muted md:block">{sin === null ? 'Nunca vino' : sin === 0 ? 'Vino hoy' : sin === 1 ? 'Vino ayer' : `Vino hace ${sin} días`}</div>
              {tipo && <BotonWhatsApp celular={a.apoderado?.celular ?? a.celular} texto={textoParaAlumno(tipo, a, e.asistencias, { academia: academy, ahora })} label="Escribir" />}
            </div>
          )
        })}
      </Card>

      <NuevoAlumno open={nuevo} onClose={() => setNuevo(false)} />
    </div>
  )
}

export function NuevoAlumno({
  open,
  onClose,
  inicial,
  onCreado,
}: {
  open: boolean
  onClose: () => void
  inicial?: { nombre?: string; celular?: string; disciplina?: string; origen?: Origen }
  onCreado?: (id: string) => void
}) {
  const { registrarAlumno } = useDemo()
  const { notify } = useApp()
  const navigate = useNavigate()
  const [f, setF] = useState({
    nombre: inicial?.nombre ?? '',
    dni: '',
    celular: inicial?.celular ?? '',
    disciplina: inicial?.disciplina ?? 'Muay Thai',
    planId: 'p1',
    origen: (inicial?.origen ?? 'Instagram') as Origen,
    menor: false,
    apNombre: '',
    apCelular: '',
    apParentesco: 'Mamá',
    deslinde: false,
  })
  const set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p }))
  const ok = f.nombre.trim().split(' ').length >= 2 && /^\d{8}$/.test(f.dni) && f.celular.replace(/\D/g, '').length === 9 && f.deslinde && (!f.menor || (f.apNombre.trim() && f.apCelular.replace(/\D/g, '').length === 9))

  return (
    <Modal open={open} onClose={onClose} title="Alumno nuevo" wide>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (!ok) return
          const id = registrarAlumno({
            nombre: f.nombre.trim(),
            dni: f.dni,
            celular: f.celular,
            disciplina: f.disciplina,
            planId: f.disciplina === 'Kids' ? 'p6' : f.planId,
            origen: f.origen,
            apoderado: f.menor ? { nombre: f.apNombre.trim(), celular: f.apCelular.replace(/\D/g, ''), parentesco: f.apParentesco } : undefined,
          })
          notify(`${f.nombre.split(' ')[0]} registrado. Ahora, su primer pago.`)
          onClose()
          if (onCreado) onCreado(id)
          else navigate(`/panel/cobrar?alumno=${id}`)
        }}
      >
        <Field label="Nombre y apellido">
          <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.nombre} onChange={(ev) => set({ nombre: ev.target.value })} placeholder="Ana Lucía Poma" />
        </Field>
        <Field label="DNI">
          <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} inputMode="numeric" maxLength={8} value={f.dni} onChange={(ev) => set({ dni: ev.target.value.replace(/\D/g, '') })} placeholder="8 números" />
        </Field>
        <Field label="Celular (WhatsApp)">
          <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} inputMode="tel" value={f.celular} onChange={(ev) => set({ celular: ev.target.value })} placeholder="987 654 321" />
        </Field>
        <Field label="¿Cómo nos conoció?">
          <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.origen} onChange={(ev) => set({ origen: ev.target.value as Origen })}>
            {ORIGENES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
        <Field label="Disciplina">
          <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.disciplina} onChange={(ev) => set({ disciplina: ev.target.value, menor: ev.target.value === 'Kids' || f.menor })}>
            {['Muay Thai', 'Boxeo', 'MMA', 'BJJ', 'Kids'].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
        <Field label="Plan">
          <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.disciplina === 'Kids' ? 'p6' : f.planId} disabled={f.disciplina === 'Kids'} onChange={(ev) => set({ planId: ev.target.value })}>
            {PLANES.filter((p) => p.id !== 'p6' || f.disciplina === 'Kids').map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} · S/ {p.precio}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 sm:col-span-2">
          <input type="checkbox" checked={f.menor} onChange={(ev) => set({ menor: ev.target.checked })} className="h-5 w-5" />
          <span className="text-[15px] text-text">Es menor de edad (paga y firma un apoderado)</span>
        </label>
        {f.menor && (
          <>
            <Field label="Apoderado">
              <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.apNombre} onChange={(ev) => set({ apNombre: ev.target.value })} placeholder="Nombre y apellido" />
            </Field>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <Field label="Su celular">
                <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} inputMode="tel" value={f.apCelular} onChange={(ev) => set({ apCelular: ev.target.value })} placeholder="9…" />
              </Field>
              <Field label="Es su">
                <select className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} value={f.apParentesco} onChange={(ev) => set({ apParentesco: ev.target.value })}>
                  {['Mamá', 'Papá', 'Tía', 'Tío', 'Abuela', 'Abuelo'].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </Field>
            </div>
          </>
        )}
        <label className="flex cursor-pointer items-start gap-3 border border-border p-3 sm:col-span-2" style={{ borderRadius: 'var(--a-radius)' }}>
          <input type="checkbox" checked={f.deslinde} onChange={(ev) => set({ deslinde: ev.target.checked })} className="mt-0.5 h-5 w-5" />
          <span className="text-[15px] text-text">
            Firmó el <strong>deslinde de responsabilidad</strong> (deporte de contacto){f.menor ? ' — lo firma el apoderado' : ''}. En el sistema real firma en la tablet y queda guardado.
          </span>
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={!ok} className="min-h-12 flex-1">
            Registrar y cobrar
          </Button>
          <Button type="button" variant="outline" className="min-h-12" onClick={onClose}>
            Cancelar
          </Button>
        </div>
        {!ok && <p className="text-sm text-muted sm:col-span-2">Falta: nombre y apellido, DNI de 8 números, celular de 9 y el deslinde.</p>}
      </form>
    </Modal>
  )
}
