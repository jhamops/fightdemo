import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, AtSign, CheckCircle2, Clock, MapPin, MessageCircle, Moon, Sun } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDemo } from '../context/DemoStore'
import { coaches, disciplines, weekSchedule } from '../data/mock'
import { coachDe, equipoDe, profesorDe } from '../data/profesores'
import { Button, Field, Logo, Toasts, inputCls, varsOscuras } from '../components/ui'
import { DemoSwitcher } from '../components/AppShell'
import { LandingThemeProvider, useTone } from './landing/theme'
import {
  SpartaFaq,
  SpartaGallery,
  SpartaLocation,
  SpartaPath,
  SpartaPlans,
  SpartaReviews,
  SpartaStats,
} from './landing/ExtraSections'

const shell = 'mx-auto w-full max-w-[1152px] px-6 md:px-8'
const sectionY = 'scroll-mt-24 py-16 md:py-24'

function CoachSilhouette({ name }: { name: string }) {
  const t = useTone()
  return (
    <div className={`flex aspect-[4/5] items-end justify-center ${t.silo}`} aria-hidden>
      <svg viewBox="0 0 80 90" className="h-[78%] w-[70%]" fill="currentColor">
        <circle cx="40" cy="24" r="16" />
        <path d="M8 90c2-24 16-38 32-38s30 14 32 38H8z" />
        <title>{name}</title>
      </svg>
    </div>
  )
}

