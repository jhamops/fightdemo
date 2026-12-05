/**
 * Datos mock de la demo. Todo vive en memoria/estado local.
 * Las fechas se calculan relativas a "hoy" para que la demo siempre luzca fresca.
 */

export const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`

export const avatar = (kind: 'men' | 'women', n: number) =>
  `https://randomuser.me/api/portraits/${kind}/${n}.jpg`

const dayMs = 86400000
export const daysFromNow = (days: number) =>
  new Date(Date.now() + days * dayMs).toISOString()

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })

export const fmtDateLong = (iso: string) =>
  new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })

export const daysUntil = (iso: string) =>
  Math.round((new Date(iso).getTime() - Date.now()) / dayMs)

export const money = (n: number) => `S/ ${n.toLocaleString('es-PE')}`

// ---------- Disciplinas ----------

export interface Discipline {
  id: string
  name: string
  description: string
  imgDark: string
  imgLight: string
}

export const disciplines: Discipline[] = [
  {
    id: 'mma',
    name: 'MMA',
    description: 'Golpeo, lucha y jiu-jitsu integrados en un solo sistema de combate.',
    imgDark: img('photo-1591117207239-788bf8de6c3b', 900),
    imgLight: img('photo-1507398941214-572c25f4b1dc', 900),
  },
  {
    id: 'muay-thai',
    name: 'Muay Thai',
    description: 'El arte de las ocho extremidades: puños, codos, rodillas y espinillas.',
    imgDark: img('photo-1550345332-09e3ac987658', 900),
    imgLight: img('photo-1517838277536-f5f99be501cd', 900),
  },
  {
    id: 'boxeo',
    name: 'Boxeo',
    description: 'Técnica de golpeo, desplazamiento y defensa. La base de todo striker.',
    imgDark: img('photo-1583473848882-f9a5bc7fd2ee', 900),
    imgLight: img('photo-1549719386-74dfcbf7dbed', 900),
  },
  {
    id: 'bjj',
    name: 'BJJ',
    description: 'Jiu-jitsu brasileño: control posicional, palancas y estrangulaciones.',
    imgDark: img('photo-1564415315949-7a0c4c73aab4', 900),
    imgLight: img('photo-1564415315949-7a0c4c73aab4', 900),
  },
]

// ---------- Coaches ----------

export interface Coach {
  id: string
  name: string
  specialty: string
  disciplines: string[]
  experience: string
  photo: string
}

export const coaches: Coach[] = [
  {
    id: 'c1',
    name: 'Omar "Pecho" Salazar',
    specialty: 'Kickboxing · Head Coach',
    disciplines: ['Muay Thai', 'MMA'],
    experience: 'Bicampeón sudamericano de kickboxing (WAKO 2019 y Cusco 2025) · campeón nacional 60 kg · cirujano dentista',
    photo: '/RESILIENCE.jpeg',
  },
  {
    id: 'c2',
    name: 'Jorge Salazar',
    specialty: 'Boxeo',
    disciplines: ['Boxeo'],
    experience: '11 años · Selección nacional 2014',
    photo: avatar('men', 54),
  },
  {
    id: 'c3',
    name: 'Valeria Campos',
    specialty: 'BJJ',
    disciplines: ['BJJ'],
    experience: '9 años · Cinturón negro 1er grado',
    photo: avatar('women', 44),
  },
  {
    id: 'c4',
    name: 'Renzo Paredes',
    specialty: 'MMA · Lucha',
    disciplines: ['MMA', 'BJJ'],
    experience: '12 años · Récord pro 8-2',
    photo: avatar('men', 75),
  },
]

// ---------- Planes / Membresías ----------

export interface Plan {
  id: string
  name: string
  price: number
  validity: string
  classes: string
  enrolled: number
  featured?: boolean
}

export const plans: Plan[] = [
  { id: 'p1', name: 'Mensual ilimitado', price: 120, validity: '30 días', classes: 'Ilimitadas', enrolled: 14, featured: true },
  { id: 'p2', name: '12 clases', price: 100, validity: '30 días', classes: '12 clases', enrolled: 8 },
  { id: 'p3', name: '8 clases', price: 80, validity: '30 días', classes: '8 clases', enrolled: 4 },
  { id: 'p4', name: 'Competidor', price: 150, validity: '30 días', classes: 'Ilimitadas + sparring', enrolled: 3 },
]

