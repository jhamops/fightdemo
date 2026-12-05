/**
 * El asistente que contesta WhatsApp por la academia (simulado con reglas).
 *
 * La regla es la misma que en ILLAK: el SISTEMA sabe los datos (planes, horarios, dirección)
 * y el asistente solo los pone en palabras. Lo que no está en los datos no lo contesta:
 * se lo pasa al dueño. Salud, descuentos y reclamos siempre van al dueño.
 *
 * Los textos guardan {dueno}, {direccion}, {academia} y {coach} y se pintan con la marca de
 * cada academia al mostrarlos (la misma conversación sirve para Sparta y para Bulls).
 */
import type { AcademyConfig } from '../config/types'
import { HORARIO } from './horario'
import { coachesEnTexto } from './profesores'
import {
  diaLocal,
  diasHasta,
  indiceDelDia,
  inicioDelDia,
  PLANES,
  planDe,
  primerNombre,
  soles,
  sumarDias,
  type Chat,
  type Interesado,
  type MensajeChat,
  type Origen,
} from './domain'

export interface Respuesta {
  texto: string
  fuentes: string[]
  /** si la IA se lo pasa al dueño, por qué */
  pasa?: string
  disciplina?: string
  prueba?: { fecha: string; clase: string }
}

/** Lo que la IA sabe (sale del sistema) y lo que nunca contesta: se muestra tal cual en la pantalla. */
export const LO_QUE_SABE = [
  'Planes y precios',
  'Horarios, coaches y en qué días hay cada disciplina',
  'Dirección y formas de pago',
  'La primera clase es de prueba y gratis',
  'Qué traer: ropa cómoda, agua y toalla',
]
export const LO_QUE_TE_PASA = ['Lesiones y salud', 'Descuentos y precios especiales', 'Reclamos', 'Lo que no está en tus datos (no inventa)']

const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const ABR = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
const NOMBRE_DIA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

const DISCIPLINAS: [RegExp, string][] = [
  [/\b(nin[oa]s?|hij[oa]s?|kids|infantil|menor(es)?)\b/, 'Kids'],
  [/muay|thai/, 'Muay Thai'],
  [/\bmma\b|mixtas/, 'MMA'],
  [/\bbox/, 'Boxeo'],
  [/bjj|jiu|jitsu|brasilen/, 'BJJ'],
]

/** La disciplina que nombra un mensaje («cuánto cuesta el box» → Boxeo). */
export const disciplinaDe = (texto: string) => DISCIPLINAS.find(([re]) => re.test(norm(texto)))?.[1]

/** Lo que no está en los datos de la academia: se reconoce el tema para decir qué no sabe. */
const NO_SABE: [RegExp, string, string][] = [
  [/estacionamiento|parqueo|cochera|donde estaciono/, 'el estacionamiento', 'Lo del estacionamiento'],
  [/ducha|vestidor|locker|casillero/, 'las duchas', 'Lo de las duchas y vestidores'],
  [/clase(s)? (privada|personalizada)|personalizad/, 'las clases personalizadas', 'Lo de las clases personalizadas'],
]

const hhmm = (d: Date) => d.toTimeString().slice(0, 5)
const aMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5))

