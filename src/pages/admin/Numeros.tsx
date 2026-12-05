import { useState } from 'react'
import type { ReactNode } from 'react'
import { useDemo } from '../../context/DemoStore'
import { HORARIO } from '../../data/seed'
import { useApp } from '../../context/AppContext'
import { coachDe } from '../../data/profesores'
import {
  COACH_PAGO_POR_CLASE,
  diasHasta,
  estadoDe,
  GASTOS_FIJOS,
  indiceDelDia,
  MEDIOS,
  planDe,
  soles,
  sumarDias,
} from '../../data/domain'
import { Card, Chips, NotaDemo, PageTitle } from '../../components/ui'
import { COLOR_MEDIO } from './Dashboard'

/**
 * Los números del mes. Mismas definiciones que Finanzas de ILLAK: lo que es gasto lo decide su
 * origen, el personal cuenta por lo que cuesta, y lo fijo se cuenta por los días que van.
 */
export default function Numeros() {
  const { e, ahora } = useDemo()
  const { academy } = useApp()
  const [cual, setCual] = useState<'este' | 'pasado'>('este')

  const ini = new Date(ahora.getFullYear(), ahora.getMonth() - (cual === 'pasado' ? 1 : 0), 1)
  const fin = cual === 'pasado' ? new Date(ahora.getFullYear(), ahora.getMonth(), 1) : ahora
  const diasMes = new Date(ini.getFullYear(), ini.getMonth() + 1, 0).getDate()
  const diasCorridos = cual === 'pasado' ? diasMes : ahora.getDate()
  const enMes = (iso: string) => iso >= ini.toISOString() && iso < fin.toISOString()
  const nombreMes = ini.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })

  const cobros = e.cobros.filter((c) => enMes(c.fecha))
  const lineas = cobros.flatMap((c) => c.lineas)
  const mensualidades = lineas.filter((l) => l.tipo === 'plan').reduce((t, l) => t + l.precio * l.cantidad, 0)
  const examenes = lineas.filter((l) => l.tipo === 'examen').reduce((t, l) => t + l.precio * l.cantidad, 0)
  const tienda = lineas.filter((l) => l.tipo === 'producto').reduce((t, l) => t + l.precio * l.cantidad, 0)
  const costoTienda = lineas
    .filter((l) => l.tipo === 'producto')
    .reduce((t, l) => t + (e.productos.find((p) => p.id === l.refId)?.costo ?? 0) * l.cantidad, 0)
  const ingresos = mensualidades + examenes + tienda

  // coaches: clases dictadas del mes (por el horario) × pago por clase
  const clasesPorCoach = new Map<string, number>()
  for (let d = 0; d < diasCorridos; d++) {
    const f = new Date(sumarDias(ini, d))
    for (const c of HORARIO[indiceDelDia(f)] ?? []) {
      const n = coachDe(academy.id, c.coach)
      clasesPorCoach.set(n, (clasesPorCoach.get(n) ?? 0) + 1)
    }
  }
  const coaches = [...clasesPorCoach.entries()].map(([n, k]) => ({ n, k, t: k * COACH_PAGO_POR_CLASE }))
  const totalCoaches = coaches.reduce((t, c) => t + c.t, 0)
  const fijos = GASTOS_FIJOS.map((g) => ({ ...g, t: Math.round((g.monto * diasCorridos) / diasMes) }))
  const totalFijos = fijos.reduce((t, g) => t + g.t, 0)
  const gastosCaja = e.movimientos.filter((m) => m.tipo === 'gasto' && enMes(m.fecha)).reduce((t, m) => t + m.monto, 0)
  const gastos = totalCoaches + totalFijos + gastosCaja + costoTienda
  const queda = ingresos - gastos
  // A comienzo de mes «te queda» sale en rojo porque el alquiler corre y las mensualidades no llegaron:
  // lo que falta cobrar hasta fin de mes es lo que el dueño necesita ver al lado.
  const finDeMes = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0)
  const porCobrar = e.alumnos.filter((a) => {
    const est = estadoDe(a, ahora)
    if (est === 'baja' || est === 'congelado') return false
    const d = diasHasta(a.vence, finDeMes)
    return d <= 0 && diasHasta(a.vence, ahora) >= -15
  })
  const montoPorCobrar = porCobrar.reduce((t, a) => t + planDe(a.planId).precio, 0)

  // alumnos
  const activos = e.alumnos.filter((a) => !a.baja && diasHasta(a.vence, ahora) >= -30)
  const nuevos = e.alumnos.filter((a) => enMes(a.inicio))
  const bajas = e.alumnos.filter((a) => a.baja && enMes(a.baja.fecha))
  const sinAvisar = e.alumnos.filter((a) => !a.baja && diasHasta(a.vence, ahora) < -15)
  const alInicio = e.alumnos.filter((a) => a.inicio < ini.toISOString() && (!a.baja || a.baja.fecha >= ini.toISOString()))
  const siguen = alInicio.filter((a) => !a.baja && diasHasta(a.vence, fin) >= -15)
  const retencion = alInicio.length ? Math.round((siguen.length / alInicio.length) * 100) : 0
  const vencidos = activos.filter((a) => estadoDe(a, ahora) === 'vencido')
  const morosidad = activos.length ? Math.round((vencidos.length / activos.length) * 100) : 0
  const motivos = new Map<string, number>()
  e.alumnos.filter((a) => a.baja).forEach((a) => motivos.set(a.baja!.motivo, (motivos.get(a.baja!.motivo) ?? 0) + 1))
  e.interesados.filter((l) => l.motivo).forEach((l) => motivos.set(`${l.motivo} (interesado)`, (motivos.get(`${l.motivo} (interesado)`) ?? 0) + 1))

  // clases: promedio de alumnos por clase en las últimas 4 semanas
  const desde = sumarDias(ahora, -28)
  const porClase = new Map<string, number>()
  e.asistencias.filter((a) => a.fecha >= desde).forEach((a) => porClase.set(a.clase, (porClase.get(a.clase) ?? 0) + 1))
  const slots = HORARIO.flatMap((dia, i) => dia.map((c) => ({ ...c, dia: i })))
  const unicos = new Map<string, { hora: string; disciplina: string; aforo: number; veces: number }>()
  for (const s of slots) {
    const k = `${s.hora} ${s.disciplina}`
    const u = unicos.get(k)
    if (u) u.veces++
    else unicos.set(k, { hora: s.hora, disciplina: s.disciplina, aforo: s.aforo, veces: 1 })
  }
  const llenado = [...unicos.entries()]
    .map(([k, u]) => ({ k, prom: Math.round(((porClase.get(k) ?? 0) / (u.veces * 4)) * 10) / 10, aforo: u.aforo }))
    .sort((x, y) => y.prom / y.aforo - x.prom / x.aforo)
  const vacia = llenado.at(-1)

  const porMedio = MEDIOS.map((m) => ({ m, t: cobros.filter((c) => c.medio === m).reduce((s, c) => s + c.total, 0) }))
  const maxMedio = Math.max(1, ...porMedio.map((x) => x.t))

  return (
    <div className="anim-fade-up space-y-6">
      <PageTitle title="Números" porque="una academia puede tener clases llenas y aun así no ganar: el alquiler y los coaches corren todos los días. Aquí ves si te queda plata y qué clase cuesta más de lo que deja." subtitle={`${nombreMes[0].toUpperCase()}${nombreMes.slice(1)}${cual === 'este' ? ` · van ${diasCorridos} días` : ''}`} action={<Chips value={cual} onChange={setCual} options={[{ id: 'este', label: 'Este mes' }, { id: 'pasado', label: 'Mes pasado' }]} />} />

      <Card className="p-5 sm:p-6">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr_1.2fr]">
          <div>
            <div className="text-sm font-semibold text-muted">Entró</div>
            <div className="font-display text-4xl font-bold text-text">{soles(Math.round(ingresos))}</div>
            <Desglose filas={[['Mensualidades', mensualidades], ['Exámenes de grado', examenes], ['Tienda', tienda]]} />
          </div>
          <div>
            <div className="text-sm font-semibold text-muted">Salió</div>
            <div className="font-display text-4xl font-bold text-text">{soles(Math.round(gastos))}</div>
            <Desglose filas={[[`Coaches (${coaches.reduce((t, c) => t + c.k, 0)} clases)`, totalCoaches], ['Alquiler y servicios', totalFijos], ['Lo que costó lo vendido', costoTienda], ['Gastos de caja', gastosCaja]]} />
          </div>
          <div className={`p-5 ${queda >= 0 ? 'bg-emerald-600/10' : 'bg-red-500/10'}`} style={{ borderRadius: 'var(--a-radius)' }}>
            <div className="text-sm font-semibold text-muted">Te queda{cual === 'este' ? ' hasta hoy' : ''}</div>
            <div className={`display-stat ${queda >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{soles(Math.round(queda))}</div>
            <p className="mt-2 text-sm text-muted">Alquiler y servicios contados por los {diasCorridos} días{cual === 'este' ? ' que van' : ''}; coaches a {soles(COACH_PAGO_POR_CLASE)} por clase dictada.</p>
            {cual === 'este' && porCobrar.length > 0 && (
              <p className="mt-3 border-t border-border pt-3 text-[15px] text-text">
                Falta cobrar este mes: <strong>{soles(montoPorCobrar)}</strong> de {porCobrar.length} alumnos que vencen o ya vencieron.
              </p>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="display-sm text-text">Alumnos</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Dato n={activos.length} t="activos" />
            <Dato n={nuevos.length} t="nuevos" verde />
            <Dato n={bajas.length + sinAvisar.length} t="se fueron" rojo />
            <Dato n={`${retencion}%`} t="se quedaron" />
          </div>
          <p className="mt-4 text-[15px] text-text">
            {bajas.length} avisaron que se iban y {sinAvisar.length} dejaron de pagar sin avisar (vencidos hace más de 15 días).
          </p>
          <p className="mt-2 text-[15px] text-text">
            Morosidad: <strong className={morosidad > 12 ? 'text-red-600' : 'text-text'}>{morosidad}%</strong> de los activos tiene el plan vencido ({vencidos.length}).
          </p>
        </Card>

        <Card className="p-5">
          <h2 className="display-sm text-text">Por qué se van</h2>
          <div className="mt-4 space-y-2">
            {[...motivos.entries()]
              .sort((x, y) => y[1] - x[1])
              .map(([m, n]) => (
                <Barra key={m} label={m} valor={n} max={Math.max(...motivos.values())} texto={String(n)} />
              ))}
          </div>
          <p className="mt-3 text-sm text-muted">Se anota al dar de baja y cuando un interesado no sigue. Si «el precio» y «el horario» mandan, ya sabes qué mirar.</p>
        </Card>

        <Card className="p-5">
          <h2 className="display-sm text-text">¿Qué clases se llenan?</h2>
          <p className="text-sm text-muted">Promedio por clase, últimas 4 semanas</p>
          <div className="mt-4 space-y-2">
            {llenado.slice(0, 8).map((x) => (
              <Barra key={x.k} label={x.k} valor={x.prom} max={x.aforo} texto={`${x.prom} de ${x.aforo}`} />
            ))}
          </div>
          {vacia && vacia.prom / vacia.aforo < 0.35 && (
            <p className="mt-3 text-[15px] text-amber-800">
              La de <strong>{vacia.k}</strong> va con {vacia.prom} de {vacia.aforo}: el coach cuesta {soles(COACH_PAGO_POR_CLASE)} por clase. ¿La mueves o la juntas con otra?
            </p>
          )}
        </Card>

        <Card className="p-5">
          <h2 className="display-sm text-text">Cómo te pagan</h2>
          <div className="mt-4 space-y-2">
            {porMedio.map(({ m, t }) => (
              <Barra key={m} label={m} valor={t} max={maxMedio} texto={soles(Math.round(t))} color={COLOR_MEDIO[m]} />
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">Y por plan: {[...new Set(lineas.filter((l) => l.tipo === 'plan').map((l) => l.refId))].map((id) => `${planDe(id).nombre} ${lineas.filter((l) => l.refId === id).length}`).join(' · ')}</p>
        </Card>
      </div>
      <NotaDemo>Los coaches, el alquiler y los servicios son de ejemplo. En la versión real se cargan una vez y el pago de los coaches sale de su asistencia (como Personal en ILLAK).</NotaDemo>
    </div>
  )
}

function Desglose({ filas }: { filas: [string, number][] }) {
  return (
    <ul className="mt-3 space-y-1 text-[15px]">
      {filas.map(([t, n]) => (
        <li key={t} className="flex justify-between gap-3">
          <span className="text-muted">{t}</span>
          <span className="font-semibold text-text">{soles(Math.round(n))}</span>
        </li>
      ))}
    </ul>
  )
}

function Dato({ n, t, verde, rojo }: { n: ReactNode; t: string; verde?: boolean; rojo?: boolean }) {
  return (
    <div className="border border-border bg-surface2 p-3 text-center" style={{ borderRadius: 'var(--a-radius)' }}>
      <div className={`font-display text-3xl font-bold ${verde ? 'text-emerald-700' : rojo ? 'text-red-600' : 'text-text'}`}>{n}</div>
      <div className="text-xs text-muted">{t}</div>
    </div>
  )
}

function Barra({ label, valor, max, texto, color }: { label: string; valor: number; max: number; texto: string; color?: string }) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="truncate text-text">{label}</span>
        <span className="shrink-0 font-semibold text-text">{texto}</span>
      </div>
      <div className="mt-1 h-2.5 bg-surface2" style={{ borderRadius: 99 }}>
        <div className="h-full" style={{ width: `${Math.min(100, (valor / Math.max(1, max)) * 100)}%`, background: color ?? 'var(--a-primary)', borderRadius: 99 }} />
      </div>
    </div>
  )
}