// ---------- Alumnos ----------

export type StudentStatus = 'activo' | 'por_vencer' | 'vencido'

export interface Student {
  id: string
  name: string
  age: number
  whatsapp: string
  discipline: string
  level: 'Principiante' | 'Intermedio' | 'Avanzado'
  planId: string
  plan: string
  status: StudentStatus
  startDate: string
  lastAttendance: string
  expiry: string
  photo: string
  trainings: number
  streak: number
}

const s = (
  id: string,
  name: string,
  age: number,
  discipline: string,
  level: Student['level'],
  planId: string,
  status: StudentStatus,
  lastAttDaysAgo: number,
  expiryInDays: number,
  photo: string,
  trainings: number,
  streak: number,
  startDaysAgo: number,
): Student => ({
  id,
  name,
  age,
  whatsapp: `+51 9${String(Math.floor(10000000 + Math.abs(hash(id)) % 89999999))}`,
  discipline,
  level,
  planId,
  plan: plans.find((p) => p.id === planId)?.name ?? '',
  status,
  startDate: daysFromNow(-startDaysAgo),
  lastAttendance: daysFromNow(-lastAttDaysAgo),
  expiry: daysFromNow(expiryInDays),
  photo,
  trainings,
  streak,
})

function hash(str: string) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return h
}

