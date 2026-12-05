/**
 * Los mensajes que una academia manda por WhatsApp (recordar, dar la bienvenida, recuperar al que
 * dejó de venir). La lista de «qué toca hoy» sale de los datos: nadie tiene que acordarse.
 */
import type { AcademyConfig } from '../config/types'
import {
  asistenciasDe,
  cumpleHoy,
  detalleDelEstado,
  diaLocal,
  diasHasta,
  diasSinVenir,
  DIAS_SIN_VENIR,
  estadoDe,
  fechaCorta,
  planDe,
  primerNombre,
  progresoDeGrado,
  soles,
  type Alumno,
  type Asistencia,
  type Interesado,
  type Mensaje,
  type TipoMensaje,
} from './domain'

export interface Pendiente {
  clave: string
  tipo: TipoMensaje
  paraId: string
  esInteresado?: boolean
  nombre: string
  celular: string
  titulo: string
  detalle: string
  texto: string
  /** menor = más urgente */
  prioridad: number
}

export const TIPOS: Record<TipoMensaje, { nombre: string; cuando: string; categoria: 'cobro' | 'retencion' | 'venta' | 'cariño' }> = {
  vence_pronto: { nombre: 'Le falta poco para vencer', cuando: '3 días antes de que venza', categoria: 'cobro' },
  vence_hoy: { nombre: 'Vence hoy', cuando: 'El día que vence', categoria: 'cobro' },
  vencido: { nombre: 'Ya venció', cuando: 'Del 1.er al 15.º día de vencido', categoria: 'cobro' },
  bienvenida: { nombre: 'Bienvenida', cuando: 'Después de su 1.ª clase', categoria: 'retencion' },
  tercera: { nombre: '¿Cómo vas?', cuando: 'Después de su 3.ª clase', categoria: 'retencion' },
  te_extranamos: { nombre: 'Te extrañamos', cuando: `Si no viene hace ${DIAS_SIN_VENIR} días o más`, categoria: 'retencion' },
  cumple: { nombre: 'Cumpleaños', cuando: 'El día de su cumpleaños', categoria: 'cariño' },
  examen: { nombre: 'Listo para su examen', cuando: 'Cuando junta las clases del grado', categoria: 'cariño' },
  prueba: { nombre: 'Recordar la clase de prueba', cuando: 'El día antes y el mismo día', categoria: 'venta' },
  interesado: { nombre: 'Contestar al interesado', cuando: 'Apenas escribe (el que responde primero, inscribe)', categoria: 'venta' },
}

interface Ctx {
  academia: AcademyConfig
  ahora: Date
}

function saludo(a: Alumno): string {
  return a.apoderado ? `Hola ${primerNombre(a.apoderado.nombre)}` : `Hola ${primerNombre(a.nombre)}`
}

function deQuien(a: Alumno): string {
  return a.apoderado ? `el plan de ${primerNombre(a.nombre)}` : 'tu plan'
}

export function textoParaAlumno(tipo: TipoMensaje, a: Alumno, asistencias: Asistencia[], { academia, ahora }: Ctx): string {
  const plan = planDe(a.planId)
  const n = primerNombre(a.nombre)
  const yape = academia.landing.whatsapp
  switch (tipo) {
    case 'vence_pronto':
      return `${saludo(a)} 👋 ${deQuien(a)[0].toUpperCase() + deQuien(a).slice(1)} (${plan.nombre}) en ${academia.name} vence el ${fechaCorta(a.vence)}. Puedes renovar por Yape (${soles(plan.precio)}) al ${yape} o en recepción. ¡Te esperamos! 🥊`
    case 'vence_hoy':
      return `${saludo(a)}, hoy vence ${deQuien(a)} (${plan.nombre}). Si renuevas hoy no se pierde ningún día 💪 Yape ${soles(plan.precio)} al ${yape}.`
    case 'vencido':
      return `${saludo(a)}, ${deQuien(a)} venció el ${fechaCorta(a.vence)}. ¿Todo bien? Si quieres seguir, renueva por Yape (${soles(plan.precio)}) al ${yape} y te lo activamos al toque.`
    case 'bienvenida':
      return `¡Bienvenido a ${academia.name}, ${n}! 🙌 ¿Cómo te sentiste en tu primera clase? Cualquier duda nos escribes. Te esperamos en la próxima.`
    case 'tercera':
      return `${n}, ya llevas 3 clases 🔥 ¿Cómo vas? Si algo te cuesta o te duele, cuéntale al ${academia.terminology.coach.toLowerCase()}: estamos para ayudarte.`
    case 'te_extranamos': {
      const d = diasSinVenir(a, asistencias, ahora) ?? 0
      return `${saludo(a)}, te extrañamos en ${academia.name} 🥊 Hace ${d} días no te vemos. ¿Todo bien? Tu plan sigue activo hasta el ${fechaCorta(a.vence)}.`
    }
    case 'cumple':
      return `¡Feliz cumpleaños, ${n}! 🎂 Todo el equipo de ${academia.name} te saluda. Hoy la clase va por ti.`
    case 'examen': {
      const p = progresoDeGrado(a, asistencias)
      return `${n}, ¡ya juntaste tus ${p.requeridas} clases para el examen de ${p.siguiente}! 🥋 El próximo examen es el sábado (${soles(p.examen)}). ¿Te apuntamos?`
    }
    default:
      return ''
  }
}

