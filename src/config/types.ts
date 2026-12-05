export type NavigationKind = 'left' | 'right' | 'top'
export type CardStyle = 'sharp' | 'rounded'
export type Role = 'admin' | 'student'

export type ModuleId =
  | 'dashboard'
  | 'checkin'
  | 'cobrar'
  | 'caja'
  | 'students'
  | 'leads'
  | 'inbox'
  | 'messages'
  | 'shop'
  | 'numbers'
  | 'memberships'
  | 'schedule'
  | 'branding'

export interface AcademyColors {
  bg: string
  surface: string
  surface2: string
  border: string
  text: string
  muted: string
  ink700: string
  primary: string
  primaryHover: string
  onPrimary: string
  accent: string
  gold: string
  brand800: string
}

export interface AcademyLanding {
  layout: 'immersive' | 'editorial'
  heroImage: string
  /** la portada es un afiche (con su propio texto): se muestra entera, no de fondo */
  heroIsPoster?: boolean
  tagline: string
  heroTitle: [string, string] // dos líneas del titular
  /** frase bajo el titular (si falta, una genérica con las disciplinas) */
  heroText?: string
  founderNote?: string
  ctaPrimary: string
  ctaSecondary: string
  disciplinesTitle: string
  benefits: { title: string; text: string }[]
  ctaTitle: string
  ctaSubtitle: string
  address: string
  whatsapp: string
  instagram: string
  footerHours: string
}

export interface AcademyConfig {
  id: string
  name: string
  shortName: string
  slug: string
  tagline: string
  logoInitials: string
  /** marca gráfica (SVG/imagen); si falta, se usan las iniciales */
  logoMark?: string
  /** la marca que se ve sobre fondo oscuro (si falta, un cuadro del color secundario) */
  logoMarkOnDark?: string
  favicon: string
  colors: AcademyColors
  typography: {
    display: string
    body: string
    /** tracking ancho para titulares estilo deportivo */
    displayTracking: string
    uppercaseDisplay: boolean
  }
  navigation: NavigationKind
  cardStyle: CardStyle
  /** orden de secciones del dashboard admin */
  dashboardLayout: ('today' | 'metrics' | 'attention' | 'schedule')[]
  terminology: {
    students: string
    student: string
    checkIn: string
    coach: string
  }
  enabledModules: ModuleId[]
  landing: AcademyLanding
}
