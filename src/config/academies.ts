import type { AcademyConfig } from './types'

/**
 * SPARTA FIGHT LAB — Huancayo. Identidad azul marino (no azul corporativo
 * genérico). Tokens del design system: brand-800 chrome, brand-600 acción,
 * accent-teal marca, accent-gold acento premium. Oswald + Inter.
 */
export const sparta: AcademyConfig = {
  id: 'sparta',
  name: 'Sparta Fight Lab',
  shortName: 'SPARTA',
  slug: 'sparta',
  tagline: 'Laboratorio de combate · Huancayo',
  logoInitials: 'SF',
  logoMark: '/sparta-mark.svg',
  favicon: '/favicon.svg',
  colors: {
    bg: '#F3F6F9',
    surface: '#FFFFFF',
    surface2: '#F3F6F9',
    border: '#E1E7EE',
    text: '#0A1F33',
    muted: '#5C7188',
    ink700: '#33495F',
    primary: '#123863',
    primaryHover: '#1C4D85',
    onPrimary: '#FFFFFF',
    accent: '#0F9CAE',
    gold: '#9C7A3C',
    brand800: '#081B30',
  },
  typography: {
    display: "'Oswald', sans-serif",
    body: "'Inter', sans-serif",
    displayTracking: '0',
    uppercaseDisplay: true,
  },
  navigation: 'left',
  cardStyle: 'rounded',
  dashboardLayout: ['today', 'metrics', 'attention', 'schedule'],
  terminology: {
    students: 'Alumnos',
    student: 'Alumno',
    checkIn: 'Check-in',
    coach: 'Coach',
  },
  enabledModules: ['dashboard', 'checkin', 'cobrar', 'caja', 'students', 'leads', 'inbox', 'messages', 'shop', 'numbers', 'memberships', 'schedule', 'branding'],
  landing: {
    layout: 'editorial',
    heroImage: '/victory.jpg',
    tagline: 'Técnica limpia. Método. Carácter.',
    heroTitle: ['PRECISIÓN', 'DE CAMPEÓN'],
    founderNote:
      'Fundado por Omar "Pecho" Salazar, cirujano dentista y bicampeón sudamericano de kickboxing. Forjado en Huancayo, a 3,500 m s. n. m.',
    ctaPrimary: 'EMPIEZA A ENTRENAR',
    ctaSecondary: 'VER HORARIOS',
    disciplinesTitle: 'Disciplinas',
    benefits: [
      { title: 'Pulmón de altura', text: 'Entrenas a 3,500 m s. n. m. La resistencia que aquí se gana, abajo se nota.' },
      { title: 'Técnica de corta distancia', text: 'El sello huancaíno: golpes cortos a zonas blandas que desgastan al rival.' },
      { title: 'Método, no improvisación', text: 'Cada clase sigue un plan. La precisión se entrena como todo lo demás.' },
      { title: 'Escuela de campeones', text: 'Un bicampeón sudamericano formando a la próxima generación de talentos.' },
    ],
    ctaTitle: 'PRUEBA TU PRIMERA CLASE',
    ctaSubtitle: 'Déjanos tus datos y te contactamos por WhatsApp para agendar tu clase de prueba gratuita.',
    address: 'Av. Ferrocarril 742, Huancayo, Junín',
    whatsapp: '+51 987 654 321',
    instagram: '@spartafightlab.hyo',
    footerHours: 'Lun – Sáb · 6:00 AM – 10:00 PM',
  },
}

/**
 * BULLS FIGHT CLUB — Huancayo. Identidad sacada de su logo y de su local:
 * el toro rojo sobre negro, los cuernos y las franjas de los sacos en dorado,
 * paredes blancas y tatami negro. Panel claro (se lee en el mostrador) con la
 * barra de arriba negra; la web abre con la foto del local.
 */
export const bulls: AcademyConfig = {
  id: 'bulls',
  name: 'Bulls Fight Club',
  shortName: 'BULLS',
  slug: 'bulls',
  tagline: 'Fight Club · Huancayo',
  logoInitials: 'BF',
  logoMark: '/bulls-logo.webp',
  logoMarkOnDark: '/bulls-logo.webp',
  favicon: '/bulls-logo.webp',
  colors: {
    bg: '#F1F0ED', // pared blanca
    surface: '#FFFFFF',
    surface2: '#E9E7E3',
    border: '#DCD8D1',
    text: '#161614', // negro del logo
    muted: '#5D5952',
    ink700: '#363430',
    primary: '#E40D1D', // rojo del toro
    primaryHover: '#C10A18',
    onPrimary: '#FFFFFF',
    accent: '#C9A45C', // dorado de los sacos (sobre negro)
    gold: '#94742F', // el mismo dorado, más hondo para leerse sobre claro
    brand800: '#161614',
  },
  typography: {
    display: "'Barlow Condensed', sans-serif",
    body: "'Barlow', sans-serif",
    displayTracking: '0.01em',
    uppercaseDisplay: true,
  },
  navigation: 'top',
  cardStyle: 'rounded',
  dashboardLayout: ['metrics', 'attention', 'today', 'schedule'],
  terminology: {
    students: 'Atletas',
    student: 'Atleta',
    checkIn: 'Control de acceso',
    coach: 'Entrenador',
  },
  enabledModules: ['dashboard', 'checkin', 'cobrar', 'students', 'leads', 'inbox', 'caja', 'messages', 'numbers', 'shop', 'schedule', 'memberships', 'branding'],
  landing: {
    layout: 'immersive',
    heroImage: '/bulls-portada.webp',
    heroIsPoster: true,
    tagline: 'Fight Club · Huancayo',
    heroTitle: ['ENTRENA DURO,', 'PELEA INTELIGENTE'],
    heroText: 'Brazilian Jiu-Jitsu, Kickboxing, Boxeo, Muay Thai y MMA. Tu primera clase es gratis.',
    ctaPrimary: 'ÚNETE AL CLUB',
    ctaSecondary: 'VER HORARIOS',
    disciplinesTitle: 'Nuestras clases',
    benefits: [
      { title: 'Ring y sacos de verdad', text: 'Ring completo, tatami y una fila de sacos pesados. Entrenas como pelea un profesional.' },
      { title: 'Todas las artes en un club', text: 'BJJ, Kickboxing, Boxeo, Muay Thai y MMA con el mismo plan.' },
      { title: 'Horarios para el que trabaja', text: 'Clases de mañana, tarde y noche, seis días a la semana.' },
      { title: 'Equipo competidor', text: 'Programa de competencia con acompañamiento en cada evento.' },
    ],
    ctaTitle: 'Tu primera clase es gratis',
    ctaSubtitle: 'Escríbenos y separa tu clase de prueba esta misma semana. Sin compromiso.',
    address: 'Jr. Piura 940, Huancayo',
    whatsapp: '+51 912 345 678',
    instagram: 'Bulls Fight Club en Facebook',
    footerHours: 'Lun – Sáb · 7:00 AM – 9:30 PM',
  },
}

export const academies: Record<string, AcademyConfig> = { sparta, bulls }
