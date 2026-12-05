/**
 * Reglas del negocio de una academia (simuladas, pero con la lógica real).
 * Todo lo que decide un estado, una fecha o un monto vive aquí: las pantallas solo lo muestran.
 */

// ---------- Tipos ----------

export type Medio = 'YAPE' | 'EFECTIVO' | 'PLIN' | 'TARJETA'
export const MEDIOS: Medio[] = ['YAPE', 'EFECTIVO', 'PLIN', 'TARJETA']
export type TipoComprobante = 'BOLETA' | 'NOTA'

export interface Plan {
  id: string
  nombre: string
  precio: number
  dias: number
  /** null = ilimitadas */
  clases: number | null
  detalle: string
  destacado?: boolean
}

export interface Grado {
  nombre: string
  desde: string
}

export interface Apoderado {
  nombre: string
  celular: string
  parentesco: string
}

export interface Nota {
  fecha: string
  texto: string
}

export interface Congelado {
  desde: string
  hasta: string
  motivo: string
}

export interface Baja {
  fecha: string
  motivo: string
  constancia: string
}

export type Origen = 'Instagram' | 'TikTok' | 'Facebook' | 'Recomendado' | 'Pasó por la puerta' | 'Página web'
export const ORIGENES: Origen[] = ['Instagram', 'TikTok', 'Facebook', 'Recomendado', 'Pasó por la puerta', 'Página web']

export interface Alumno {
  id: string
  nombre: string
  dni: string
  celular: string
  nacimiento: string
  disciplina: string
  planId: string
  inicio: string
  vence: string
  foto: string
  origen: Origen
  grado: Grado
  apoderado?: Apoderado
  notas: Nota[]
  congelado?: Congelado
  baja?: Baja
}

export type TipoLinea = 'plan' | 'producto' | 'examen'

export interface Linea {
  tipo: TipoLinea
  refId: string
  descripcion: string
  cantidad: number
  precio: number
}

export interface Cobro {
  id: string
  numero: string
  tipo: TipoComprobante
  alumnoId?: string
  cliente: string
  dni?: string
  lineas: Linea[]
  total: number
  medio: Medio
  fecha: string
  yapeId?: string
  venceAntes?: string
  venceNuevo?: string
}

export interface Asistencia {
  id: string
  alumnoId: string
  fecha: string
  clase: string
  /** entró con el plan vencido y recepción lo dejó pasar */
  debia?: boolean
}

export type Etapa = 'pregunto' | 'agendo' | 'vino' | 'inscrito' | 'perdido'

export interface Interesado {
  id: string
  nombre: string
  celular: string
  disciplina: string
  origen: Origen
  etapa: Etapa
  creado: string
  prueba?: { fecha: string; clase: string }
  motivo?: string
  alumnoId?: string
  contactado?: string
}

/** Una conversación de WhatsApp con un interesado. Lo que dice la IA guarda de qué datos lo sacó. */
export type QuienEscribe = 'cliente' | 'ia' | 'equipo'
export interface MensajeChat {
  id: string
  de: QuienEscribe
  texto: string
  fecha: string
  fuentes?: string[]
}
/** ia = la IA lo lleva · te_espera = la IA lo pasó al dueño · atendido = el dueño lo tomó (la IA se calla) */
export type EstadoChat = 'ia' | 'te_espera' | 'atendido'
export interface Chat {
  id: string
  nombre: string
  celular: string
  origen: Origen
  interesadoId?: string
  disciplina?: string
  prueba?: { fecha: string; clase: string }
  mensajes: MensajeChat[]
  estado: EstadoChat
  motivo?: string
}

export interface Producto {
  id: string
  nombre: string
  precio: number
  costo: number
  stock: number
  minimo: number
  categoria: 'Equipo' | 'Ropa' | 'Bebidas'
}

export interface Movimiento {
  id: string
  fecha: string
  tipo: 'gasto' | 'ingreso'
  descripcion: string
  monto: number
}

export interface Cierre {
  id: string
  fecha: string
  esperado: Record<Medio, number>
  /** null = no lo contó (vacío no es cero) */
  contado: Record<Medio, number | null>
}

export interface YapeEntrante {
  id: string
  de: string
  monto: number
  fecha: string
  cobroId?: string
  /** «es otra cosa»: no era de un alumno */
  aparte?: string
}

export type TipoMensaje =
  | 'vence_pronto'
  | 'vence_hoy'
  | 'vencido'
  | 'bienvenida'
  | 'tercera'
  | 'te_extranamos'
  | 'cumple'
  | 'prueba'
  | 'interesado'
  | 'examen'

export interface Mensaje {
  id: string
  fecha: string
  clave: string
  tipo: TipoMensaje | 'comprobante' | 'constancia' | 'libre'
  para: string
  texto: string
  auto?: boolean
}