function PublicHeader() {
  const { academy } = useApp()
  const t = useTone()
  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md shadow-[inset_0_3px_0_0_var(--a-accent)] ${t.header}`}>
      <div className={`flex items-center justify-between gap-3 py-4 ${shell}`}>
        <Logo onDark={t.dark} />
        <div className="flex items-center gap-3 sm:gap-5">
          <a href="#disciplinas" className={`hidden text-sm font-semibold md:block ${t.nav}`}>
            Disciplinas
          </a>
          <a href="#horarios" className={`hidden text-sm font-semibold md:block ${t.nav}`}>
            Horarios
          </a>
          <a href="#planes" className={`hidden text-sm font-semibold md:block ${t.nav}`}>
            Planes
          </a>
          <a href="#faq" className={`hidden text-sm font-semibold lg:block ${t.nav}`}>
            FAQ
          </a>
          <button
            type="button"
            onClick={() => t.setMode(t.dark ? 'light' : 'dark')}
            className={`cursor-pointer p-2 ${t.nav}`}
            aria-label={t.dark ? 'Pasar a versión clara' : 'Pasar a versión oscura'}
          >
            {t.dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Link to="/login">
            <Button className="bg-[#1C4D85] px-4 hover:bg-[#2C65A8] sm:px-5">ACCESO {academy.terminology.students.toUpperCase()}</Button>
          </Link>
        </div>
      </div>
    </header>
  )
}

function EditorialHeader() {
  const { academy } = useApp()
  return (
    <header
      className="sticky top-0 z-40 border-b border-border backdrop-blur"
      style={{ ...varsOscuras(academy.colors), background: academy.colors.brand800, borderBottom: `3px solid ${academy.colors.accent}` }}
    >
      <div className={`flex items-center justify-between gap-3 py-3 ${shell}`}>
        <Logo onDark />
        <div className="flex items-center gap-6">
          <a href="#horarios" className="hidden text-sm font-semibold text-muted hover:text-text sm:block">
            Horarios
          </a>
          <a href="#disciplinas" className="hidden text-sm font-semibold text-muted hover:text-text sm:block">
            Disciplinas
          </a>
          <Link to="/login">
            <Button className="px-4 sm:px-5">ACCESO {academy.terminology.students.toUpperCase()}</Button>
          </Link>
        </div>
      </div>
    </header>
  )
}

function SpartaHero() {
  const { academy } = useApp()
  const students = useDemo().e.alumnos.filter((a) => !a.baja)
  const l = academy.landing
  const t = useTone()
  return (
    <section className={`relative isolate min-h-[100svh] overflow-hidden ${t.dark ? 'bg-brand-800' : 'bg-[#F3F6F9]'}`}>
      <div className="absolute inset-0">
        <img
          src={l.heroImage}
          alt='Omar "Pecho" Salazar, bicampeón sudamericano de kickboxing'
          className="photo-navy h-full w-full object-cover hero-crop"
          style={{ objectPosition: '100% 18%' }}
        />
        <div className={`${t.veil} absolute inset-0`} />
      </div>
      <p className={`${t.watermark} absolute -left-6 bottom-[-8%] hidden md:block`} aria-hidden>
        SPARTA
      </p>
      <span className="absolute top-[18%] right-[12%] hidden h-16 w-16 rounded-sm bg-accent md:block" aria-hidden />
      <span className="gold-slash absolute top-[16%] right-[22%] hidden md:block" aria-hidden />

      <div className={`relative flex min-h-[100svh] items-end pb-20 md:items-center md:pb-24 ${shell}`}>
        <div className="relative z-10 max-w-md pt-28 md:pt-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="gold-rule" />
            <p className="eyebrow text-accent">{l.tagline}</p>
          </div>
          <h1 className={`display-hero ${t.dark ? 'text-white' : 'text-[#0A1F33]'}`}>
            {l.heroTitle[0]}
            <br />
            <span className={t.dark ? 'text-[#2C65A8]' : 'text-[#123863]'}>{l.heroTitle[1]}</span>
          </h1>
          <p className={`body-lg mt-8 max-w-md ${t.dark ? 'text-white/80' : 'text-[#33495F]'}`}>
            Clases de MMA, Muay Thai, Boxeo y BJJ para todos los niveles. Tu primera clase es gratis.
          </p>
          {l.founderNote && (
            <p className={`mt-6 max-w-lg border-l-2 border-gold pl-4 text-sm leading-relaxed ${t.dark ? 'text-white/70' : 'text-[#5C7188]'}`}>
              {l.founderNote}
            </p>
          )}
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#cta">
              <Button className="bg-[#1C4D85] px-8 py-4 text-base hover:bg-[#2C65A8]">{l.ctaPrimary}</Button>
            </a>
            <a href="#horarios">
              <Button variant="outline" className={`px-8 py-4 text-base ${t.outlineBtn}`}>
                {l.ctaSecondary}
              </Button>
            </a>
          </div>
        </div>
      </div>
      <div
        className="absolute bottom-8 left-6 z-10 bg-[#1C4D85] px-6 py-4 text-onprimary md:left-auto md:right-24"
        style={{ borderRadius: 'var(--a-radius)' }}
      >
        <div className="display-lg leading-none">{students.length}</div>
        <div className="caption mt-1 font-semibold tracking-wide uppercase">{academy.terminology.students} activos</div>
      </div>
    </section>
  )
}

function SpartaManifesto() {
  const t = useTone()
  return (
    <section className={`border-y ${t.band}`}>
      <div className={`${shell} grid gap-10 py-16 md:grid-cols-[auto_1fr] md:items-end md:py-20`}>
        <span className="gold-slash hidden md:block" aria-hidden />
        <p className={`display-xl ${t.ink}`}>
          Técnica limpia.
          <br />
          Método. Carácter.
        </p>
      </div>
    </section>
  )
}

function SpartaDisciplines() {
  const t = useTone()
  return (
    <section id="disciplinas" className={`${t.section} ${sectionY}`}>
      <div className={shell}>
        <span className="gold-rule mb-5" />
        <h2 className={`display-lg mb-12 ${t.ink}`}>Disciplinas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 lg:gap-5">
          {disciplines.map((d, i) => {
            const featured = d.id === 'mma'
            return (
              <a
                key={d.id}
                href="#cta"
                className={`card-lift group relative flex flex-col justify-end overflow-hidden p-6 ${
                  featured ? 'min-h-[420px] lg:col-span-2 lg:row-span-2 lg:min-h-full lg:p-8' : 'min-h-[240px]'
                }`}
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                <img
                  src={d.imgDark}
                  alt={d.name}
                  className="photo-navy absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <div className="disc-overlay absolute inset-0" />
                <span className="relative caption mb-3 font-semibold text-gold">{String(i + 1).padStart(2, '0')}</span>
                <h3 className={`relative text-white ${featured ? 'display-hero' : 'display-lg'}`}>{d.name}</h3>
                <p className={`relative mt-3 text-white/70 ${featured ? 'body-lg max-w-sm' : 'body-sm max-w-[16rem]'}`}>
                  {d.description}
                </p>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function coachDisplayName(name: string) {
  if (name.includes('Pecho')) return ['Omar', '"Pecho"'] as const
  const [first, ...rest] = name.split(' ')
  return [first, rest.join(' ')] as const
}

function SpartaCoaches() {
  const { academy } = useApp()
  const t = useTone()
  return (
    <section className={`${t.sectionAlt} ${sectionY}`}>
      <div className={shell}>
        <span className="gold-rule mb-5" />
        <h2 className={`display-lg mb-12 ${t.ink}`}>
          {academy.terminology.coach === 'Coach' ? 'Coaches' : 'Entrenadores'}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {coaches.map((c) => {
            const [line1, line2] = coachDisplayName(c.name)
            const founder = c.id === 'c1'
            return (
              <div
                key={c.id}
                className={`card-lift overflow-hidden ${t.card} ${founder ? 'sm:col-span-2' : ''}`}
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                {founder ? (
                  <div className="grid sm:grid-cols-2">
                    <div className="relative aspect-[4/5] overflow-hidden sm:aspect-auto sm:min-h-[320px]">
                      <img
                        src={c.photo}
                        alt={c.name}
                        className="photo-navy h-full w-full object-cover"
                        style={{ objectPosition: 'center 20%' }}
                      />
                      <div className={`absolute inset-0 ${t.dark ? 'bg-[#081B30]/25' : 'bg-white/10'}`} />
                    </div>
                    <div className="flex flex-col justify-end p-6">
                      <span className="eyebrow text-gold">Head coach</span>
                      <div className={`display-lg mt-3 ${t.ink}`}>
                        {line1}
                        <br />
                        {line2}
                      </div>
                      <div className={`mt-3 text-sm ${t.muted}`}>{c.specialty}</div>
                      <p className={`mt-4 body-sm ${t.muted}`}>{c.experience}</p>
                      <Link to="/profesor" className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent hover:underline">
                        Conoce a Omar <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    <CoachSilhouette name={c.name} />
                    <div className="p-4">
                      <div className={`display-md ${t.ink}`}>
                        {line1}
                        {line2 ? (
                          <>
                            <br />
                            {line2}
                          </>
                        ) : null}
                      </div>
                      <div className={`body-sm mt-1 ${t.faint}`}>{c.specialty}</div>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function SpartaSchedule() {
  const today = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date().getDay()]
  const t = useTone()
  return (
    <section id="horarios" className={`${t.section} ${sectionY}`}>
      <div className={shell}>
        <span className="gold-rule mb-5" />
        <h2 className={`display-lg mb-12 ${t.ink}`}>Horarios</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {weekSchedule.map((d) => {
            const active = d.day === today
            return (
              <div
                key={d.day}
                className={`${t.cardDeep} p-6 ${active ? 'ring-1 ring-gold lg:col-span-2' : ''}`}
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className={`display-sm ${t.ink}`}>{d.day}</h3>
                  <span className={`caption font-semibold ${active ? 'text-gold' : t.faint}`}>
                    {active ? 'Hoy' : ''}
                    <Clock size={16} className={`ml-2 inline ${active ? 'text-gold' : t.faint}`} />
                  </span>
                </div>
                <ul className={`space-y-3 ${active ? 'md:grid md:grid-cols-2 md:gap-x-8 md:space-y-0 md:gap-y-3' : ''}`}>
                  {d.classes.map((c, i) => (
                    <li key={i} className="grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-3 text-sm">
                      <span className="font-semibold tabular-nums text-gold">{c.time}</span>
                      <span className={`font-medium ${t.ink}`}>{c.discipline}</span>
                      <span className={`caption ${t.faint}`}>{c.coach}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function SpartaBenefits() {
  const { academy } = useApp()
  const t = useTone()
  return (
    <section className={`${t.sectionAlt} ${sectionY}`}>
      <div className={shell}>
        <span className="gold-rule mb-5" />
        <h2 className={`display-lg mb-12 ${t.ink}`}>Por qué entrenar aquí</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {academy.landing.benefits.map((b, i) => (
            <div key={b.title} className={`relative overflow-hidden ${t.card} p-6 pt-8`} style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="display-stat text-gold">{String(i + 1).padStart(2, '0')}</div>
              <h3 className={`display-sm mt-5 ${t.ink}`}>{b.title}</h3>
              <p className={`body-sm mt-3 ${t.muted}`}>{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SpartaCta() {
  const { academy, notify } = useApp()
  const { agregarInteresado } = useDemo()
  const t = useTone()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ nombre: '', whatsapp: '', disciplina: 'Muay Thai' })
  const l = academy.landing

  return (
    <section id="cta" className={`relative overflow-hidden ${sectionY}`}>
      <div className="absolute inset-0">
        <img src={l.heroImage} alt="" className="photo-navy h-full w-full object-cover opacity-20" />
        <div className={`absolute inset-0 ${t.dark ? 'bg-brand-800/88' : 'bg-[#F3F6F9]/90'}`} />
      </div>
      <div className={`relative ${shell} grid items-center gap-12 md:grid-cols-2`}>
        <div>
          <span className="gold-rule mb-6" />
          <h2 className={`display-hero ${t.ink}`}>
            Tu primera
            <br />
            clase es
            <br />
            <span className="text-gold">gratis</span>
          </h2>
          <p className={`mt-6 max-w-sm ${t.muted}`}>{l.ctaSubtitle}</p>
        </div>

        {sent ? (
          <div className={`${t.form} flex max-w-md flex-col items-center gap-3 p-8`} style={{ borderRadius: 'var(--a-radius)' }}>
            <CheckCircle2 size={40} className="text-emerald-500" />
            <div className={`display-sm ${t.ink}`}>Listo, {form.nombre.split(' ')[0]}</div>
            <p className={`text-sm ${t.muted}`}>
              Te escribiremos al <strong className={t.ink}>{form.whatsapp}</strong> para agendar tu clase de {form.disciplina}.
            </p>
          </div>
        ) : (
          <form
            className={`grid w-full max-w-md gap-4 p-6 ${t.form}`}
            style={{ borderRadius: 'var(--a-radius)' }}
            onSubmit={(e) => {
              e.preventDefault()
              setSent(true)
              agregarInteresado({ nombre: form.nombre.trim(), celular: form.whatsapp, disciplina: form.disciplina, origen: 'Página web' })
              notify('Listo: la academia ya te ve en «Interesados»')
            }}
          >
            <Field label="Nombre" inverted={t.dark}>
              <input required className={t.input} style={{ borderRadius: 'var(--a-radius)' }} placeholder="Tu nombre completo"
                value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
            </Field>
            <Field label="WhatsApp" inverted={t.dark}>
              <input required type="tel" className={t.input} style={{ borderRadius: 'var(--a-radius)' }} placeholder="+51 999 999 999"
                value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
            </Field>
            <Field label="Disciplina" inverted={t.dark}>
              <select className={t.input} style={{ borderRadius: 'var(--a-radius)' }}
                value={form.disciplina} onChange={(e) => setForm({ ...form, disciplina: e.target.value })}>
                {disciplines.map((d) => (
                  <option key={d.id}>{d.name}</option>
                ))}
              </select>
            </Field>
            <Button type="submit" className="mt-2 w-full bg-[#1C4D85] py-3.5 hover:bg-[#2C65A8]">
              QUIERO ENTRENAR
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}

function SpartaFooter() {
  const { academy } = useApp()
  const t = useTone()
  const l = academy.landing
  return (
    <footer className={`border-t ${t.dark ? 'border-white/10 bg-brand-800' : 'border-[#E1E7EE] bg-white'}`}>
      <div className={`grid gap-10 py-14 md:grid-cols-3 ${shell}`}>
        <div>
          <Logo onDark={t.dark} />
          <p className={`mt-4 max-w-xs text-sm ${t.muted}`}>
            {academy.name} — {academy.tagline}. Entrenamiento serio para gente seria.
          </p>
        </div>
        <div className="text-sm">
          <h4 className="eyebrow mb-3 text-accent">Contacto</h4>
          <ul className={`space-y-2 ${t.muted}`}>
            <li className="flex items-center gap-2"><MapPin size={14} className="text-accent" /> {l.address}</li>
            <li className="flex items-center gap-2"><MessageCircle size={14} className="text-accent" /> {l.whatsapp}</li>
            <li className="flex items-center gap-2"><AtSign size={14} className="text-accent" /> {l.instagram}</li>
          </ul>
        </div>
        <div className="text-sm">
          <h4 className="eyebrow mb-3 text-accent">Horario</h4>
          <p className={t.muted}>{l.footerHours}</p>
          <Link to="/login" className="mt-4 inline-flex items-center gap-1 font-semibold text-accent hover:underline">
            Acceso {academy.terminology.students.toLowerCase()} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <div className={`caption py-4 text-center ${t.dark ? 'border-t border-white/10' : 'border-t border-[#E1E7EE]'} ${t.faint}`}>
        © 2026 {academy.name}. Todos los derechos reservados.
      </div>
    </footer>
  )
}

function SpartaSite() {
  const t = useTone()
  return (
    <div className={t.page} style={{ ['--a-focus' as string]: t.focus }}>
      <PublicHeader />
      <SpartaHero />
      <SpartaManifesto />
      <SpartaStats />
      <SpartaDisciplines />
      <SpartaPath />
      <SpartaCoaches />
      <SpartaSchedule />
      <SpartaBenefits />
      <SpartaPlans />
      <SpartaReviews />
      <SpartaGallery />
      <SpartaFaq />
      <SpartaLocation />
      <SpartaCta />
      <SpartaFooter />
      <DemoSwitcher />
      <Toasts />
    </div>
  )
}

const darkInput =
  'w-full border border-white/10 bg-[#081B30] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/35 focus:border-accent focus-visible:outline-none'

function Cta({ dark }: { dark?: boolean }) {
  const { academy, notify } = useApp()
  const { agregarInteresado } = useDemo()
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ nombre: '', whatsapp: '', disciplina: 'Muay Thai' })
  const l = academy.landing
  const field = dark ? darkInput : inputCls

  return (
    <section id="cta" className={`relative overflow-hidden ${dark ? sectionY : 'py-24'}`}>
      {dark ? (
        <div className="absolute inset-0">
          <img src={l.heroImage} alt="" className="photo-navy h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-brand-800/85" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-primary/8" />
      )}
      <div className={`relative ${dark ? shell + ' grid items-center gap-12 text-left md:grid-cols-2' : 'mx-auto max-w-3xl px-6 text-center md:px-8'}`}>
        {dark ? (
          <div>
            <span className="gold-rule mb-6" />
            <h2 className="display-hero text-white">
              Tu primera
              <br />
              clase es
              <br />
              <span className="text-gold">gratis</span>
            </h2>
            <p className="mt-6 max-w-sm text-white/55">{l.ctaSubtitle}</p>
          </div>
        ) : (
          <>
            <h2 className="display-xl text-text">{l.ctaTitle}</h2>
            <p className="mx-auto mt-4 max-w-md text-muted">{l.ctaSubtitle}</p>
          </>
        )}

        {sent ? (
          <div
            className={`mx-auto mt-10 flex max-w-md flex-col items-center gap-3 p-8 ${dark ? 'bg-[#122234]' : 'border border-border bg-surface'}`}
            style={{ borderRadius: 'var(--a-radius)' }}
          >
            <CheckCircle2 size={40} className="text-emerald-500" />
            <div className={`display-sm ${dark ? 'text-white' : 'text-text'}`}>Listo, {form.nombre.split(' ')[0]}</div>
            <p className={`text-sm ${dark ? 'text-white/55' : 'text-muted'}`}>
              Te escribiremos al <strong className={dark ? 'text-white' : 'text-text'}>{form.whatsapp}</strong> para agendar tu clase de {form.disciplina}.
            </p>
          </div>
        ) : (
          <form
            className={`grid w-full max-w-md gap-4 p-6 text-left ${dark ? 'bg-[#122234]' : 'mx-auto mt-10'}`}
            style={{ borderRadius: 'var(--a-radius)' }}
            onSubmit={(e) => {
              e.preventDefault()
              setSent(true)
              agregarInteresado({ nombre: form.nombre.trim(), celular: form.whatsapp, disciplina: form.disciplina, origen: 'Página web' })
              notify('Listo: la academia ya te ve en «Interesados»')
            }}
          >
            <Field label="Nombre" inverted={dark}>
              <input
                required
                className={field}
                style={{ borderRadius: 'var(--a-radius)' }}
                placeholder="Tu nombre completo"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </Field>
            <Field label="WhatsApp" inverted={dark}>
              <input
                required
                type="tel"
                className={field}
                style={{ borderRadius: 'var(--a-radius)' }}
                placeholder="+51 999 999 999"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </Field>
            <Field label="Disciplina" inverted={dark}>
              <select
                className={field}
                style={{ borderRadius: 'var(--a-radius)' }}
                value={form.disciplina}
                onChange={(e) => setForm({ ...form, disciplina: e.target.value })}
              >
                {disciplines.map((d) => (
                  <option key={d.id}>{d.name}</option>
                ))}
              </select>
            </Field>
            <Button type="submit" className="mt-2 w-full py-3.5">
              QUIERO ENTRENAR
            </Button>
          </form>
        )}
      </div>
    </section>
  )
}

function Footer({ dark }: { dark?: boolean }) {
  const { academy } = useApp()
  const l = academy.landing
  return (
    <footer className={dark ? 'bg-brand-800' : 'border-t border-border bg-surface'}>
      <div className={`grid gap-10 py-14 md:grid-cols-3 ${shell}`}>
        <div>
          <Logo onDark={dark} />
          <p className={`mt-4 max-w-xs text-sm ${dark ? 'text-white/50' : 'text-muted'}`}>
            {academy.name} — {academy.tagline}. Entrenamiento serio para gente seria.
          </p>
        </div>
        <div className="text-sm">
          <h4 className={`eyebrow mb-3 ${dark ? 'text-accent' : 'text-text'}`}>Contacto</h4>
          <ul className={`space-y-2 ${dark ? 'text-white/55' : 'text-muted'}`}>
            <li className="flex items-center gap-2">
              <MapPin size={14} className="text-accent" /> {l.address}
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle size={14} className="text-accent" /> {l.whatsapp}
            </li>
            <li className="flex items-center gap-2">
              <AtSign size={14} className="text-accent" /> {l.instagram}
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <h4 className={`eyebrow mb-3 ${dark ? 'text-accent' : 'text-text'}`}>Horario</h4>
          <p className={dark ? 'text-white/55' : 'text-muted'}>{l.footerHours}</p>
          <Link to="/login" className="mt-4 inline-flex items-center gap-1 font-semibold text-accent hover:underline">
            Acceso {academy.terminology.students.toLowerCase()} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
      <div className={`py-4 text-center caption ${dark ? 'border-t border-white/10 text-white/35' : 'border-t border-border text-muted'}`}>
        © 2026 {academy.name}. Todos los derechos reservados.
      </div>
    </footer>
  )
}

function EditorialHero() {
  const { academy } = useApp()
  const students = useDemo().e.alumnos.filter((a) => !a.baja)
  const l = academy.landing

  if (l.layout === 'immersive') {
    return (
      <section className="relative flex min-h-[86svh] items-end overflow-hidden bg-brand-800">
        {l.heroIsPoster ? (
          // un afiche lleva su propio texto: de fondo va desenfocado y entero a un lado
          <img src={l.heroImage} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-2xl" />
        ) : (
          <img
            src={l.heroImage}
            alt={`${academy.name}`}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: 'center 35%' }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/25" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 px-4 pt-10 pb-14 md:grid-cols-[1fr_auto] md:px-8 md:pt-24 md:pb-20">
          {l.heroIsPoster && (
            <img
              src={l.heroImage}
              alt={`Portada de ${academy.name}`}
              className="w-full max-w-md justify-self-center shadow-2xl md:order-2 md:w-[440px] lg:w-[500px]"
              style={{ borderRadius: 'var(--a-radius)' }}
            />
          )}
          <div className="md:order-1">
            <p className="eyebrow mb-4 inline-flex items-center gap-3 text-accent">
              <span className="h-[3px] w-10 bg-accent" aria-hidden />
              {l.tagline}
            </p>
            <h1 className="display-xl text-white">
              {l.heroTitle[0]}
              <br />
              <span className="text-primary">{l.heroTitle[1]}</span>
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/85">
              {l.heroText ?? `${academy.name} · ${academy.tagline}. MMA, Muay Thai, Boxeo y BJJ en un solo lugar.`}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#cta">
                <Button className="px-7 py-3.5">{l.ctaPrimary}</Button>
              </a>
              <a href="#horarios">
                <Button variant="outline" className="border-white/50 px-7 py-3.5 text-white hover:border-white">
                  {l.ctaSecondary}
                </Button>
              </a>
            </div>
            <p className="mt-6 text-sm font-semibold text-white/75">
              <span className="text-accent">{students.length}</span> {academy.terminology.students.toLowerCase()} entrenan aquí ·{' '}
              <Link to="/profesor" className="text-white underline underline-offset-4 hover:text-accent">
                con {profesorDe(academy.id).nombre} · {profesorDe(academy.id).roles[1]}
              </Link>
            </p>
          </div>
          {!l.heroIsPoster && academy.logoMarkOnDark && (
            <img src={academy.logoMarkOnDark} alt="" aria-hidden className="hidden w-52 drop-shadow-2xl md:block lg:w-64" />
          )}
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 pt-28 pb-14 md:grid-cols-2 md:items-center md:px-8 md:pt-36">
      <div>
        <p className="eyebrow mb-3 inline-block bg-primary px-3 py-1 text-onprimary" style={{ borderRadius: 999 }}>
          {l.tagline}
        </p>
        <h1 className="display-xl text-text">
          {l.heroTitle[0]}
          <br />
          <span className="text-primary">{l.heroTitle[1]}</span>
        </h1>
        <p className="body-lg mt-5 max-w-md text-ink-700">
          Clases de MMA, Muay Thai, Boxeo y BJJ para todos los niveles. Tu primera clase es gratis.
        </p>
        {l.founderNote && (
          <p className="mt-4 max-w-md border-l-2 border-primary pl-3 text-sm font-medium text-text">{l.founderNote}</p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#cta">
            <Button className="px-7 py-3.5">{l.ctaPrimary}</Button>
          </a>
          <a href="#horarios">
            <Button variant="outline" className="px-7 py-3.5">
              {l.ctaSecondary}
            </Button>
          </a>
        </div>
      </div>
      <div className="relative">
        <img
          src={l.heroImage}
          alt={academy.name}
          className="aspect-[4/5] w-full object-cover md:aspect-[5/6]"
          style={{ borderRadius: 'var(--a-radius)', objectPosition: 'center 20%' }}
        />
        <div className="absolute -bottom-5 -left-5 hidden bg-primary px-6 py-4 text-onprimary md:block" style={{ borderRadius: 'var(--a-radius)' }}>
          <div className="display-md">{students.length}</div>
          <div className="caption font-semibold tracking-wide uppercase">{academy.terminology.students} activos</div>
        </div>
      </div>
    </section>
  )
}

function EditorialDisciplines() {
  const { academy } = useApp()
  const dark = academy.landing.layout === 'immersive'
  return (
    <section id="disciplinas" className={`py-20 ${dark ? 'bg-bg' : 'bg-surface'}`}>
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="eyebrow mb-2 text-primary">{academy.name}</p>
        <h2 className="display-lg mb-10 text-text">{academy.landing.disciplinesTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {disciplines.map((d) => (
            <a key={d.id} href="#cta" className="group relative block aspect-[3/4] overflow-hidden" style={{ borderRadius: 'var(--a-radius)' }}>
              <img
                src={dark ? d.imgDark : d.imgLight}
                alt={d.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="display-md text-white">{d.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-white/70">{d.description}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold tracking-wide text-primary uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  Empieza hoy <ArrowRight size={13} />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function EditorialCoaches() {
  const { academy } = useApp()
  const equipo = equipoDe(academy.id)
  const p = profesorDe(academy.id)
  if (equipo.length === 0) return null
  const [jefe, ...resto] = equipo
  return (
    <section id="equipo" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="eyebrow mb-2 text-primary">Equipo</p>
        <h2 className="display-lg mb-10 text-text">{academy.terminology.coach === 'Coach' ? 'Coaches' : 'Entrenadores'}</h2>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Link
            to="/profesor"
            className="group grid overflow-hidden border border-border bg-surface sm:grid-cols-2"
            style={{ borderRadius: 'var(--a-radius)' }}
          >
            <img src={jefe.foto} alt={jefe.nombre} className="aspect-[4/5] h-full w-full object-cover sm:aspect-auto" style={{ objectPosition: p.fotoPos }} />
            <div className="flex flex-col justify-center p-6">
              <span className="eyebrow text-primary">Head coach</span>
              <div className="display-md mt-2 text-text">{jefe.nombre}</div>
              <ul className="mt-3 space-y-1 text-[15px] text-ink-700">
                {p.roles.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div className="mt-2 text-sm font-semibold text-muted">{jefe.clases}</div>
              <span className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-bold text-primary group-hover:underline">
                Conoce a {p.corto} <ArrowRight size={16} />
              </span>
            </div>
          </Link>
          <ul className="grid content-start gap-3">
            {resto.map((m) => (
              <li key={m.nombre} className="flex items-center gap-4 border border-border bg-surface p-4" style={{ borderRadius: 'var(--a-radius)' }}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-brand-800 font-display text-lg font-bold text-white" style={{ borderRadius: 999 }} aria-hidden>
                  {m.nombre.split(' ').slice(0, 2).map((x) => x[0]).join('')}
                </span>
                <div className="min-w-0">
                  <div className="display-sm text-text">{m.nombre}</div>
                  <div className="text-sm text-muted">{m.clases}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function EditorialSchedule() {
  const { academy } = useApp()
  return (
    <section id="horarios" className={`py-20 ${academy.landing.layout === 'immersive' ? 'bg-surface' : 'bg-surface2'}`}>
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <p className="eyebrow mb-2 text-primary">Semana completa</p>
        <h2 className="display-lg mb-10 text-text">Horarios</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {weekSchedule.map((d) => (
            <div key={d.day} className="border border-border bg-bg p-5" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="display-sm text-text">{d.day}</h3>
                <Clock size={15} className="text-muted" />
              </div>
              <ul className="space-y-2">
                {d.classes.map((c, i) => (
                  <li key={i} className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2 text-sm last:border-0">
                    <span className="font-mono text-xs font-semibold text-primary">{c.time}</span>
                    <span className="flex-1 font-medium text-text">{c.discipline}</span>
                    <span className="caption text-muted">{coachDe(academy.id, c.coach)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function EditorialBenefits() {
  const { academy } = useApp()
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <h2 className="display-lg mb-10 text-text">Por qué entrenar aquí</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {academy.landing.benefits.map((b, i) => (
            <div key={b.title} className="border border-border bg-surface p-6" style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="display-lg text-gold">{String(i + 1).padStart(2, '0')}</div>
              <h3 className="display-sm mt-3 text-text">{b.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  const { academy } = useApp()
  const sparta = academy.id === 'sparta'

  if (sparta) {
    return (
      <LandingThemeProvider>
        <SpartaSite />
      </LandingThemeProvider>
    )
  }

  return (
    <div className="bg-bg text-text">
      <EditorialHeader />
      <EditorialHero />
      <EditorialDisciplines />
      <EditorialCoaches />
      <EditorialSchedule />
      <EditorialBenefits />
      <Cta />
      <Footer dark={academy.landing.layout === 'immersive'} />
      <DemoSwitcher />
      <Toasts />
    </div>
  )
}
