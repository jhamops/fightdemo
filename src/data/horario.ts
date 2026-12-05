import { weekSchedule } from './mock'
import { indiceDelDia, type ClaseDelHorario } from './domain'

/** Horario de la semana: lunes = 0 … domingo = 6 (el domingo no hay clases). */
export const HORARIO: ClaseDelHorario[][] = [
  ...weekSchedule.map((d) => d.classes.map((c) => ({ hora: c.time, disciplina: c.discipline, coach: c.coach, aforo: c.capacity }))),
  [],
]

export const clasesDelDia = (fecha = new Date()) => HORARIO[indiceDelDia(fecha)] ?? []
