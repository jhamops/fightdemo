import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export type LandingMode = 'dark' | 'light'

interface LandingTheme {
  dark: boolean
  mode: LandingMode
  setMode: (m: LandingMode) => void
}

const Ctx = createContext<LandingTheme | null>(null)

export function LandingThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<LandingMode>(() => {
    const saved = sessionStorage.getItem('landing-mode')
    return saved === 'light' || saved === 'dark' ? saved : 'dark'
  })

  const setMode = (m: LandingMode) => {
    sessionStorage.setItem('landing-mode', m)
    setModeState(m)
  }

  useEffect(() => {
    document.documentElement.dataset.landing = mode
  }, [mode])

  return <Ctx.Provider value={{ dark: mode === 'dark', mode, setMode }}>{children}</Ctx.Provider>
}

export function useLandingTheme() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useLandingTheme requiere LandingThemeProvider')
  return ctx
}

export function useTone() {
  const { dark, mode, setMode } = useLandingTheme()
  return {
    dark,
    mode,
    setMode,
    page: dark ? 'landing-dark' : 'landing-light',
    header: 'ls-header',
    nav: dark ? 'text-white/80 hover:text-white' : 'text-[#5C7188] hover:text-[#0A1F33]',
    band: 'ls-band',
    section: 'ls-section',
    sectionAlt: 'ls-alt',
    ink: 'ls-ink',
    muted: 'ls-muted',
    faint: 'ls-faint',
    card: 'ls-card',
    cardDeep: 'ls-deep',
    silo: 'ls-silo',
    form: 'ls-form',
    input: dark
      ? 'w-full border border-white/10 bg-[#081B30] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-accent focus-visible:outline-none'
      : 'w-full border border-[#E1E7EE] bg-[#F3F6F9] px-3 py-2.5 text-sm text-[#0A1F33] outline-none placeholder:text-[#93A5B8] focus:border-primary focus-visible:outline-none',
    outlineBtn: dark
      ? 'border-white/40 text-white hover:border-white'
      : 'border-[#123863]/30 text-[#123863] hover:border-[#123863]',
    veil: dark ? 'hero-photo-veil' : 'hero-photo-veil-light',
    watermark: dark ? 'hero-watermark' : 'hero-watermark-light',
    focus: dark ? '#3FD0E2' : '#123863',
  }
}
