/**
 * Arma los datos de la demo relativos a HOY, para que siempre se vean frescos.
 * Es determinista: la misma semilla da los mismos alumnos, pagos y asistencias.
 */
import { avatar } from './mock'
import {
  diaLocal,
  GRADOS,
  nombreComoLlegaEnYape,
  planDe,
  sumarDias,
  type Alumno,
  type Asistencia,
  type Cobro,
  type Interesado,
  type Medio,
  type Movimiento,
  type Origen,
  type Producto,
  type Reserva,
  type TipoComprobante,
  type YapeEntrante,
} from './domain'

import { clasesDelDia } from './horario'
import { chatsDeEjemplo } from './asistente'
export { HORARIO, clasesDelDia } from './horario'

export interface EstadoDemo {
  version: number
  sembradoEl: string
  alumnos: Alumno[]
  cobros: Cobro[]
  asistencias: Asistencia[]
  interesados: Interesado[]
  productos: Producto[]
  movimientos: Movimiento[]
  cierres: import('./domain').Cierre[]
  yapes: YapeEntrante[]
  mensajes: import('./domain').Mensaje[]
  reservas: Reserva[]
  correlativo: Record<TipoComprobante, number>
  caja: { abiertaDesde: string; fondo: number } | null
  vozYape: boolean
  automaticos: Partial<Record<import('./domain').TipoMensaje, boolean>>
  /** WhatsApp: conversaciones con interesados y si la IA contesta sola */
  chats: import('./domain').Chat[]
  iaContesta: boolean
}

export const VERSION_ESTADO = 4

function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

type Semilla = [
  id: string,
  nombre: string,
  edad: number,
  disciplina: string,
  planId: string,
  ultimaHaceDias: number,
  venceEnDias: number,
  foto: string,
  inicioHaceDias: number,
  porSemana: number,
  origen: Origen,
  gradoIdx: number,
  gradoHaceDias: number,
]