export const students: Student[] = [
  s('st1', 'Juan Pérez Rojas', 27, 'Muay Thai', 'Intermedio', 'p1', 'activo', 0, 18, avatar('men', 11), 86, 4, 210),
  s('st2', 'Carlos Mendoza', 31, 'MMA', 'Avanzado', 'p4', 'activo', 12, 22, avatar('men', 22), 143, 0, 400),
  s('st3', 'Andrea Ruiz', 24, 'Boxeo', 'Intermedio', 'p1', 'por_vencer', 2, 1, avatar('women', 33), 64, 2, 150),
  s('st4', 'Luis Torres', 29, 'BJJ', 'Intermedio', 'p2', 'vencido', 6, -6, avatar('men', 45), 71, 0, 180),
  s('st5', 'María Fernanda Solis', 26, 'Muay Thai', 'Principiante', 'p3', 'activo', 1, 12, avatar('women', 26), 18, 3, 45),
  s('st6', 'Diego Ramírez', 22, 'MMA', 'Intermedio', 'p1', 'activo', 0, 15, avatar('men', 36), 92, 6, 240),
  s('st7', 'Fiorella Quispe', 28, 'Boxeo', 'Avanzado', 'p4', 'activo', 1, 25, avatar('women', 68), 158, 5, 500),
  s('st8', 'Miguel Ángel Castro', 35, 'BJJ', 'Avanzado', 'p1', 'activo', 3, 9, avatar('men', 52), 201, 0, 720),
  s('st9', 'Luciana Vargas', 23, 'Muay Thai', 'Principiante', 'p2', 'por_vencer', 4, 2, avatar('women', 17), 22, 0, 60),
  s('st10', 'Pedro Salinas', 30, 'Boxeo', 'Intermedio', 'p1', 'activo', 1, 20, avatar('men', 61), 77, 3, 190),
  s('st11', 'Camila Herrera', 25, 'MMA', 'Principiante', 'p3', 'activo', 2, 10, avatar('women', 50), 15, 2, 38),
  s('st12', 'José Luis Palomino', 33, 'BJJ', 'Intermedio', 'p2', 'vencido', 9, -3, avatar('men', 67), 58, 0, 160),
  s('st13', 'Valeria Montes', 27, 'Muay Thai', 'Intermedio', 'p1', 'activo', 0, 27, avatar('women', 79), 81, 7, 200),
  s('st14', 'Rodrigo Chávez', 26, 'MMA', 'Avanzado', 'p4', 'activo', 1, 14, avatar('men', 78), 134, 4, 380),
  s('st15', 'Gabriela Ponce', 29, 'Boxeo', 'Intermedio', 'p1', 'por_vencer', 3, 3, avatar('women', 21), 69, 0, 170),
  s('st16', 'Martín Delgado', 24, 'BJJ', 'Principiante', 'p3', 'activo', 1, 16, avatar('men', 15), 21, 5, 52),
  s('st17', 'Antonella Ríos', 21, 'Muay Thai', 'Principiante', 'p2', 'activo', 2, 8, avatar('women', 90), 12, 2, 30),
  s('st18', 'Sebastián Lara', 32, 'MMA', 'Intermedio', 'p1', 'vencido', 15, -10, avatar('men', 83), 88, 0, 260),
  s('st19', 'Daniela Cárdenas', 28, 'Boxeo', 'Avanzado', 'p1', 'activo', 0, 21, avatar('women', 56), 176, 8, 620),
  s('st20', 'Alonso Gutiérrez', 27, 'BJJ', 'Intermedio', 'p2', 'activo', 1, 11, avatar('men', 29), 73, 3, 175),
  s('st21', 'Ximena Torres', 25, 'Muay Thai', 'Intermedio', 'p1', 'por_vencer', 5, 4, avatar('women', 37), 55, 0, 140),
  s('st22', 'Bruno Escudero', 30, 'MMA', 'Intermedio', 'p1', 'activo', 2, 19, avatar('men', 41), 96, 4, 300),
  s('st23', 'Alessandra Paz', 23, 'Boxeo', 'Principiante', 'p3', 'activo', 1, 13, avatar('women', 12), 16, 3, 42),
  s('st24', 'Gonzalo Medina', 34, 'BJJ', 'Avanzado', 'p4', 'activo', 0, 28, avatar('men', 57), 189, 9, 540),
  s('st25', 'Renata Flores', 26, 'Muay Thai', 'Principiante', 'p2', 'vencido', 8, -2, avatar('women', 65), 27, 0, 75),
  s('st26', 'Joaquín Navarro', 28, 'MMA', 'Intermedio', 'p1', 'activo', 1, 17, avatar('men', 91), 84, 2, 220),
  s('st27', 'Piero Sandoval', 25, 'Boxeo', 'Intermedio', 'p2', 'activo', 3, 7, avatar('men', 5), 49, 0, 120),
  s('st28', 'Nicole Ascencio', 24, 'BJJ', 'Principiante', 'p3', 'activo', 2, 6, avatar('women', 85), 14, 1, 35),
]

// ---------- Pagos ----------

export type PaymentMethod = 'Yape' | 'Plin' | 'Efectivo' | 'Transferencia'
export type PaymentStatus = 'pagado' | 'pendiente'

export interface Payment {
  id: string
  studentId: string
  studentName: string
  concept: string
  amount: number
  method: PaymentMethod
  date: string
  status: PaymentStatus
}

