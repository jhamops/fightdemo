/**
 * El profesor principal de cada academia y su equipo.
 *
 * Todo dato de una persona real sale de una fuente pública que se cita abajo (notas de prensa
 * y las páginas del propio club, leídas el 05-12-2026). Lo que no se pudo confirmar no va.
 * Los compañeros de Sparta son de ejemplo (la academia es de la demo).
 */

export interface Fuente {
  nombre: string
  url: string
  fecha: string
}

export interface Logro {
  cuando: string
  texto: string
  fuente: number // índice en `fuentes`
}

export interface Profesor {
  nombre: string
  /** para el titular: dos líneas */
  titular: [string, string]
  corto: string
  roles: string[]
  foto: string
  fotoPos: string
  resumen: string
  ensena: string[]
  logros: Logro[]
  citas: { texto: string; fuente: number }[]
  fuentes: Fuente[]
}

export interface MiembroEquipo {
  nombre: string
  clases: string
  /** solo el profesor principal tiene foto y presentación */
  foto?: string
  principal?: boolean
}

const CORREO_BICAMPEON: Fuente = {
  nombre: 'Correo · «Omar Pecho se consagra como bicampeón sudamericano en kickboxing»',
  url: 'https://diariocorreo.pe/deportes/huancayo-omar-pecho-se-consagra-como-bicampeon-sudamericano-en-kickboxing-al-derrotar-a-chileno-noticia/',
  fecha: '2 nov 2025',
}
const CORREO_NACIONAL: Fuente = {
  nombre: 'Correo · «Junín brilla en el nacional de kickboxing»',
  url: 'https://diariocorreo.pe/deportes/junin-brilla-en-el-nacional-de-kickboxing-peleadores-traen-medallas-de-oro-plata-y-bronce-noticia/',
  fecha: '18 jul 2025',
}
const CORREO_CUSCO: Fuente = {
  nombre: 'Correo · «Deportistas huancaínos representan al Perú en el Sudamericano de Cusco»',
  url: 'https://diariocorreo.pe/deportes/deportistas-huancainos-representan-al-peru-en-campeonato-sudamericano-de-kickboxing-en-cusco-noticia/',
  fecha: '13 oct 2025',
}
const LIBERO_CHILE: Fuente = {
  nombre: 'Líbero · «Peruanos pelean título internacional de kickboxing en Chile»',
  url: 'https://libero.pe/deportes/boxeo/2023/08/31/peruanos-pelean-titulo-internacional-kickboxing-en-chile-1806246',
  fecha: '31 ago 2023',
}
const BULLS_HORARIOS: Fuente = {
  nombre: 'Bulls FC · horarios y tarifas (página de reservas del club)',
  url: 'https://bullsfcperu.crosshero.site/',
  fecha: 'dic 2026',
}
const BULLS_AFICHE: Fuente = {
  nombre: 'Bulls Fight Club · afiche «Nuevo presidente USKA Perú» (Facebook del club)',
  url: 'https://www.facebook.com/bullsfcperu/',
  fecha: '2026',
}

export const farid: Profesor = {
  nombre: 'Farid Buendía Castro',
  titular: ['FARID', 'BUENDÍA CASTRO'],
  corto: 'Farid',
  roles: ['Director y head coach de Bulls Fight Club', 'Presidente de USKA Perú'],
  foto: '/farid-buendia.webp',
  fotoPos: 'center 15%',
  resumen:
    'Dirige Bulls Fight Club en Huancayo y él mismo da clases de Kick/Thai, Brazilian Jiu-Jitsu y Boxeo. Es el entrenador detrás de los peleadores huancaínos que hoy representan al Perú, y el nuevo presidente de USKA Perú (Unión Sudamericana de Kick Boxing Asociado).',
  ensena: ['Kick/Thai', 'Brazilian Jiu-Jitsu', 'Boxeo'],
  logros: [
    { cuando: '2026', texto: 'Nuevo presidente de USKA Perú (Unión Sudamericana de Kick Boxing Asociado).', fuente: 4 },
    { cuando: '2025', texto: 'Dos de sus peleadores de Bulls FC fueron seleccionados por el Perú para el Sudamericano de Kickboxing en Cusco.', fuente: 2 },
    { cuando: '2025', texto: 'En el Campeonato Nacional de Kickboxing (Lima), su peleador se coronó campeón nacional de 60 kg ante un rival más grande.', fuente: 1 },
    { cuando: '2023', texto: 'Alexis «El Ninja» Salcedo, del equipo Bulls, campeón nacional 2023, peleó por un título internacional en Chile.', fuente: 3 },
  ],
  citas: [
    { texto: 'Pese a la diferencia de tamaño, se impuso con estrategia y corazón.', fuente: 1 },
    { texto: 'Entrenan sin esperar nada a cambio, solo por sus sueños.', fuente: 1 },
  ],
  fuentes: [BULLS_HORARIOS, CORREO_NACIONAL, CORREO_CUSCO, LIBERO_CHILE, BULLS_AFICHE],
}