const SEMILLAS: Semilla[] = [
  ['st1', 'Juan Pérez Rojas', 27, 'Muay Thai', 'p1', 0, 18, avatar('men', 11), 210, 4, 'Recomendado', 2, 50],
  ['st2', 'Carlos Mendoza Vela', 31, 'MMA', 'p4', 12, 16, avatar('men', 22), 400, 3, 'Instagram', 3, 60],
  ['st3', 'Andrea Ruiz Soto', 24, 'Boxeo', 'p1', 2, 1, avatar('women', 33), 150, 3, 'TikTok', 1, 45],
  ['st4', 'Luis Torres Paucar', 29, 'BJJ', 'p2', 6, -6, avatar('men', 45), 180, 3, 'Pasó por la puerta', 1, 70],
  ['st5', 'María Fernanda Solis', 26, 'Muay Thai', 'p3', 1, 12, avatar('women', 26), 45, 2, 'Instagram', 0, 45],
  ['st6', 'Diego Ramírez Lazo', 22, 'MMA', 'p1', 1, 15, avatar('men', 36), 240, 4, 'Recomendado', 2, 62],
  ['st7', 'Fiorella Quispe Huamán', 28, 'Boxeo', 'p4', 1, 25, avatar('women', 68), 500, 5, 'Facebook', 3, 40],
  ['st8', 'Miguel Ángel Castro', 35, 'BJJ', 'p1', 3, 9, avatar('men', 52), 720, 4, 'Recomendado', 3, 110],
  ['st9', 'Luciana Vargas Inga', 23, 'Muay Thai', 'p2', 4, 2, avatar('women', 17), 60, 3, 'TikTok', 0, 60],
  ['st10', 'Pedro Salinas Ramos', 30, 'Boxeo', 'p1', 1, 20, avatar('men', 61), 190, 3, 'Pasó por la puerta', 1, 30],
  ['st11', 'Camila Herrera Ríos', 25, 'MMA', 'p3', 2, 10, avatar('women', 50), 38, 2, 'Instagram', 0, 38],
  ['st12', 'José Luis Palomino', 33, 'BJJ', 'p2', 9, -3, avatar('men', 67), 160, 2, 'Recomendado', 1, 50],
  ['st13', 'Valeria Montes Cárdenas', 27, 'Muay Thai', 'p1', 0, 30, avatar('women', 79), 200, 4, 'Instagram', 2, 35],
  ['st14', 'Rodrigo Chávez Molina', 26, 'MMA', 'p4', 1, 14, avatar('men', 78), 380, 4, 'TikTok', 3, 55],
  ['st15', 'Gabriela Ponce Arias', 29, 'Boxeo', 'p1', 3, 3, avatar('women', 21), 170, 3, 'Facebook', 2, 45],
  ['st16', 'Martín Delgado Rojas', 24, 'BJJ', 'p3', 1, 16, avatar('men', 15), 52, 2, 'Instagram', 0, 52],
  ['st17', 'Antonella Ríos Baca', 21, 'Muay Thai', 'p2', 2, 8, avatar('women', 90), 30, 3, 'TikTok', 0, 30],
  ['st18', 'Sebastián Lara Ochoa', 32, 'MMA', 'p1', 15, -10, avatar('men', 83), 260, 3, 'Pasó por la puerta', 2, 80],
  ['st19', 'Daniela Cárdenas Yupanqui', 28, 'Boxeo', 'p1', 0, 21, avatar('women', 56), 620, 4, 'Recomendado', 2, 84],
  ['st20', 'Alonso Gutiérrez Mayta', 27, 'BJJ', 'p2', 1, 11, avatar('men', 29), 175, 3, 'Instagram', 1, 60],
  ['st21', 'Ximena Torres Canchari', 25, 'Muay Thai', 'p1', 5, 4, avatar('women', 37), 140, 3, 'Facebook', 1, 50],
  ['st22', 'Bruno Escudero Poma', 30, 'MMA', 'p1', 2, 19, avatar('men', 41), 300, 4, 'Recomendado', 2, 40],
  ['st23', 'Alessandra Paz Ccori', 23, 'Boxeo', 'p3', 1, 13, avatar('women', 12), 42, 2, 'TikTok', 0, 42],
  ['st24', 'Gonzalo Medina Arce', 34, 'BJJ', 'p5', 0, 88, avatar('men', 57), 540, 5, 'Recomendado', 4, 70],
  ['st25', 'Renata Flores Quinto', 26, 'Muay Thai', 'p2', 8, -2, avatar('women', 65), 75, 2, 'Instagram', 0, 75],
  ['st26', 'Joaquín Navarro Tello', 28, 'MMA', 'p1', 1, 17, avatar('men', 91), 220, 3, 'Facebook', 2, 30],
  ['st27', 'Piero Sandoval Rivas', 25, 'Boxeo', 'p2', 9, 7, avatar('men', 5), 120, 3, 'Pasó por la puerta', 1, 50],
  ['st28', 'Nicole Ascencio Vila', 24, 'BJJ', 'p3', 2, 6, avatar('women', 85), 35, 2, 'TikTok', 0, 35],
  // nuevos: una con su 1.ª clase y uno con la 3.ª
  ['st29', 'Nayeli Huamán Cerrón', 22, 'Muay Thai', 'p1', 0, 29, avatar('women', 47), 1, 0, 'Instagram', 0, 1],
  ['st30', 'Jesús Poma Lázaro', 19, 'Boxeo', 'p3', 1, 25, avatar('men', 33), 5, 0, 'Página web', 0, 5],
  // niños: los paga el apoderado
  ['st31', 'Thiago Salazar Rojas', 11, 'Kids', 'p6', 2, 2, avatar('men', 2), 120, 2, 'Recomendado', 1, 60],
  ['st32', 'Mía Quispe Torres', 9, 'Kids', 'p6', 2, 14, avatar('women', 3), 90, 2, 'Facebook', 1, 50],
  // los que se fueron (para la retención y el «por qué se van»)
  ['st33', 'Paolo Ríos Ventura', 27, 'MMA', 'p1', 24, -20, avatar('men', 12), 200, 2, 'Instagram', 1, 100],
  ['st34', 'Karen Llanos Inga', 30, 'Muay Thai', 'p2', 38, -35, avatar('women', 8), 130, 2, 'Facebook', 0, 130],
  ['st35', 'Hugo Rivas Mallma', 35, 'BJJ', 'p1', 14, -12, avatar('men', 70), 300, 3, 'Recomendado', 2, 90],
]

