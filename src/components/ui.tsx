import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { X } from 'lucide-react'
import { useApp } from '../context/AppContext'

// ---------- Logo ----------

export function Logo({ size = 'md', onDark = false }: { size?: 'sm' | 'md' | 'lg'; onDark?: boolean }) {
  const { academy } = useApp()
  const dims = size === 'lg' ? 'h-12 w-12 text-lg' : size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'
  return (
    <div className="flex items-center gap-3">
      {onDark ? (
        <span className="block h-7 w-7 shrink-0 rounded-sm bg-accent" aria-hidden />
      ) : academy.logoMark ? (
        <img src={academy.logoMark} alt={academy.name} className={`${dims} shrink-0 object-contain`} />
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

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  const { academy } = useApp()
  const shadow = academy.cardStyle === 'rounded' ? 'card-lift' : ''
  return (
    <div
      {...props}
      className={`border border-border bg-surface ${shadow} ${className}`}
      style={{ borderRadius: 'var(--a-radius)' }}
    />
  )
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
    <span className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`} style={{ borderRadius: 999 }}>
      {children}
    </span>
  )
}

// ---------- Avatar ----------

export function Avatar({ src, name, size = 'md' }: { src: string; name: string; size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const dims = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-14 w-14', xl: 'h-24 w-24' }[size]
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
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
  'w-full border border-border bg-surface2 px-3 py-2.5 text-sm text-text outline-none transition-colors placeholder:text-muted focus:border-primary focus-visible:outline-none'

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
