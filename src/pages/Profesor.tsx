import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink, Quote, Trophy } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { profesorDe } from '../data/profesores'
import { Button, Logo, Toasts, varsOscuras } from '../components/ui'
import DemoDock from '../components/DemoDock'

/**
 * La presentación del profesor principal de la academia: quién es, qué enseña, qué ganó y
 * qué dice. Cada dato lleva su fuente al pie (prensa o la página del club): en una academia
 * el profesor es la razón por la que alguien se inscribe, y un logro inventado se cae solo.
 */
/** luminancia relativa (WCAG) de un color #rrggbb */
function luz(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export default function Profesor() {
  const { academy } = useApp()
  const p = profesorDe(academy.id)
  const c = academy.colors
  // sobre el fondo oscuro, el color principal solo si se lee (el azul de Sparta no: va el turquesa)
  const fuerte = luz(c.primary) > 0.1 ? c.primary : c.accent
  const primarioOscuro = fuerte !== c.primary

  return (
    <div className="min-h-screen bg-bg text-text">
      <header
        className="sticky top-0 z-40 border-b border-border"
        style={{ ...varsOscuras(c), background: c.brand800, borderBottom: `3px solid ${c.accent}` }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 md:px-8">
          <Link to="/" aria-label="Volver a la web">
            <Logo onDark />
          </Link>
          <Link to="/" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted hover:text-text">
            <ArrowLeft size={16} /> La web
          </Link>
        </div>
      </header>

      {/* Portada: foto + nombre + lo que es */}
      <section style={{ ...varsOscuras(c), background: c.brand800 }}>
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:px-8 md:py-16">
          <img
            src={p.foto}
            alt={p.nombre}
            className="aspect-[4/5] w-full max-w-sm justify-self-center object-cover shadow-2xl md:max-w-none"
            style={{ borderRadius: 'var(--a-radius)', objectPosition: p.fotoPos }}
          />
          <div>
            <p className="eyebrow inline-flex items-center gap-3 text-accent">
              <span className="h-[3px] w-10 bg-accent" aria-hidden />
              {academy.terminology.coach === 'Coach' ? 'Head coach' : 'Profesor principal'} · {academy.name}
            </p>
            <h1 className="display-xl mt-4 text-white">
              {p.titular[0]}
              <br />
              <span style={{ color: fuerte }}>{p.titular[1]}</span>
            </h1>
            <ul className="mt-5 flex flex-wrap gap-2">
              {p.roles.map((r) => (
                <li key={r} className="border border-border px-3 py-1.5 text-sm font-semibold text-white" style={{ borderRadius: 999 }}>
                  {r}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-700">{p.resumen}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold tracking-widest text-muted uppercase">Enseña</span>
              {p.ensena.map((d) => (
                <span
                  key={d}
                  className={`px-3 py-1 text-sm font-bold ${primarioOscuro ? 'border-2 text-white' : 'bg-primary text-onprimary'}`}
                  style={{ borderRadius: 999, borderColor: primarioOscuro ? fuerte : undefined }}
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-12 md:px-8">
        <section>
          <h2 className="display-lg text-text">Logros</h2>
          <ol className="mt-6 space-y-3">
            {p.logros.map((l, i) => (
              <li key={i} className="flex gap-4 border border-border bg-surface p-4 sm:p-5" style={{ borderRadius: 'var(--a-radius)' }}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary text-onprimary" style={{ borderRadius: 999 }}>
                  <Trophy size={20} />
                </span>
                <div className="min-w-0">
                  <div className="font-display text-xl font-bold text-primary">{l.cuando}</div>
                  <p className="mt-0.5 text-[16px] leading-relaxed text-text">{l.texto}</p>
                  <p className="mt-1 text-xs text-muted">Fuente: {p.fuentes[l.fuente].nombre.split(' · ')[0]}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="display-lg text-text">En sus palabras</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {p.citas.map((q) => (
              <figure key={q.texto} className="border-l-4 border-primary bg-surface p-5" style={{ borderRadius: 'var(--a-radius)' }}>
                <Quote size={22} className="text-gold" aria-hidden />
                <blockquote className="mt-2 text-[18px] leading-relaxed font-semibold text-text">«{q.texto}»</blockquote>
                <figcaption className="mt-2 text-sm text-muted">
                  {p.corto}, en {p.fuentes[q.fuente].nombre.split(' · ')[0]} ({p.fuentes[q.fuente].fecha})
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-start gap-4 border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between" style={{ borderRadius: 'var(--a-radius)' }}>
          <div>
            <h2 className="display-md text-text">Entrena con {p.corto}</h2>
            <p className="mt-1 text-muted">La primera clase es gratis. Déjanos tu WhatsApp y te separamos un cupo.</p>
          </div>
          <a href="/#cta">
            <Button className="px-6 py-3.5">
              QUIERO MI CLASE <ArrowRight size={16} />
            </Button>
          </a>
        </section>

        <section>
          <h2 className="text-sm font-bold tracking-widest text-muted uppercase">De dónde sale cada dato</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {p.fuentes.map((f) => (
              <li key={f.url + f.nombre}>
                <a href={f.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1.5 text-ink-700 underline hover:text-text">
                  <ExternalLink size={14} className="mt-0.5 shrink-0" />
                  {f.nombre} · {f.fecha}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <DemoDock />
      <Toasts />
    </div>
  )
}