const APODERADOS: Record<string, Alumno['apoderado']> = {
  st31: { nombre: 'Rosa Rojas Pari', celular: '964 221 908', parentesco: 'Mamá' },
  st32: { nombre: 'Carlos Quispe León', celular: '957 330 112', parentesco: 'Papá' },
}

const BAJAS: Record<string, { haceDias: number; motivo: string }> = {
  st33: { haceDias: 18, motivo: 'El horario no le cuadra' },
  st34: { haceDias: 33, motivo: 'El precio' },
  st35: { haceDias: 10, motivo: 'Lesión' },
}

/** Clase de ese día para la disciplina (o la primera de la noche). */
function claseDe(disciplina: string, fecha: Date): string {
  const clases = clasesDelDia(fecha)
  const c = clases.find((x) => x.disciplina.startsWith(disciplina)) ?? clases.find((x) => x.hora >= '18:00') ?? clases[0]
  return c ? `${c.hora} ${c.disciplina}` : '19:00 Open mat'
}

function enHora(fecha: Date | string, hhmm: string): Date {
  const d = new Date(fecha)
  const [h, m] = hhmm.split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d
}

export function sembrar(ahora = new Date()): EstadoDemo {
  const rnd = mulberry32(20261205)
  const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)]
  const hoy0 = new Date(ahora)
  hoy0.setHours(0, 0, 0, 0)
  const diaHace = (n: number) => {
    const d = new Date(hoy0)
    d.setDate(d.getDate() - n)
    return d
  }

  // ---- alumnos ----
  const alumnos: Alumno[] = SEMILLAS.map(([id, nombre, edad, disciplina, planId, , venceEn, foto, inicioHace, , origen, gIdx, gHace], i) => {
    const nac = new Date(ahora)
    nac.setFullYear(ahora.getFullYear() - edad)
    nac.setMonth(Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 27))
    if (id === 'st13') nac.setMonth(ahora.getMonth(), ahora.getDate()) // cumple hoy
    const grados = GRADOS[disciplina] ?? GRADOS.Boxeo
    const a: Alumno = {
      id,
      nombre,
      dni: String(70000000 + Math.floor(rnd() * 9999999)),
      celular: `9${String(10000000 + Math.floor(rnd() * 89999999))}`,
      nacimiento: nac.toISOString(),
      disciplina,
      planId,
      inicio: diaHace(inicioHace).toISOString(),
      vence: enHora(sumarDias(hoy0, venceEn), '23:00').toISOString(),
      foto,
      origen,
      grado: { nombre: grados.pasos[Math.min(gIdx, grados.pasos.length - 1)], desde: diaHace(gHace).toISOString() },
      notas: [],
    }
    if (APODERADOS[id]) a.apoderado = APODERADOS[id]
    if (BAJAS[id]) {
      const f = diaHace(BAJAS[id].haceDias).toISOString()
      a.baja = { fecha: f, motivo: BAJAS[id].motivo, constancia: `BAJA-${String(i + 1).padStart(4, '0')}` }
    }
    if (id === 'st27') a.congelado = { desde: diaHace(9).toISOString(), hasta: sumarDias(hoy0, 9), motivo: 'Lesión de rodilla' }
    if (id === 'st2') a.notas.push({ fecha: diaHace(20).toISOString(), texto: 'Quiere pelear en el torneo de marzo.' })
    if (id === 'st4') a.notas.push({ fecha: diaHace(40).toISOString(), texto: 'Paga a fin de mes, cuando le depositan.' })
    if (id === 'st31') a.notas.push({ fecha: diaHace(60).toISOString(), texto: 'Asma leve: trae su inhalador.' })
    return a
  })

  // ---- asistencias ----
  const asistencias: Asistencia[] = []
  let nAsis = 0
  let deHoy = 0
  for (const [id, , , disciplina, , ultimaHace, , , inicioHace, porSemana] of SEMILLAS) {
    const desde = Math.min(inicioHace, 84)
    const dias: number[] = []
    for (let d = desde; d > ultimaHace; d--) {
      const f = diaHace(d)
      if (f.getDay() === 0) continue
      if (rnd() < porSemana / 6) dias.push(d)
    }
    dias.push(ultimaHace)
    // los nuevos: exactamente 1 y 3 clases
    const usar = id === 'st29' ? [0] : id === 'st30' ? [5, 3, 1] : dias
    for (const d of usar) {
      let fecha: Date
      if (d === 0) {
        fecha = new Date(ahora.getTime() - (deHoy + 1) * 23 * 60000)
        deHoy++
        if (fecha.getDate() !== ahora.getDate()) fecha = enHora(diaHace(1), '19:05')
      } else {
        const f = diaHace(d)
        const clase = claseDe(disciplina, f)
        fecha = enHora(f, clase.slice(0, 5))
        fecha.setMinutes(fecha.getMinutes() - Math.floor(rnd() * 12))
      }
      asistencias.push({ id: `as${++nAsis}`, alumnoId: id, fecha: fecha.toISOString(), clase: claseDe(disciplina, fecha) })
    }
  }

  // ---- cobros ----
  type Borrador = Omit<Cobro, 'numero'>
  const borradores: Borrador[] = []
  const medio = (): Medio => {
    const r = rnd()
    return r < 0.55 ? 'YAPE' : r < 0.85 ? 'EFECTIVO' : r < 0.95 ? 'PLIN' : 'TARJETA'
  }
  const momento = (f: Date) => {
    if (diaLocal(f) === diaLocal(ahora)) return new Date(ahora.getTime() - (10 + Math.floor(rnd() * 150)) * 60000)
    return enHora(f, `${17 + Math.floor(rnd() * 4)}:${String(Math.floor(rnd() * 59)).padStart(2, '0')}`)
  }
  let nCob = 0
  for (const a of alumnos) {
    const plan = planDe(a.planId)
    for (let k = 1; k < 30; k++) {
      const cubre = sumarDias(a.vence, -plan.dias * k)
      if (new Date(cubre) < new Date(sumarDias(a.inicio, -1))) break
      if (diaLocal(cubre) > diaLocal(ahora)) continue
      const f = momento(new Date(cubre))
      if (f > ahora) continue
      borradores.push({
        id: `c${++nCob}`,
        tipo: rnd() < 0.6 ? 'BOLETA' : 'NOTA',
        alumnoId: a.id,
        cliente: a.apoderado ? a.apoderado.nombre : a.nombre,
        dni: a.dni,
        lineas: [{ tipo: 'plan', refId: plan.id, descripcion: `${plan.nombre} · ${a.nombre.split(' ')[0]}`, cantidad: 1, precio: plan.precio }],
        total: plan.precio,
        medio: medio(),
        fecha: f.toISOString(),
        venceAntes: cubre,
        venceNuevo: sumarDias(cubre, plan.dias),
      })
    }
  }

  // ---- tienda ----
  const productos: Producto[] = [
    { id: 'pr1', nombre: 'Vendas 4.5 m (par)', precio: 15, costo: 7, stock: 14, minimo: 6, categoria: 'Equipo' },
    { id: 'pr2', nombre: 'Guantes 12 oz', precio: 140, costo: 85, stock: 2, minimo: 3, categoria: 'Equipo' },
    { id: 'pr3', nombre: 'Protector bucal', precio: 10, costo: 4, stock: 22, minimo: 8, categoria: 'Equipo' },
    { id: 'pr4', nombre: 'Canilleras', precio: 120, costo: 70, stock: 4, minimo: 2, categoria: 'Equipo' },
    { id: 'pr5', nombre: 'Agua 625 ml', precio: 2, costo: 0.9, stock: 30, minimo: 12, categoria: 'Bebidas' },
    { id: 'pr6', nombre: 'Rehidratante 500 ml', precio: 4.5, costo: 2.6, stock: 5, minimo: 12, categoria: 'Bebidas' },
    { id: 'pr7', nombre: 'Polo de la academia', precio: 45, costo: 22, stock: 11, minimo: 4, categoria: 'Ropa' },
    { id: 'pr8', nombre: 'Short de Muay Thai', precio: 70, costo: 38, stock: 3, minimo: 2, categoria: 'Ropa' },
  ]
  const pesos = ['pr5', 'pr5', 'pr5', 'pr6', 'pr6', 'pr1', 'pr1', 'pr3', 'pr7', 'pr2', 'pr4', 'pr8']
  const activos = alumnos.filter((a) => !a.baja)
  for (let d = 59; d >= 0; d--) {
    const n = d === 0 ? 3 : rnd() < 0.75 ? 1 + Math.floor(rnd() * 2) : 0
    for (let j = 0; j < n; j++) {
      const elegido = pick(pesos)
      const p = productos.find((x) => x.id === elegido)!
      const f = d === 0 ? new Date(ahora.getTime() - (5 + j * 40) * 60000) : enHora(diaHace(d), `${18 + Math.floor(rnd() * 3)}:${10 + Math.floor(rnd() * 40)}`)
      const comprador = rnd() < 0.6 ? pick(activos) : null
      const cant = p.precio < 5 && rnd() < 0.4 ? 2 : 1
      borradores.push({
        id: `c${++nCob}`,
        tipo: 'NOTA',
        alumnoId: comprador?.id,
        cliente: comprador?.nombre ?? 'Cliente de mostrador',
        lineas: [{ tipo: 'producto', refId: p.id, descripcion: p.nombre, cantidad: cant, precio: p.precio }],
        total: p.precio * cant,
        medio: p.precio < 5 ? (rnd() < 0.5 ? 'EFECTIVO' : 'YAPE') : medio(),
        fecha: f.toISOString(),
      })
    }
  }

  borradores.sort((x, y) => x.fecha.localeCompare(y.fecha))
  const correlativo: Record<TipoComprobante, number> = { BOLETA: 118, NOTA: 41 }
  const cobros: Cobro[] = borradores.map((b) => {
    correlativo[b.tipo]++
    return { ...b, numero: numeroDe(b.tipo, correlativo[b.tipo]) }
  })

  // ---- yapes de hoy ----
  const yapes: YapeEntrante[] = []
  let nY = 0
  for (const c of cobros) {
    if (c.medio !== 'YAPE' || diaLocal(c.fecha) !== diaLocal(ahora)) continue
    const y: YapeEntrante = { id: `y${++nY}`, de: nombreComoLlegaEnYape(c.cliente), monto: c.total, fecha: new Date(new Date(c.fecha).getTime() - 40000).toISOString(), cobroId: c.id }
    c.yapeId = y.id
    yapes.push(y)
  }
  yapes.push({ id: `y${++nY}`, de: 'Rodrigo Chá*', monto: 4.5, fecha: new Date(ahora.getTime() - 34 * 60000).toISOString() })

  // ---- caja de hoy ----
  const abre = enHora(hoy0, '07:00') > ahora ? new Date(ahora.getTime() - 60000) : enHora(hoy0, '07:00')
  const movimientos: Movimiento[] = [
    { id: 'm1', fecha: new Date(Math.max(abre.getTime() + 60000, ahora.getTime() - 200 * 60000)).toISOString(), tipo: 'gasto', descripcion: 'Bidón de agua', monto: 12 },
    { id: 'm2', fecha: new Date(Math.max(abre.getTime() + 120000, ahora.getTime() - 70 * 60000)).toISOString(), tipo: 'gasto', descripcion: 'Desinfectante para el tatami', monto: 18 },
  ]

  // ---- interesados ----
  const interesados: Interesado[] = [
    { id: 'l1', nombre: 'Kevin Huamán Soto', celular: '951 204 377', disciplina: 'MMA', origen: 'Instagram', etapa: 'pregunto', creado: new Date(ahora.getTime() - 50 * 60000).toISOString() },
    { id: 'l2', nombre: 'Rosa Chuquillanqui', celular: '962 118 450', disciplina: 'Muay Thai', origen: 'TikTok', etapa: 'pregunto', creado: diaHace(1).toISOString() },
    { id: 'l3', nombre: 'Brayan Ccanto Rojas', celular: '944 390 221', disciplina: 'Boxeo', origen: 'Página web', etapa: 'pregunto', creado: diaHace(2).toISOString(), contactado: diaHace(2).toISOString() },
    { id: 'l4', nombre: 'Lucía Pariona Vega', celular: '988 410 532', disciplina: 'Muay Thai', origen: 'Instagram', etapa: 'agendo', creado: diaHace(3).toISOString(), contactado: diaHace(3).toISOString(), prueba: { fecha: hoy0.toISOString(), clase: claseDe('Muay Thai', hoy0) } },
    { id: 'l5', nombre: 'Jhon Cóndor Ávila', celular: '975 600 184', disciplina: 'Boxeo', origen: 'Recomendado', etapa: 'agendo', creado: diaHace(2).toISOString(), contactado: diaHace(2).toISOString(), prueba: { fecha: sumarDias(hoy0, 1), clase: claseDe('Boxeo', new Date(sumarDias(hoy0, 1))) } },
    { id: 'l6', nombre: 'Milagros Ríos Paz', celular: '933 712 905', disciplina: 'BJJ', origen: 'Facebook', etapa: 'agendo', creado: diaHace(5).toISOString(), contactado: diaHace(5).toISOString(), prueba: { fecha: diaHace(1).toISOString(), clase: claseDe('BJJ', diaHace(1)) } },
    { id: 'l7', nombre: 'Franco Meza Taipe', celular: '916 245 870', disciplina: 'MMA', origen: 'TikTok', etapa: 'vino', creado: diaHace(4).toISOString(), contactado: diaHace(4).toISOString(), prueba: { fecha: diaHace(1).toISOString(), clase: claseDe('MMA', diaHace(1)) } },
    { id: 'l8', nombre: 'Ana Lucía Poma', celular: '947 381 026', disciplina: 'Boxeo', origen: 'Pasó por la puerta', etapa: 'vino', creado: diaHace(6).toISOString(), contactado: diaHace(6).toISOString(), prueba: { fecha: diaHace(3).toISOString(), clase: claseDe('Boxeo', diaHace(3)) } },
    { id: 'l9', nombre: 'Nayeli Huamán Cerrón', celular: '958 007 431', disciplina: 'Muay Thai', origen: 'Instagram', etapa: 'inscrito', creado: diaHace(6).toISOString(), contactado: diaHace(6).toISOString(), alumnoId: 'st29' },
    { id: 'l10', nombre: 'Jesús Poma Lázaro', celular: '961 552 718', disciplina: 'Boxeo', origen: 'Página web', etapa: 'inscrito', creado: diaHace(9).toISOString(), contactado: diaHace(9).toISOString(), alumnoId: 'st30' },
    { id: 'l11', nombre: 'Gianella Tapia', celular: '923 445 198', disciplina: 'Muay Thai', origen: 'TikTok', etapa: 'perdido', creado: diaHace(12).toISOString(), motivo: 'Le pareció caro' },
    { id: 'l12', nombre: 'Marco Inga Ruiz', celular: '935 778 201', disciplina: 'MMA', origen: 'Instagram', etapa: 'perdido', creado: diaHace(15).toISOString(), motivo: 'No respondió' },
    { id: 'l13', nombre: 'Elena Vílchez', celular: '952 664 309', disciplina: 'BJJ', origen: 'Facebook', etapa: 'perdido', creado: diaHace(18).toISOString(), motivo: 'El horario' },
    { id: 'l14', nombre: 'Óscar Lazo Pérez', celular: '978 120 446', disciplina: 'Boxeo', origen: 'Recomendado', etapa: 'inscrito', creado: diaHace(20).toISOString(), contactado: diaHace(20).toISOString(), alumnoId: 'st23' },
  ]

  const deWhatsApp = chatsDeEjemplo(ahora)
  interesados.unshift(...deWhatsApp.interesados)

  // ---- reservas de hoy y mañana ----
  const reservas: Reserva[] = []
  for (const d of [0, 1]) {
    const f = new Date(sumarDias(hoy0, d))
    for (const c of clasesDelDia(f)) {
      const mismos = activos.filter((a) => c.disciplina.startsWith(a.disciplina))
      const n = Math.min(mismos.length, Math.round(c.aforo * (0.3 + rnd() * 0.4)))
      for (const a of mismos.slice(0, n)) reservas.push({ alumnoId: a.id, dia: diaLocal(f), hora: c.hora })
    }
  }

  return {
    version: VERSION_ESTADO,
    sembradoEl: diaLocal(ahora),
    alumnos,
    cobros,
    asistencias,
    interesados,
    productos,
    movimientos,
    cierres: [],
    yapes,
    mensajes: [],
    reservas,
    correlativo,
    caja: { abiertaDesde: abre.toISOString(), fondo: 100 },
    vozYape: true,
    automaticos: { vence_pronto: true, bienvenida: true, cumple: true },
    chats: deWhatsApp.chats,
    iaContesta: true,
  }
}

export function numeroDe(tipo: TipoComprobante, n: number): string {
  return tipo === 'BOLETA' ? `B001-${String(n).padStart(6, '0')}` : `NV01-${String(n).padStart(6, '0')}`
}