export const payments: Payment[] = [
  { id: 'pay1', studentId: 'st1', studentName: 'Juan Pérez Rojas', concept: 'Mensual ilimitado', amount: 120, method: 'Yape', date: daysFromNow(-12), status: 'pagado' },
  { id: 'pay2', studentId: 'st3', studentName: 'Andrea Ruiz', concept: 'Mensual ilimitado', amount: 120, method: 'Plin', date: daysFromNow(-29), status: 'pagado' },
  { id: 'pay3', studentId: 'st4', studentName: 'Luis Torres', concept: '12 clases', amount: 100, method: 'Yape', date: daysFromNow(-6), status: 'pendiente' },
  { id: 'pay4', studentId: 'st6', studentName: 'Diego Ramírez', concept: 'Mensual ilimitado', amount: 120, method: 'Efectivo', date: daysFromNow(-15), status: 'pagado' },
  { id: 'pay5', studentId: 'st7', studentName: 'Fiorella Quispe', concept: 'Competidor', amount: 150, method: 'Transferencia', date: daysFromNow(-5), status: 'pagado' },
  { id: 'pay6', studentId: 'st8', studentName: 'Miguel Ángel Castro', concept: 'Mensual ilimitado', amount: 120, method: 'Yape', date: daysFromNow(-21), status: 'pagado' },
  { id: 'pay7', studentId: 'st10', studentName: 'Pedro Salinas', concept: 'Mensual ilimitado', amount: 120, method: 'Plin', date: daysFromNow(-10), status: 'pagado' },
  { id: 'pay8', studentId: 'st12', studentName: 'José Luis Palomino', concept: '12 clases', amount: 100, method: 'Efectivo', date: daysFromNow(-33), status: 'pendiente' },
  { id: 'pay9', studentId: 'st13', studentName: 'Valeria Montes', concept: 'Mensual ilimitado', amount: 120, method: 'Yape', date: daysFromNow(-3), status: 'pagado' },
  { id: 'pay10', studentId: 'st14', studentName: 'Rodrigo Chávez', concept: 'Competidor', amount: 150, method: 'Transferencia', date: daysFromNow(-16), status: 'pagado' },
  { id: 'pay11', studentId: 'st15', studentName: 'Gabriela Ponce', concept: 'Mensual ilimitado', amount: 120, method: 'Yape', date: daysFromNow(-27), status: 'pagado' },
  { id: 'pay12', studentId: 'st18', studentName: 'Sebastián Lara', concept: 'Mensual ilimitado', amount: 120, method: 'Yape', date: daysFromNow(-40), status: 'pendiente' },
  { id: 'pay13', studentId: 'st19', studentName: 'Daniela Cárdenas', concept: 'Mensual ilimitado', amount: 120, method: 'Plin', date: daysFromNow(-9), status: 'pagado' },
  { id: 'pay14', studentId: 'st22', studentName: 'Bruno Escudero', concept: 'Mensual ilimitado', amount: 120, method: 'Efectivo', date: daysFromNow(-11), status: 'pagado' },
  { id: 'pay15', studentId: 'st24', studentName: 'Gonzalo Medina', concept: 'Competidor', amount: 150, method: 'Yape', date: daysFromNow(-2), status: 'pagado' },
  { id: 'pay16', studentId: 'st25', studentName: 'Renata Flores', concept: '12 clases', amount: 100, method: 'Plin', date: daysFromNow(-32), status: 'pendiente' },
  { id: 'pay17', studentId: 'st26', studentName: 'Joaquín Navarro', concept: 'Mensual ilimitado', amount: 120, method: 'Yape', date: daysFromNow(-13), status: 'pagado' },
  { id: 'pay18', studentId: 'st5', studentName: 'María Fernanda Solis', concept: '8 clases', amount: 80, method: 'Efectivo', date: daysFromNow(-18), status: 'pagado' },
]

// ---------- Horario semanal ----------

export interface ScheduleClass {
  time: string
  discipline: string
  coach: string
  capacity: number
  enrolled: number
}

