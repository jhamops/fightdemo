import { useEffect, useState } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from 'react'
import { Lightbulb, MessageCircle, X } from 'lucide-react'
import { enlaceWhatsApp } from '../data/domain'
import { useApp } from '../context/AppContext'

// ---------- Logo ----------

export function Logo({ size = 'md', onDark = false }: { size?: 'sm' | 'md' | 'lg'; onDark?: boolean }) {
  const { academy } = useApp()
  const dims = size === 'lg' ? 'h-12 w-12 text-lg' : size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'
  return (
    <div className="flex items-center gap-3">
      {(onDark ? academy.logoMarkOnDark : academy.logoMark) ? (
        <img src={onDark ? academy.logoMarkOnDark : academy.logoMark} alt={academy.name} className={`${dims} shrink-0 object-contain`} />
      ) : onDark ? (
        <span className="block h-7 w-7 shrink-0 rounded-sm bg-accent" aria-hidden />
      ) : (
        <div
          className={`${dims} flex items-center justify-center bg-accent font-display font-semibold text-onprimary`}
          style={{ borderRadius: 4, letterSpacing: '0.02em' }}
        >
          {academy.logoInitials}
        </div>
      )}
      <div className="leading-tight">
        <div className={`display-sm ${onDark ? 'text-white' : 'text-text'}`} style={{ fontSize: size === 'lg' ? 20 : 16 }}>
          {academy.shortName}
        </div>
        <div className={`caption ${onDark ? 'text-white/55' : 'text-muted'}`}>{academy.tagline}</div>
      </div>
    </div>
  )
}

/**
 * Pinta un bloque (barra de arriba, pie) sobre el color oscuro de la marca:
 * redefine las variables solo ahí adentro, así lo de adentro sigue usando
 * text-text, text-muted, bg-surface… y se lee sobre negro o azul noche.
 */
export function varsOscuras(c: { brand800: string; accent: string }): CSSProperties {
  return {
    ['--a-bg' as string]: c.brand800,
    ['--a-surface' as string]: `color-mix(in srgb, ${c.brand800} 88%, white)`,
    ['--a-surface-2' as string]: 'rgba(255,255,255,0.09)',
    ['--a-border' as string]: 'rgba(255,255,255,0.14)',
    ['--a-text' as string]: '#FFFFFF',
    ['--a-ink-700' as string]: '#E4E0D8',
    ['--a-muted' as string]: '#B3AEA5',
    ['--a-gold' as string]: c.accent,
    color: '#FFFFFF',
  }
}

// ---------- Botón ----------

type BtnVariant = 'primary' | 'ghost' | 'outline' | 'danger'

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant }) {
  const styles: Record<BtnVariant, string> = {
    primary: 'bg-primary text-onprimary hover:bg-primary-hover',
    ghost: 'bg-transparent text-text hover:bg-surface2',
    outline: 'bg-transparent text-text border border-current/40 hover:border-current',
    danger: 'bg-transparent text-red-500 border border-red-500/30 hover:bg-red-500/10',
  }
  return (
    <button
      {...props}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold tracking-wide uppercase transition-colors duration-150 disabled:opacity-50 ${styles[variant]} ${className}`}
      style={{ borderRadius: 'var(--a-radius)' }}
    />
  )
}

// ---------- Card ----------

export function Card({ className = '', style, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`border border-border bg-surface shadow-sm ${className}`} style={{ borderRadius: 'var(--a-radius)', ...style }} />
}

// ---------- Badge ----------

export type BadgeTone = 'green' | 'amber' | 'red' | 'neutral' | 'primary'

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  const tones: Record<BadgeTone, string> = {
    green: 'bg-emerald-500/12 text-emerald-500 border-emerald-500/25',
    amber: 'bg-amber-500/12 text-amber-500 border-amber-500/25',
    red: 'bg-red-500/12 text-red-500 border-red-500/25',
    neutral: 'bg-surface2 text-muted border-border',
    primary: 'bg-primary/12 text-primary border-primary/25',
  }
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`} style={{ borderRadius: 999 }}>
      {children}
    </span>
  )
}

// ---------- Avatar ----------