export const omar: Profesor = {
  nombre: 'Omar «Pecho» Salazar',
  titular: ['OMAR', '«PECHO» SALAZAR'],
  corto: 'Omar',
  roles: ['Head coach de Sparta Fight Lab', 'Bicampeón sudamericano de kickboxing', 'Cirujano dentista'],
  foto: '/victory.jpg',
  fotoPos: '70% 20%',
  resumen:
    'Huancaíno, cirujano dentista y bicampeón sudamericano de kickboxing. Dice que su mejor arma es el pulmón que da entrenar a 3,500 m s. n. m., y que su sueño es formar a la próxima generación de talentos de Huancayo.',
  ensena: ['Kickboxing', 'Muay Thai', 'MMA'],
  logros: [
    { cuando: '2025', texto: 'Bicampeón sudamericano de kickboxing en Cusco: oro tras vencer a rivales de Ecuador y Chile.', fuente: 0 },
    { cuando: '2025', texto: 'Campeón nacional en 60 kg (Campeonato Nacional, Lima). Con eso entró a la selección peruana.', fuente: 1 },
    { cuando: '2019', texto: 'Campeón sudamericano WAKO.', fuente: 2 },
  ],
  citas: [
    { texto: 'Orgulloso de ser huancaíno y de haber traído la medalla de oro para Huancayo y para Perú.', fuente: 0 },
    { texto: 'Nuestro fuerte fue el oxígeno, ya que Huancayo está a 3,500 metros sobre el nivel del mar.', fuente: 0 },
    { texto: 'Estamos abriendo puertas para las nuevas generaciones. En Huancayo hay mucho nivel.', fuente: 2 },
  ],
  fuentes: [CORREO_BICAMPEON, CORREO_NACIONAL, CORREO_CUSCO],
}

export const profesorDe = (academyId: string): Profesor => (academyId === 'bulls' ? farid : omar)

/** El equipo que se muestra en la web. Bulls: los profesores de su horario publicado. */
export function equipoDe(academyId: string): MiembroEquipo[] {
  if (academyId === 'bulls') {
    return [
      { nombre: 'Farid Buendía Castro', clases: 'Kick/Thai · BJJ · Boxeo', foto: farid.foto, principal: true },
      { nombre: 'Leonardo Manrique', clases: 'Boxeo · Kick/Thai' },
      { nombre: 'Billy Medrano Alberto', clases: 'Boxeo · Kick/Thai' },
      { nombre: 'Sebastián Florentini Valdez', clases: 'Kick/Thai' },
    ]
  }
  return []
}

/**
 * El horario de la demo es uno solo (con los nombres de Sparta). En Bulls cada clase la da
 * alguien de su equipo real: Muay Thai y BJJ, Farid (los dicta en su horario publicado).
 */
const EN_BULLS: Record<string, string> = {
  'Omar Pecho': 'Farid Buendía',
  'Valeria Campos': 'Farid Buendía',
  'Jorge Salazar': 'Billy Medrano',
  'Renzo Paredes': 'Leonardo Manrique',
}

export function coachDe(academyId: string, nombre: string) {
  return academyId === 'bulls' ? (EN_BULLS[nombre] ?? nombre) : nombre
}

/** Lo mismo dentro de un texto ya armado (los mensajes del chat de WhatsApp). */
export function coachesEnTexto(academyId: string, texto: string) {
  if (academyId !== 'bulls') return texto
  return Object.entries(EN_BULLS).reduce((t, [de, a]) => t.replaceAll(de, a), texto)
}