export const weekSchedule: { day: string; classes: ScheduleClass[] }[] = [
  {
    day: 'Lunes',
    classes: [
      { time: '07:00', discipline: 'Boxeo', coach: 'Jorge Salazar', capacity: 16, enrolled: 11 },
      { time: '18:00', discipline: 'BJJ', coach: 'Valeria Campos', capacity: 18, enrolled: 14 },
      { time: '19:00', discipline: 'Muay Thai', coach: 'Omar Pecho', capacity: 20, enrolled: 17 },
      { time: '20:30', discipline: 'MMA', coach: 'Renzo Paredes', capacity: 16, enrolled: 12 },
    ],
  },
  {
    day: 'Martes',
    classes: [
      { time: '07:00', discipline: 'Muay Thai', coach: 'Omar Pecho', capacity: 20, enrolled: 9 },
      { time: '17:00', discipline: 'Kids', coach: 'Jorge Salazar', capacity: 14, enrolled: 10 },
      { time: '18:00', discipline: 'Boxeo', coach: 'Jorge Salazar', capacity: 16, enrolled: 13 },
      { time: '19:30', discipline: 'MMA', coach: 'Renzo Paredes', capacity: 16, enrolled: 15 },
    ],
  },
  {
    day: 'Miércoles',
    classes: [
      { time: '07:00', discipline: 'BJJ', coach: 'Valeria Campos', capacity: 18, enrolled: 10 },
      { time: '18:00', discipline: 'BJJ', coach: 'Valeria Campos', capacity: 18, enrolled: 16 },
      { time: '19:00', discipline: 'Muay Thai', coach: 'Omar Pecho', capacity: 20, enrolled: 18 },
      { time: '20:30', discipline: 'MMA', coach: 'Renzo Paredes', capacity: 16, enrolled: 11 },
    ],
  },
  {
    day: 'Jueves',
    classes: [
      { time: '07:00', discipline: 'Boxeo', coach: 'Jorge Salazar', capacity: 16, enrolled: 8 },
      { time: '17:00', discipline: 'Kids', coach: 'Jorge Salazar', capacity: 14, enrolled: 9 },
      { time: '18:00', discipline: 'Boxeo', coach: 'Jorge Salazar', capacity: 16, enrolled: 14 },
      { time: '19:30', discipline: 'MMA', coach: 'Renzo Paredes', capacity: 16, enrolled: 13 },
    ],
  },
  {
    day: 'Viernes',
    classes: [
      { time: '18:00', discipline: 'BJJ', coach: 'Valeria Campos', capacity: 18, enrolled: 12 },
      { time: '19:00', discipline: 'Muay Thai', coach: 'Omar Pecho', capacity: 20, enrolled: 19 },
      { time: '20:30', discipline: 'Sparring (Competidores)', coach: 'Renzo Paredes', capacity: 12, enrolled: 9 },
    ],
  },
  {
    day: 'Sábado',
    classes: [
      { time: '09:00', discipline: 'Boxeo', coach: 'Jorge Salazar', capacity: 16, enrolled: 10 },
      { time: '10:30', discipline: 'BJJ · Open mat', coach: 'Valeria Campos', capacity: 22, enrolled: 15 },
      { time: '12:00', discipline: 'Muay Thai', coach: 'Omar Pecho', capacity: 20, enrolled: 12 },
    ],
  },
]

// ---------- Clases de hoy (dashboard) ----------

export const todayClasses = [
  { time: '19:00', discipline: 'Muay Thai', coach: 'Omar Pecho', enrolled: 8, capacity: 20 },
  { time: '20:30', discipline: 'Boxeo', coach: 'Jorge Salazar', enrolled: 6, capacity: 16 },
]

// ---------- Atención requerida ----------

export interface AttentionItem {
  id: string
  studentId: string
  type: 'inactivo' | 'vencimiento' | 'pago'
  title: string
  detail: string
  days: number
}

export const attentionItems: AttentionItem[] = [
  { id: 'a1', studentId: 'st2', type: 'inactivo', title: 'Carlos Mendoza', detail: 'No entrena hace 12 días', days: 12 },
  { id: 'a2', studentId: 'st3', type: 'vencimiento', title: 'Andrea Ruiz', detail: 'Su membresía vence mañana', days: 1 },
  { id: 'a3', studentId: 'st4', type: 'pago', title: 'Luis Torres', detail: 'Pago pendiente hace 6 días', days: 6 },
  { id: 'a4', studentId: 'st21', type: 'vencimiento', title: 'Ximena Torres', detail: 'Su membresía vence en 4 días', days: 4 },
  { id: 'a5', studentId: 'st18', type: 'inactivo', title: 'Sebastián Lara', detail: 'No entrena hace 15 días · membresía vencida', days: 15 },
]

// ---------- Asistencias recientes del alumno demo ----------

export const recentAttendance = [
  { date: daysFromNow(-1), discipline: 'Muay Thai', time: '19:00' },
  { date: daysFromNow(-3), discipline: 'Boxeo', time: '18:00' },
  { date: daysFromNow(-5), discipline: 'Muay Thai', time: '19:00' },
  { date: daysFromNow(-7), discipline: 'BJJ', time: '18:00' },
  { date: daysFromNow(-8), discipline: 'Muay Thai', time: '19:00' },
]