export interface Reserva {
  alumnoId: string
  dia: string
  hora: string
}

export interface ClaseDelHorario {
  hora: string
  disciplina: string
  coach: string
  aforo: number
}

// ---------- Fechas ----------

const DIA_MS = 86_400_000

export function inicioDelDia(d: Date | string): Date {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

/** Días de calendario entre hoy y la fecha (negativo = ya pasó). */
export function diasHasta(iso: string, ahora = new Date()): number {
  return Math.round((inicioDelDia(iso).getTime() - inicioDelDia(ahora).getTime()) / DIA_MS)
}

export function sumarDias(iso: string | Date, dias: number): string {
  const d = new Date(iso)
  d.setDate(d.getDate() + dias)
  return d.toISOString()
}

/** «2026-12-05» en hora local (nunca recortando el ISO, que da el día UTC). */
export function diaLocal(iso: string | Date): string {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const esHoy = (iso: string, ahora = new Date()) => diaLocal(iso) === diaLocal(ahora)

export const fechaCorta = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }).replace('.', '')

export const fechaLarga = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })

export const hora = (iso: string) =>
  new Date(iso).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false })

export function haceCuanto(iso: string, ahora = new Date()): string {
  const d = -diasHasta(iso, ahora)
  if (d <= 0) {
    const min = Math.round((ahora.getTime() - new Date(iso).getTime()) / 60000)
    if (min < 1) return 'recién'
    if (min < 60) return `hace ${min} min`
    return `hoy ${hora(iso)}`
  }
  if (d === 1) return 'ayer'
  return `hace ${d} días`
}

export function enCuanto(iso: string, ahora = new Date()): string {
  const d = diasHasta(iso, ahora)
  if (d === 0) return 'hoy'
  if (d === 1) return 'mañana'
  if (d === -1) return 'ayer'
  if (d < 0) return `hace ${-d} días`
  return `en ${d} días`
}

export function edad(nacimiento: string, ahora = new Date()): number {
  const n = new Date(nacimiento)
  let e = ahora.getFullYear() - n.getFullYear()
  if (ahora.getMonth() < n.getMonth() || (ahora.getMonth() === n.getMonth() && ahora.getDate() < n.getDate())) e--
  return e
}

export function cumpleHoy(nacimiento: string, ahora = new Date()): boolean {
  const n = new Date(nacimiento)
  return n.getDate() === ahora.getDate() && n.getMonth() === ahora.getMonth()
}

// ---------- Plata ----------

export const soles = (n: number) =>
  `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`

