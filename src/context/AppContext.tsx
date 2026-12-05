import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { academies } from '../config/academies'
import type { AcademyConfig, CardStyle, NavigationKind, Role } from '../config/types'

export interface BrandingOverrides {
  primary: string
  accent: string
  navigation: NavigationKind
  cardStyle: CardStyle
  logoInitials: string
}

interface Toast {
  id: number
  message: string
  kind: 'success' | 'info'
}

interface AppState {
  academyId: string
  /** false hasta que alguien elige una academia: la demo no abre con ninguna puesta */
  elegida: boolean
  academy: AcademyConfig
  overrides: BrandingOverrides
  setAcademy: (id: string | null) => void
  setOverrides: (o: Partial<BrandingOverrides>) => void
  resetOverrides: () => void
  role: Role | null
  login: (role: Role) => void
  logout: () => void
  toasts: Toast[]
  notify: (message: string, kind?: Toast['kind']) => void
}

const defaults = (cfg: AcademyConfig): BrandingOverrides => ({
  primary: cfg.colors.primary,
  accent: cfg.colors.accent,
  navigation: cfg.navigation,
  cardStyle: cfg.cardStyle,
  logoInitials: cfg.logoInitials,
})

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  // Ninguna por defecto. Se puede abrir directo con ?academia=bulls (para mandar el enlace).
  const [elegidaId, setElegidaId] = useState<string | null>(() => {
    const deLaUrl = new URLSearchParams(window.location.search).get('academia')
    if (deLaUrl && academies[deLaUrl]) {
      sessionStorage.setItem('academy', deLaUrl)
      return deLaUrl
    }
    const guardada = sessionStorage.getItem('academy')
    return guardada && academies[guardada] ? guardada : null
  })
  // mientras no eligen, los componentes igual necesitan una configuración: se usa la primera
  const academyId = elegidaId ?? 'sparta'
  const [role, setRoleState] = useState<Role | null>(() => (sessionStorage.getItem('role') as Role) || null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [overridesByAcademy, setOverridesByAcademy] = useState<Record<string, BrandingOverrides>>(() => {
    try {
      return JSON.parse(sessionStorage.getItem('branding-v3') || '{}')
    } catch {
      return {}
    }
  })

  const base = academies[academyId]
  const overrides = overridesByAcademy[academyId] ?? defaults(base)

  const academy = useMemo<AcademyConfig>(() => {
    return {
      ...base,
      navigation: overrides.navigation,
      cardStyle: overrides.cardStyle,
      logoInitials: overrides.logoInitials,
      colors: {
        ...base.colors,
        primary: overrides.primary,
        primaryHover: overrides.primary === base.colors.primary ? base.colors.primaryHover : overrides.primary,
        accent: overrides.accent,
      },
    }
  }, [base, overrides])

  // Aplica los tokens de la academia como variables CSS en runtime
  useEffect(() => {
    const r = document.documentElement
    const c = academy.colors
    r.style.setProperty('--a-bg', c.bg)
    r.style.setProperty('--a-surface', c.surface)
    r.style.setProperty('--a-surface-2', c.surface2)
    r.style.setProperty('--a-border', c.border)
    r.style.setProperty('--a-text', c.text)
    r.style.setProperty('--a-ink-700', c.ink700)
    r.style.setProperty('--a-muted', c.muted)
    r.style.setProperty('--a-primary', c.primary)
    r.style.setProperty('--a-primary-hover', c.primaryHover)
    r.style.setProperty('--a-on-primary', c.onPrimary)
    r.style.setProperty('--a-accent', c.accent)
    r.style.setProperty('--a-gold', c.gold)
    r.style.setProperty('--a-brand-800', c.brand800)
    r.style.setProperty('--a-focus', c.primary)
    r.style.setProperty('--a-font-display', academy.typography.display)
    r.style.setProperty('--a-font-body', academy.typography.body)
    r.style.setProperty('--a-radius', academy.cardStyle === 'rounded' ? '12px' : '6px')
    r.style.setProperty('--a-shadow-sm', '0 1px 2px rgba(10, 31, 51, 0.06)')
    r.style.setProperty('--a-shadow-md', '0 8px 24px rgba(10, 31, 51, 0.10)')
    r.style.setProperty('--a-shadow-lg', '0 24px 48px rgba(10, 31, 51, 0.16)')
    document.title = elegidaId ? academy.name : 'Demo para academias de Huancayo'
    const meta = document.querySelector('meta[name="theme-color"]') ?? (() => {
      const m = document.createElement('meta')
      m.setAttribute('name', 'theme-color')
      document.head.appendChild(m)
      return m
    })()
    meta.setAttribute('content', c.bg)
    // Favicon dinámico por academia
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="${c.primary}"/><text x="16" y="22" font-family="sans-serif" font-size="14" font-weight="900" fill="${c.onPrimary}" text-anchor="middle">${academy.logoInitials}</text></svg>`
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.href = academy.logoMarkOnDark && elegidaId ? academy.logoMarkOnDark : `data:image/svg+xml,${encodeURIComponent(svg)}`
  }, [academy, elegidaId])

  useEffect(() => {
    sessionStorage.setItem('branding-v3', JSON.stringify(overridesByAcademy))
  }, [overridesByAcademy])

  const notify = (message: string, kind: Toast['kind'] = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }

  const value: AppState = {
    academyId,
    elegida: elegidaId !== null,
    academy,
    overrides,
    setAcademy: (id) => {
      if (id) sessionStorage.setItem('academy', id)
      else sessionStorage.removeItem('academy')
      setElegidaId(id)
    },
    setOverrides: (o) =>
      setOverridesByAcademy((m) => ({ ...m, [academyId]: { ...overrides, ...o } })),
    resetOverrides: () => setOverridesByAcademy((m) => ({ ...m, [academyId]: defaults(base) })),
    role,
    login: (r) => {
      sessionStorage.setItem('role', r)
      setRoleState(r)
    },
    logout: () => {
      sessionStorage.removeItem('role')
      setRoleState(null)
    },
    toasts,
    notify,
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider')
  return ctx
}