export function Avatar({ src, name, size = 'md' }: { src: string; name: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const dims = { sm: 'h-8 w-8 text-[11px]', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg', xl: 'h-24 w-24 text-3xl' }[size]
  const [fallo, setFallo] = useState(false)
  if (!src || fallo) {
    const ini = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
    return (
      <span
        aria-label={name}
        className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-primary/12 font-display font-bold text-primary`}
      >
        {ini}
      </span>
    )
  }
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFallo(true)}
      className={`${dims} shrink-0 rounded-full border border-border bg-surface2 object-cover`}
    />
  )
}

// ---------- Título de sección ----------

export function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  const { academy } = useApp()
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2
          className="font-display text-xl font-bold text-text"
          style={{ letterSpacing: academy.typography.displayTracking, textTransform: academy.typography.uppercaseDisplay ? 'uppercase' : 'none' }}
        >
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ---------- StatCard ----------

export function StatCard({ label, value, hint, icon }: { label: string; value: string; hint?: string; icon?: ReactNode }) {
  const { academy } = useApp()
  return (
    <Card className="p-5 transition-colors duration-200 hover:border-muted">
      <div className="flex items-start justify-between">
        <div className="text-[13px] font-medium text-muted">{label}</div>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <div
        className="mt-2 font-display text-3xl font-extrabold text-text"
        style={{ letterSpacing: academy.typography.displayTracking }}
      >
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </Card>
  )
}

// ---------- Modal ----------

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="anim-fade-in absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={`anim-pop relative max-h-[90vh] w-full overflow-y-auto border border-border bg-surface p-6 ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
        style={{ borderRadius: 'var(--a-radius)' }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-text">{title}</h3>
          <button onClick={onClose} className="cursor-pointer p-1 text-muted transition-colors hover:text-text" aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ---------- Estado vacío ----------

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 border border-dashed border-border px-6 py-14 text-center" style={{ borderRadius: 'var(--a-radius)' }}>
      <div className="text-muted">{icon}</div>
      <div className="font-display text-base font-bold text-text">{title}</div>
      <div className="max-w-xs text-sm text-muted">{text}</div>
    </div>
  )
}

// ---------- Input / Select ----------

export function Field({ label, children, inverted }: { label: string; children: ReactNode; inverted?: boolean }) {
  return (
    <label className="block">
      <span className={`mb-1.5 block text-xs font-semibold tracking-wide uppercase ${inverted ? 'text-white/45' : 'text-muted'}`}>{label}</span>
      {children}
    </label>
  )
}

export const inputCls =
  'w-full min-h-11 border border-border bg-surface2 px-3 py-2.5 text-[15px] text-text outline-none transition-colors placeholder:text-muted focus:border-primary focus-visible:outline-none'

// ---------- Toasts ----------

export function Toasts() {
  const { toasts } = useApp()
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 md:bottom-6">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="anim-pop flex items-center gap-2 border border-border bg-surface2 px-4 py-2.5 text-sm font-medium text-text shadow-lg"
          style={{ borderRadius: 'var(--a-radius)', borderLeft: '3px solid var(--a-primary)' }}
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}

// ---------- WhatsApp ----------

/**
 * Abre el chat con el mensaje ya escrito (gratis, con el WhatsApp de siempre). Con la API de
 * WhatsApp Business saldría solo; la demo muestra las dos formas en «Mensajes».
 */
export function BotonWhatsApp({
  celular,
  texto,
  onEnviado,
  label = 'WhatsApp',
  className = '',
  grande,
}: {
  celular: string
  texto: string
  onEnviado?: () => void
  label?: string
  className?: string
  grande?: boolean
}) {
  return (
    <a
      href={enlaceWhatsApp(celular, texto)}
      target="_blank"
      rel="noreferrer"
      onClick={() => onEnviado?.()}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border border-emerald-600/30 bg-emerald-600/10 font-semibold text-emerald-700 transition-colors hover:bg-emerald-600/20 ${grande ? 'min-h-12 px-5 text-base' : 'min-h-10 px-3 text-sm'} ${className}`}
      style={{ borderRadius: 'var(--a-radius)' }}
    >
      <MessageCircle size={grande ? 19 : 16} />
      {label}
    </a>
  )
}

// ---------- Chips de filtro ----------

export function Chips<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { id: T; label: string; count?: number }[]
}) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-10 shrink-0 cursor-pointer border px-3.5 text-sm font-semibold transition-colors ${
            value === o.id ? 'border-primary bg-primary text-onprimary' : 'border-border bg-surface text-text hover:border-muted'
          }`}
          style={{ borderRadius: 999 }}
        >
          {o.label}
          {o.count !== undefined && <span className={`ml-1.5 ${value === o.id ? 'opacity-80' : 'text-muted'}`}>{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

// ---------- Aviso de demo ----------

export function NotaDemo({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 border-l-2 border-gold bg-gold/8 px-3 py-2 text-xs leading-relaxed text-ink-700" style={{ borderRadius: 4 }}>
      {children}
    </p>
  )
}

// ---------- Título de página ----------

export function PageTitle({ title, subtitle, action, porque }: { title: string; subtitle?: ReactNode; action?: ReactNode; porque?: ReactNode }) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="display-md text-text">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {porque && <PorQue>{porque}</PorQue>}
    </div>
  )
}

/** El porqué de una pantalla en una línea: qué problema de la academia resuelve. */
export function PorQue({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 flex max-w-3xl items-start gap-2 border-l-[3px] border-primary bg-primary/6 px-3 py-2 text-[14.5px] leading-snug text-text" style={{ borderRadius: 4 }}>
      <Lightbulb size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden />
      <span>
        <strong>Por qué:</strong> {children}
      </span>
    </p>
  )
}