export const soles2 = (n: number) => `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** Tolerancia del arqueo: una diferencia menor no es faltante (como en ILLAK). */
export const TOLERANCIA_CAJA = 0.5

// ---------- Planes ----------

export const PLANES: Plan[] = [
  { id: 'p1', nombre: 'Mensual ilimitado', precio: 120, dias: 30, clases: null, detalle: 'Todas las clases del mes', destacado: true },
  { id: 'p2', nombre: '12 clases', precio: 100, dias: 30, clases: 12, detalle: '3 por semana' },
  { id: 'p3', nombre: '8 clases', precio: 80, dias: 30, clases: 8, detalle: '2 por semana' },
  { id: 'p4', nombre: 'Competidor', precio: 150, dias: 30, clases: null, detalle: 'Ilimitado + sparring de los viernes' },
  { id: 'p5', nombre: 'Trimestral', precio: 320, dias: 90, clases: null, detalle: '3 meses ilimitados (ahorra S/ 40)' },
  { id: 'p6', nombre: 'Kids', precio: 90, dias: 30, clases: 8, detalle: 'Martes y jueves 5 pm' },
]

export const planDe = (id: string) => PLANES.find((p) => p.id === id) ?? PLANES[0]

/** Si pagó con hasta 7 días de atraso, el plan corre desde que venció; si no, desde hoy. */
export const DIAS_DE_GRACIA = 7

export function nuevoVencimiento(a: Pick<Alumno, 'vence'>, plan: Plan, ahora = new Date()): string {
  const atraso = -diasHasta(a.vence, ahora)
  const base = atraso > DIAS_DE_GRACIA ? ahora.toISOString() : a.vence
  return sumarDias(base, plan.dias)
}

// ---------- Estado del alumno ----------

export type EstadoAlumno = 'al_dia' | 'por_vencer' | 'vencido' | 'congelado' | 'baja'

export const DIAS_POR_VENCER = 5

export function estadoDe(a: Alumno, ahora = new Date()): EstadoAlumno {
  if (a.baja) return 'baja'
  if (a.congelado && diasHasta(a.congelado.hasta, ahora) >= 0) return 'congelado'
  const d = diasHasta(a.vence, ahora)
  if (d < 0) return 'vencido'
  if (d <= DIAS_POR_VENCER) return 'por_vencer'
  return 'al_dia'
}

export const ESTADO_TEXTO: Record<EstadoAlumno, string> = {
  al_dia: 'Al día',
  por_vencer: 'Por vencer',
  vencido: 'Vencido',
  congelado: 'Congelado',
  baja: 'Se fue',
}

export const ESTADO_TONO: Record<EstadoAlumno, 'green' | 'amber' | 'red' | 'neutral' | 'primary'> = {
  al_dia: 'green',
  por_vencer: 'amber',
  vencido: 'red',
  congelado: 'primary',
  baja: 'neutral',
}

/** «Vence en 3 días», «Venció hace 6 días», «Congelado hasta el 12 dic». */
export function detalleDelEstado(a: Alumno, ahora = new Date()): string {
  const e = estadoDe(a, ahora)
  if (e === 'baja') return `Se fue el ${fechaCorta(a.baja!.fecha)}`
  if (e === 'congelado') return `Congelado hasta el ${fechaCorta(a.congelado!.hasta)}`
  const d = diasHasta(a.vence, ahora)
  if (d < 0) return `Venció ${enCuanto(a.vence, ahora)}`
  if (d === 0) return 'Vence hoy'
  return `Vence ${enCuanto(a.vence, ahora)}`
}

export function asistenciasDe(alumnoId: string, asistencias: Asistencia[]): Asistencia[] {
  return asistencias.filter((x) => x.alumnoId === alumnoId).sort((x, y) => y.fecha.localeCompare(x.fecha))
}

export function ultimaAsistencia(alumnoId: string, asistencias: Asistencia[]): string | null {
  let ultima: string | null = null
  for (const x of asistencias) if (x.alumnoId === alumnoId && (!ultima || x.fecha > ultima)) ultima = x.fecha
  return ultima
}

/** Clases usadas del plan actual (para los planes de 8 o 12 clases). */
export function clasesDelPeriodo(a: Alumno, asistencias: Asistencia[]): { usadas: number; total: number | null } {
  const plan = planDe(a.planId)
  const desde = sumarDias(a.vence, -plan.dias)
  const usadas = asistencias.filter((x) => x.alumnoId === a.id && x.fecha >= desde && x.fecha <= a.vence).length
  return { usadas, total: plan.clases }
}

/** No viene hace tantos días teniendo el plan al día: es el que se va sin avisar. */
export const DIAS_SIN_VENIR = 10

export function diasSinVenir(a: Alumno, asistencias: Asistencia[], ahora = new Date()): number | null {
  const u = ultimaAsistencia(a.id, asistencias)
  return u ? -diasHasta(u, ahora) : null
}

// ---------- Grados ----------

export const GRADOS: Record<string, { pasos: string[]; clases: number; examen: number }> = {
  'Muay Thai': { pasos: ['Prajied blanco', 'Prajied amarillo', 'Prajied naranja', 'Prajied verde', 'Prajied azul', 'Prajied marrón', 'Prajied negro'], clases: 36, examen: 50 },
  BJJ: { pasos: ['Faja blanca', 'Blanca 1 grado', 'Blanca 2 grados', 'Faja azul', 'Faja morada', 'Faja marrón', 'Faja negra'], clases: 48, examen: 60 },
  Boxeo: { pasos: ['Inicial', 'Básico', 'Intermedio', 'Avanzado', 'Competidor'], clases: 40, examen: 40 },
  MMA: { pasos: ['Inicial', 'Básico', 'Intermedio', 'Avanzado', 'Competidor'], clases: 40, examen: 40 },
  Kids: { pasos: ['Cinta blanca', 'Cinta amarilla', 'Cinta naranja', 'Cinta verde', 'Cinta azul'], clases: 24, examen: 30 },
}

export function progresoDeGrado(a: Alumno, asistencias: Asistencia[]) {
  const g = GRADOS[a.disciplina] ?? GRADOS.Boxeo
  const i = Math.max(0, g.pasos.indexOf(a.grado.nombre))
  const siguiente = g.pasos[i + 1] ?? null
  const hechas = asistencias.filter((x) => x.alumnoId === a.id && x.fecha >= a.grado.desde).length
  return {
    actual: a.grado.nombre,
    siguiente,
    hechas,
    requeridas: g.clases,
    listo: !!siguiente && hechas >= g.clases,
    faltan: Math.max(0, g.clases - hechas),
    examen: g.examen,
  }
}

// ---------- Yape ----------

/** Así llega el nombre en la notificación de Yape: «Andrea Rui*». */
export function nombreComoLlegaEnYape(nombre: string): string {
  const [n, ap] = nombre.split(' ')
  return ap ? `${n} ${ap.slice(0, 3)}*` : n
}

/** «Andrea Rui*» → «Andrea Rui»: el asterisco no se lee (misma regla que ILLAK). */
export function nombreDicho(de: string): string {
  return de.replace(/\*/g, '').trim()
}

/** 120 → «120 soles»; 1 → «un sol»; 12.5 → «12 soles con 50». */
export function montoDicho(monto: number): string {
  const centimos = Math.round(Math.max(0, monto) * 100)
  const s = Math.floor(centimos / 100)
  const resto = centimos % 100
  if (s === 0) return `${resto} céntimos`
  const parte = s === 1 ? 'un sol' : `${s} soles`
  return resto ? `${parte} con ${resto}` : parte
}

/** La frase que dice la caja (igual que la voz del Yape de ILLAK). */
export function fraseDelYape(y: Pick<YapeEntrante, 'de' | 'monto'>): string {
  const n = nombreDicho(y.de)
  return n ? `Yape de ${montoDicho(y.monto)}, de ${n}` : `Yape de ${montoDicho(y.monto)}`
}

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export interface Sugerencia {
  alumno: Alumno
  motivo: string
  coincideMonto: boolean
}

/**
 * ¿De quién es este Yape? Se busca por el nombre que trae la notificación y se prefiere al que
 * debe justo ese monto. Si nadie calza, no se inventa: recepción elige.
 */
export function quienYapeo(y: YapeEntrante, alumnos: Alumno[], ahora = new Date()): Sugerencia[] {
  const [nom, ap = ''] = sinTildes(nombreDicho(y.de)).split(' ')
  const candidatos = alumnos.filter((a) => {
    if (a.baja) return false
    const [n, apellido = ''] = sinTildes(a.nombre).split(' ')
    const delApoderado = a.apoderado ? sinTildes(a.apoderado.nombre).split(' ') : []
    const calza = (x: string, z: string) => x === nom && (!ap || z.startsWith(ap))
    return calza(n, apellido) || (delApoderado.length > 0 && calza(delApoderado[0], delApoderado[1] ?? ''))
  })
  return candidatos
    .map((a) => {
      const e = estadoDe(a, ahora)
      const precio = planDe(a.planId).precio
      const debe = e === 'vencido' || e === 'por_vencer'
      const coincideMonto = precio === y.monto
      const porApoderado = a.apoderado && sinTildes(a.apoderado.nombre).startsWith(nom)
      const motivo = [
        porApoderado ? `lo paga ${a.apoderado!.parentesco.toLowerCase()} (${a.apoderado!.nombre})` : null,
        detalleDelEstado(a, ahora),
        coincideMonto ? `su plan cuesta ${soles(precio)}` : `su plan cuesta ${soles(precio)}, no ${soles(y.monto)}`,
      ]
        .filter(Boolean)
        .join(' · ')
      return { alumno: a, motivo, coincideMonto, puntaje: (debe ? 2 : 0) + (coincideMonto ? 3 : 0) }
    })
    .sort((x, y2) => y2.puntaje - x.puntaje)
    .map(({ alumno, motivo, coincideMonto }) => ({ alumno, motivo, coincideMonto }))
}

// ---------- WhatsApp ----------

export function enlaceWhatsApp(celular: string, texto: string): string {
  const digitos = celular.replace(/\D/g, '')
  const numero = digitos.length === 9 ? `51${digitos}` : digitos
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}

export function celularLegible(c: string): string {
  const d = c.replace(/\D/g, '').slice(-9)
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : c
}

export const primerNombre = (n: string) => n.split(' ')[0]

/** Costo de un mensaje automático por la API de WhatsApp en Perú (utilidad, oct-2026). */
export const COSTO_MENSAJE_USD = 0.03
export const DOLAR = 3.7

// ---------- Horario ----------

export const DIAS_SEMANA = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

/** Lunes = 0 … Domingo = 6 */
export const indiceDelDia = (d = new Date()) => (d.getDay() + 6) % 7

export const COACH_PAGO_POR_CLASE = 40

export const GASTOS_FIJOS = [
  { nombre: 'Alquiler del local', monto: 1800 },
  { nombre: 'Luz y agua', monto: 220 },
  { nombre: 'Internet', monto: 90 },
  { nombre: 'Limpieza', monto: 300 },
]

export const MOTIVOS_DE_BAJA = ['El precio', 'El horario no le cuadra', 'Lesión', 'Se mudó', 'No le gustó', 'Otro']
export const MOTIVOS_PERDIDO = ['Le pareció caro', 'El horario', 'No respondió', 'Se fue a otra academia', 'Otro']