export function textoParaInteresado(tipo: 'prueba' | 'interesado', l: Interesado, { academia, ahora }: Ctx): string {
  const n = primerNombre(l.nombre)
  if (tipo === 'prueba' && l.prueba) {
    const cuando = diasHasta(l.prueba.fecha, ahora) === 0 ? 'hoy' : diasHasta(l.prueba.fecha, ahora) === 1 ? 'mañana' : `el ${fechaCorta(l.prueba.fecha)}`
    return `Hola ${n} 👋 Te esperamos ${cuando} a las ${l.prueba.clase.split(' ')[0]} para tu clase de prueba de ${l.disciplina}. Trae ropa cómoda y agua. Estamos en ${academia.landing.address}.`
  }
  return `Hola ${n}, gracias por escribir a ${academia.name} 👋 Tu primera clase de ${l.disciplina} es gratis. ¿Qué día te queda mejor? Tenemos clases de lunes a sábado en la mañana y en la noche.`
}

/** Lo que toca mandar hoy, del más urgente al menos. Lo ya mandado hoy no vuelve a salir. */
export function pendientesDeHoy(
  alumnos: Alumno[],
  asistencias: Asistencia[],
  interesados: Interesado[],
  mensajes: Mensaje[],
  ctx: Ctx,
): Pendiente[] {
  const { ahora } = ctx
  const hoy = diaLocal(ahora)
  const enviados = new Set(mensajes.map((m) => m.clave))
  const out: Pendiente[] = []
  const add = (p: Omit<Pendiente, 'clave'>) => {
    const clave = `${p.tipo}:${p.paraId}:${hoy}`
    if (!enviados.has(clave)) out.push({ ...p, clave })
  }

  for (const a of alumnos) {
    const e = estadoDe(a, ahora)
    if (e === 'baja') continue
    const cel = a.apoderado?.celular ?? a.celular
    const base = { paraId: a.id, nombre: a.nombre, celular: cel }
    const texto = (t: TipoMensaje) => textoParaAlumno(t, a, asistencias, ctx)
    const d = diasHasta(a.vence, ahora)

    if (e !== 'congelado') {
      if (d === 0) add({ ...base, tipo: 'vence_hoy', titulo: a.nombre, detalle: 'Vence hoy', texto: texto('vence_hoy'), prioridad: 1 })
      else if (d > 0 && d <= 3) add({ ...base, tipo: 'vence_pronto', titulo: a.nombre, detalle: detalleDelEstado(a, ahora), texto: texto('vence_pronto'), prioridad: 2 })
      else if (d < 0 && d >= -15) add({ ...base, tipo: 'vencido', titulo: a.nombre, detalle: `${detalleDelEstado(a, ahora)} · debe ${soles(planDe(a.planId).precio)}`, texto: texto('vencido'), prioridad: 0 })
    }

    const propias = asistenciasDe(a.id, asistencias)
    const ultima = propias[0]
    const reciente = ultima && -diasHasta(ultima.fecha, ahora) <= 2
    if (propias.length === 1 && reciente) add({ ...base, celular: a.celular, tipo: 'bienvenida', titulo: a.nombre, detalle: 'Vino a su primera clase', texto: texto('bienvenida'), prioridad: 3 })
    if (propias.length === 3 && reciente) add({ ...base, celular: a.celular, tipo: 'tercera', titulo: a.nombre, detalle: 'Ya lleva 3 clases', texto: texto('tercera'), prioridad: 4 })

    const sin = diasSinVenir(a, asistencias, ahora)
    if ((e === 'al_dia' || e === 'por_vencer') && sin !== null && sin >= DIAS_SIN_VENIR)
      add({ ...base, tipo: 'te_extranamos', titulo: a.nombre, detalle: `No viene hace ${sin} días (y tiene el plan pagado)`, texto: texto('te_extranamos'), prioridad: 2 })

    if (cumpleHoy(a.nacimiento, ahora)) add({ ...base, celular: a.celular, tipo: 'cumple', titulo: a.nombre, detalle: 'Cumple años hoy 🎂', texto: texto('cumple'), prioridad: 5 })

    const g = progresoDeGrado(a, asistencias)
    if (g.listo) add({ ...base, celular: a.celular, tipo: 'examen', titulo: a.nombre, detalle: `Listo para ${g.siguiente} (${g.hechas} clases)`, texto: texto('examen'), prioridad: 6 })
  }

  for (const l of interesados) {
    const base = { paraId: l.id, esInteresado: true, nombre: l.nombre, celular: l.celular }
    if (l.etapa === 'pregunto' && !l.contactado)
      add({ ...base, tipo: 'interesado', titulo: l.nombre, detalle: `Preguntó por ${l.disciplina} · ${l.origen}`, texto: textoParaInteresado('interesado', l, ctx), prioridad: 0 })
    if (l.etapa === 'agendo' && l.prueba) {
      const d = diasHasta(l.prueba.fecha, ahora)
      if (d === 0 || d === 1)
        add({ ...base, tipo: 'prueba', titulo: l.nombre, detalle: `Clase de prueba ${d === 0 ? 'hoy' : 'mañana'} ${l.prueba.clase}`, texto: textoParaInteresado('prueba', l, ctx), prioridad: 1 })
    }
  }

  return out.sort((x, y) => x.prioridad - y.prioridad)
}