function listar(xs: string[]) {
  return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`
}

function clasesDe(disciplina: string) {
  return HORARIO.flatMap((clases, dia) => clases.filter((c) => c.disciplina.startsWith(disciplina)).map((c) => ({ ...c, dia })))
}

interface Rango {
  min?: number
  max?: number
  texto?: string
}

/** «salgo de trabajar a las 6», «en la noche», «temprano»… → qué horas le sirven. */
function preferencia(t: string): Rango {
  if (/(en|por) la manana|temprano/.test(t)) return { max: 12 * 60, texto: 'en la mañana' }
  const salgo = t.match(/(salgo|trabajo|estudio|llego)[^0-9]{0,30}(\d{1,2})/)
  if (salgo) {
    let h = Number(salgo[2])
    if (h < 12) h += 12
    return { min: h * 60, texto: `después de las ${h - 12}` }
  }
  if (/noche/.test(t)) return { min: 18 * 60, texto: 'en la noche' }
  if (/tarde/.test(t)) return { min: 13 * 60, max: 19 * 60, texto: 'en la tarde' }
  return {}
}

const dentro = (r: Rango, hora: string) => (r.min === undefined || aMin(hora) >= r.min) && (r.max === undefined || aMin(hora) <= r.max)

function resumenHorario(disciplina: string, r: Rango) {
  const porHora = new Map<string, number[]>()
  for (const c of clasesDe(disciplina)) {
    if (!dentro(r, c.hora)) continue
    porHora.set(c.hora, [...(porHora.get(c.hora) ?? []), c.dia])
  }
  return [...porHora.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([hora, dias]) => `${listar(dias.map((d) => ABR[d]))} ${hora}`)
    .join(' · ')
}

/** «mañana», «el lunes», «hoy»… → la fecha que pidió; null si no nombró un día. */
function diaPedido(t: string, ahora: Date): Date | null {
  if (/pasado manana/.test(t)) return new Date(sumarDias(ahora, 2))
  if (/\bhoy\b/.test(t)) return ahora
  const sinHoraDelDia = t.replace(/(en|por|de) la manana/g, ' ')
  if (/\bmanana\b/.test(sinHoraDelDia)) return new Date(sumarDias(ahora, 1))
  const i = DIAS.findIndex((d) => new RegExp(`\\b${d}\\b`).test(t))
  if (i < 0) return null
  return new Date(sumarDias(ahora, (i - indiceDelDia(ahora) + 7) % 7))
}

function horaPedida(t: string): number | null {
  const m = t.match(/a las (\d{1,2})(?::(\d{2}))?/)
  return m ? Number(m[1]) * 60 + Number(m[2] ?? 0) : null
}

function cuandoEs(dia: Date, ahora: Date) {
  const d = diasHasta(dia.toISOString(), ahora)
  const nombre = NOMBRE_DIA[indiceDelDia(dia)]
  if (d === 0) return 'hoy'
  if (d === 1) return `mañana ${nombre}`
  return `el ${nombre} ${dia.getDate()}`
}

function precios(disciplina?: string) {
  if (disciplina === 'Kids') {
    const k = planDe('p6')
    return `Kids: ${soles(k.precio)} al mes (${k.clases} clases).`
  }
  const adultos = PLANES.filter((p) => p.id !== 'p6')
  return `${disciplina ? `${disciplina}: ` : ''}${adultos.map((p) => `${p.nombre} ${soles(p.precio)}`).join(' · ')}.`
}

const CTA = 'La primera clase es de prueba y es gratis. ¿Qué día te queda?'

/**
 * Contesta un mensaje. `chat` trae lo que ya se sabe (disciplina, si ya agendó).
 * `ahora` es la hora del mensaje (para «mañana» o «hoy»).
 */
export function responder(chat: Pick<Chat, 'nombre' | 'disciplina' | 'prueba'>, texto: string, ahora: Date): Respuesta {
  const t = norm(texto)
  const nombre = primerNombre(chat.nombre)
  const disciplina = DISCIPLINAS.find(([re]) => re.test(t))?.[1] ?? chat.disciplina
  const partes: string[] = []
  const fuentes = new Set<string>()
  let pasa: string | undefined
  let prueba: Respuesta['prueba']

  // 1. Lo que siempre va al dueño
  if (/lesion|lesionad|operad|cirug|dolor|hernia|embaraz|asma|fractur|rodilla|hombro|columna|espalda|corazon|presion alta/.test(t)) {
    pasa = 'Pregunta de salud'
    partes.push(`Sobre la lesión prefiero no contestarte yo: eso lo tiene que ver el {coach}. Ya le pasé tu mensaje a {dueno} y te escribe hoy.`)
  } else if (/descuento|promo|oferta|rebaja|precio especial|mas barato|dos personas|\b2 amigos|amigos|pareja|hermanos|corporativ/.test(t)) {
    pasa = 'Pide descuento'
    partes.push(`Los descuentos los decide {dueno}, así que ya le pasé tu mensaje 🙌`)
  } else if (/reclamo|queja|devolu|estafa|me cobraron|mal servicio|molest/.test(t)) {
    pasa = 'Reclamo'
    partes.push(`Lamento eso, ${nombre}. Ya se lo pasé a {dueno} para que te responda él mismo hoy.`)
  }

  // 2. Lo que se contesta con datos
  let dia = diaPedido(t, ahora)
  const rango = preferencia(t)
  if (dia && disciplina && !pasa) {
    const delDia = (d: Date) =>
      HORARIO[indiceDelDia(d)].filter((c) => c.disciplina.startsWith(disciplina) && (diaLocal(d) !== diaLocal(ahora) || c.hora > hhmm(ahora)))
    let clases = delDia(dia)
    // «el viernes» dicho un viernes de noche es el de la otra semana
    if (!clases.length && diaLocal(dia) === diaLocal(ahora) && !/\bhoy\b/.test(t)) {
      dia = new Date(sumarDias(dia, 7))
      clases = delDia(dia)
    }
    const conRango = clases.filter((c) => dentro(rango, c.hora))
    const h = horaPedida(t)
    const candidatas = conRango.length ? conRango : rango.texto ? [] : clases
    const elegida =
      h === null
        ? candidatas[0]
        : [...candidatas].sort((a, b) => Math.min(Math.abs(aMin(a.hora) - h), Math.abs(aMin(a.hora) - h - 720)) - Math.min(Math.abs(aMin(b.hora) - h), Math.abs(aMin(b.hora) - h - 720)))[0]
    fuentes.add('Horarios')
    if (elegida) {
      prueba = { fecha: inicioDelDia(dia).toISOString(), clase: `${elegida.hora} ${elegida.disciplina}` }
      fuentes.add('Dirección')
      partes.push(
        `¡Listo, ${nombre}! Te separé tu clase de prueba gratis: ${cuandoEs(dia, ahora)} a las ${elegida.hora}, ${elegida.disciplina} con el {coach} ${elegida.coach}.`,
        `Trae ropa cómoda, agua y toalla${disciplina === 'Kids' ? ', y que venga con un adulto la primera vez' : ''}. Estamos en {direccion}.`,
        `Un día antes te recuerdo por aquí 👊`,
      )
    } else {
      partes.push(
        `${cuandoEs(dia, ahora)[0].toUpperCase()}${cuandoEs(dia, ahora).slice(1)} no hay ${disciplina}${rango.texto ? ` ${rango.texto}` : ''}. Los horarios son: ${resumenHorario(disciplina, {})}. ¿Cuál te queda?`,
      )
    }
  } else if (dia && !disciplina && !pasa) {
    partes.push(`¡Claro! ¿Para qué disciplina? Tenemos MMA, Muay Thai, Boxeo, BJJ y Kids.`)
  } else {
    const preguntaPrecio = /cuanto|precio|cuesta|costo|tarifa|mensualidad|plan(es)?\b|cobran/.test(t)
    const preguntaHorario = /horario|hora|que dias|dias|turno/.test(t) || rango.texto !== undefined
    const preguntaDonde = /donde|direccion|ubicacion|ubicad|quedan|local/.test(t)
    const preguntaPago = /yape|plin|tarjeta|efectivo|como pago|formas de pago|pagar/.test(t)
    const preguntaPrueba = /prueba|probar|gratis|primera clase/.test(t)

    // Solo nombró la disciplina («info de muay thai») → precios y horarios. Si preguntó otra cosa, solo eso.
    const implicito = !!disciplina && !pasa && !preguntaHorario && !preguntaDonde && !preguntaPago
    if (preguntaPrecio || implicito) {
      partes.push(precios(disciplina))
      fuentes.add('Planes')
    }
    if (disciplina && (preguntaHorario || preguntaPrecio || implicito)) {
      const h = resumenHorario(disciplina, rango)
      partes.push(h ? `Horarios de ${disciplina}${rango.texto ? ` ${rango.texto}` : ''}: ${h}.` : `${disciplina} no tiene clases ${rango.texto}; los horarios son: ${resumenHorario(disciplina, {})}.`)
      fuentes.add('Horarios')
    } else if (preguntaHorario && !disciplina) {
      partes.push(`¿De qué disciplina? Tenemos MMA, Muay Thai, Boxeo, BJJ y Kids, y te paso los horarios.`)
    }
    if (preguntaDonde) {
      partes.push(`Estamos en {direccion}.`)
      fuentes.add('Dirección')
    }
    if (preguntaPago) {
      partes.push(`Puedes pagar con Yape, Plin, efectivo o tarjeta, y tu boleta te llega por WhatsApp.`)
      fuentes.add('Formas de pago')
    }
    const noSabe = NO_SABE.filter(([re]) => re.test(t))
    if (noSabe.length && !pasa) {
      pasa = `No sabe: ${listar(noSabe.map(([, tema]) => tema))}`
      partes.push(`${noSabe[0][2]} no lo tengo en mis datos y no te quiero inventar: ya se lo pregunté a {dueno} y te responde hoy.`)
    }
    if (!partes.length || (pasa && partes.length === 1 && !disciplina)) {
      if (/^(hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|alo)\b[\s!.,]*$/.test(t.trim())) {
        partes.push(`¡Hola! Soy el asistente de {academia} 🥊 ¿Qué disciplina te interesa? Tenemos MMA, Muay Thai, Boxeo, BJJ y Kids.`)
      } else if (/gracias|listo|ok\b|perfecto|dale|genial|ya\b|de acuerdo/.test(t) && !pasa) {
        partes.push(chat.prueba ? `¡A ti, ${nombre}! Nos vemos en tu clase 💪` : `¡De nada! Aquí estoy si necesitas algo más 🙌`)
      } else if (!pasa) {
        pasa = 'No supo contestar'
        partes.push(`Esa no la sé y no te quiero inventar. Le pregunté a {dueno}; te responde hoy.`)
      }
    } else if (!chat.prueba && !pasa && (disciplina || preguntaPrueba)) {
      partes.push(CTA)
      fuentes.add('Reglas de la academia')
    }
  }

  return { texto: partes.join('\n\n'), fuentes: [...fuentes], pasa, disciplina, prueba }
}

let n = 0
const idMsj = () => `mc${Date.now().toString(36)}${(n++).toString(36)}`

export function mensaje(de: MensajeChat['de'], texto: string, fecha: Date, fuentes?: string[]): MensajeChat {
  return { id: idMsj(), de, texto, fecha: fecha.toISOString(), fuentes }
}

/** Suma la respuesta de la IA al chat (y lo que aprendió: disciplina, prueba, si lo pasa). */
export function conRespuesta(chat: Chat, r: Respuesta, cuando: Date): Chat {
  return {
    ...chat,
    disciplina: r.disciplina ?? chat.disciplina,
    prueba: r.prueba ?? chat.prueba,
    estado: r.pasa ? 'te_espera' : chat.estado,
    motivo: r.pasa ?? chat.motivo,
    mensajes: [...chat.mensajes, mensaje('ia', r.texto, cuando, r.fuentes)],
  }
}

/** Pinta los textos con la marca de la academia. */
export function pintar(texto: string, a: AcademyConfig) {
  return texto
    .replaceAll('{dueno}', duenoDe(a))
    .replaceAll('{direccion}', a.landing.address)
    .replaceAll('{academia}', a.name)
    .replaceAll('{coach}', a.terminology.coach.toLowerCase())
    .replace(/[\s\S]*/, (t) => coachesEnTexto(a.id, t))
}

export const duenoDe = (a: AcademyConfig) => (a.id === 'sparta' ? 'Omar' : 'Farid')

// ---- conversaciones de anoche y de esta mañana (para que la demo arranque con historia) ----

interface Semilla {
  id: string
  nombre: string
  celular: string
  origen: Origen
  textos: string[]
  empieza: Date
}

function conversar(s: Semilla): Chat {
  let chat: Chat = { id: s.id, nombre: s.nombre, celular: s.celular, origen: s.origen, mensajes: [], estado: 'ia' }
  let t = s.empieza.getTime()
  for (const texto of s.textos) {
    chat = { ...chat, mensajes: [...chat.mensajes, mensaje('cliente', texto, new Date(t))] }
    t += 9_000
    chat = conRespuesta(chat, responder(chat, texto, new Date(t)), new Date(t))
    t += 4 * 60_000
  }
  return chat
}

export function chatsDeEjemplo(ahora: Date): { chats: Chat[]; interesados: Interesado[] } {
  const hoy0 = inicioDelDia(ahora)
  const a = (h: number, m: number, diasAtras: number, siNoHaceMin: number) => {
    const d = new Date(hoy0)
    d.setDate(d.getDate() - diasAtras)
    d.setHours(h, m, 0, 0)
    return d < ahora ? d : new Date(ahora.getTime() - siNoHaceMin * 60_000)
  }
  const empiezaAndres = a(23, 14, 1, 600)
  const diaMma = [1, 2, 3, 4, 5, 6, 7].map((d) => new Date(sumarDias(empiezaAndres, d))).find((d) => HORARIO[indiceDelDia(d)].some((c) => c.disciplina.startsWith('MMA') && c.hora >= '18:00'))!
  const semillas: Semilla[] = [
    { id: 'ch1', nombre: 'Andrés Quispe Huamán', celular: '987 220 413', origen: 'Instagram', empieza: empiezaAndres, textos: ['Buenas noches, cuánto cuesta MMA? salgo de trabajar a las 6', `ya, el ${NOMBRE_DIA[indiceDelDia(diaMma)]} en la noche puedo?`] },
    { id: 'ch2', nombre: 'Patricia Lazo Ramos', celular: '964 731 552', origen: 'Facebook', empieza: a(7, 2, 0, 140), textos: ['Hola, tienen clases para niños? mi hija tiene 7 años'] },
    { id: 'ch3', nombre: 'Jimena Torres Ccori', celular: '941 086 275', origen: 'TikTok', empieza: a(8, 40, 0, 45), textos: ['hola, quiero empezar muay thai pero tengo una lesión en la rodilla, puedo?'] },
  ]
  const chats = semillas.map(conversar)
  const interesados: Interesado[] = chats.map((c, i) => ({
    id: `lw${i + 1}`,
    nombre: c.nombre,
    celular: c.celular,
    disciplina: c.disciplina ?? 'MMA',
    origen: c.origen,
    etapa: c.prueba ? 'agendo' : 'pregunto',
    creado: c.mensajes[0].fecha,
    contactado: c.mensajes[1]?.fecha,
    prueba: c.prueba,
  }))
  return { chats: chats.map((c, i) => ({ ...c, interesadoId: interesados[i].id })), interesados }
}

/** Cómo diría el cliente el próximo día que hay esa clase («mañana», «el martes»), para que la demo agende. */
export function proximoDiaCon(disciplina: string, ahora: Date, desde = '00:00'): string {
  for (let d = 1; d <= 7; d++) {
    const dia = new Date(sumarDias(ahora, d))
    if (HORARIO[indiceDelDia(dia)].some((c) => c.disciplina.startsWith(disciplina) && c.hora >= desde)) return d === 1 ? 'mañana' : `el ${NOMBRE_DIA[indiceDelDia(dia)]}`
  }
  return 'mañana'
}

/** Lo que el dueño contesta con un toque, según por qué la IA se lo pasó. */
export function respuestasRapidas(chat: Chat): string[] {
  const n = primerNombre(chat.nombre)
  if (chat.motivo === 'Pregunta de salud')
    return [`Hola ${n}, soy {dueno}. Con la rodilla puedes empezar suave: avísale al {coach} antes de la clase y adaptamos los ejercicios. ¿Te separo una prueba?`, `Hola ${n}, soy {dueno}. Mejor primero que te vea un médico y luego vienes; te guardo la prueba gratis 💪`]
  if (chat.motivo === 'Pide descuento')
    return [`Hola ${n}, soy {dueno} 👋 Si se inscriben los dos, el primer mes les queda a S/ 100 cada uno. ¿Les separo una prueba?`, `Hola ${n}, soy {dueno}. Descuento no tenemos, pero la primera clase es gratis para los dos. ¿Qué día pueden?`]
  if (chat.motivo?.startsWith('No sabe: el estacionamiento')) return [`Hola ${n}, soy {dueno}. Estacionamiento propio no tenemos, pero en la cuadra se estaciona sin problema 👍`]
  return [`Hola ${n}, soy {dueno}. `]
}
