import type { AcademyConfig } from './types'

const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`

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
      'Fundado por Omar "Pecho" Salazar, bicampeón sudamericano de kickboxing. Forjado en Huancayo, a 3,500 m s. n. m.',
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
 * BULLS FC — misma plataforma, identidad totalmente distinta:
 * claro, rojo escarlata, topbar, esquinas redondeadas, Barlow Condensed.
 */
export const bulls: AcademyConfig = {
  id: 'bulls',
  name: 'Bulls Fight Club',
  shortName: 'BULLS FC',
  slug: 'bulls',
  tagline: 'Fight Club · Lima Norte',
  logoInitials: 'BF',
  favicon: '/favicon.svg',
  colors: {
    bg: '#f6f4f0',
    surface: '#ffffff',
    surface2: '#efece6',
    border: '#e2ddd4',
    text: '#17150f',
    muted: '#6f6a5e',
    ink700: '#3d3a32',
    primary: '#d3171f',
    primaryHover: '#b01219',
    onPrimary: '#ffffff',
    accent: '#17150f',
    gold: '#9C7A3C',
    brand800: '#17150f',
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
    layout: 'editorial',
    heroImage: img('photo-1517438322307-e67111335449', 1600),
    tagline: 'El club donde nacen los campeones',
    heroTitle: ['ENTRENA DURO,', 'PELEA INTELIGENTE'],
    ctaPrimary: 'ÚNETE AL CLUB',
    ctaSecondary: 'CONOCE LAS CLASES',
    disciplinesTitle: 'Nuestras clases',
    benefits: [
      { title: 'Ambiente familiar', text: 'Un club de barrio con estándares profesionales. Todos son bienvenidos.' },
      { title: 'Planes accesibles', text: 'Membresías pensadas para que entrenar nunca sea un lujo.' },
      { title: 'Horarios flexibles', text: 'Clases de mañana, tarde y noche, seis días a la semana.' },
      { title: 'Equipo competidor', text: 'Programa de competencia con acompañamiento en cada evento.' },
    ],
    ctaTitle: 'Tu primera clase es gratis',
    ctaSubtitle: 'Escríbenos y separa tu clase de prueba esta misma semana. Sin compromiso.',
    address: 'Jr. Los Toros 121, Los Olivos, Lima',
    whatsapp: '+51 912 345 678',
    instagram: '@bullsfc.lima',
    footerHours: 'Lun – Sáb · 7:00 AM – 9:30 PM',
  },
}

export const academies: Record<string, AcademyConfig> = { sparta, bulls }
