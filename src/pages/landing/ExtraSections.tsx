import { useState } from 'react'
import { ChevronDown, MapPin, MessageCircle, AtSign } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { money, plans } from '../../data/mock'
import { Button } from '../../components/ui'
import { faqs, gallery, pathSteps, planPerks, reviews, stats } from './content'
import { useTone } from './theme'

const shell = 'mx-auto w-full max-w-[1152px] px-6 md:px-8'
const sectionY = 'scroll-mt-24 py-16 md:py-24'

function Head({ title }: { title: string }) {
  const t = useTone()
  return (
    <>
      <span className="gold-rule mb-5" />
      <h2 className={`display-lg mb-12 ${t.ink}`}>{title}</h2>
    </>
  )
}

export function SpartaStats() {
  const t = useTone()
  return (
    <section className={t.section}>
      <div className={`${shell} grid grid-cols-2 gap-px overflow-hidden md:grid-cols-4`} style={{ borderRadius: 'var(--a-radius)' }}>
        {stats.map((s) => (
          <div key={s.label} className={`${t.cardDeep} px-6 py-8`}>
            <div className="display-stat text-gold">{s.value}</div>
            <div className={`caption mt-3 font-semibold tracking-wide uppercase ${t.muted}`}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function SpartaPath() {
  const t = useTone()
  return (
    <section className={`${t.sectionAlt} ${sectionY}`}>
      <div className={shell}>
        <Head title="Tu primera semana" />
        <div className="grid gap-6 md:grid-cols-3">
          {pathSteps.map((s) => (
            <div key={s.n} className={`${t.card} p-6`} style={{ borderRadius: 'var(--a-radius)' }}>
              <div className="display-lg text-gold">{s.n}</div>
              <h3 className={`display-sm mt-4 ${t.ink}`}>{s.title}</h3>
              <p className={`body-sm mt-3 ${t.muted}`}>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function SpartaPlans() {
  const t = useTone()
  return (
    <section id="planes" className={`${t.section} ${sectionY}`}>
      <div className={shell}>
        <Head title="Planes" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`${p.featured ? 'bg-[#123863] text-white ring-1 ring-gold' : t.card} flex flex-col p-6`}
              style={{ borderRadius: 'var(--a-radius)' }}
            >
              {p.featured && <span className="eyebrow mb-3 text-gold">El que más usan</span>}
              <h3 className={`display-sm ${p.featured ? 'text-white' : t.ink}`}>{p.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className={`display-lg ${p.featured ? 'text-white' : t.ink}`}>{money(p.price)}</span>
                <span className={`caption ${p.featured ? 'text-white/50' : t.faint}`}>/ mes</span>
              </div>
              <p className={`caption mt-2 ${p.featured ? 'text-white/50' : t.muted}`}>{p.validity} · {p.classes}</p>
              <ul className={`mt-5 flex-1 space-y-2 body-sm ${p.featured ? 'text-white/70' : t.muted}`}>
                {(planPerks[p.id] ?? []).map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              <a href="#cta" className="mt-6">
                <Button className={`w-full ${p.featured ? 'bg-gold text-[#081B30] hover:bg-[#D9B06A]' : 'bg-[#1C4D85] hover:bg-[#2C65A8]'}`}>
                  QUIERO ESTE
                </Button>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function SpartaReviews() {
  const t = useTone()
  return (
    <section className={`${t.sectionAlt} ${sectionY}`}>
      <div className={shell}>
        <Head title="En sus palabras" />
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <blockquote key={r.name} className={`${t.card} p-6`} style={{ borderRadius: 'var(--a-radius)' }}>
              <p className={`text-sm leading-relaxed ${t.ink}`}>“{r.text}”</p>
              <footer className="mt-5">
                <div className={`display-sm ${t.ink}`}>{r.name}</div>
                <div className={`caption mt-1 ${t.muted}`}>{r.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}

export function SpartaGallery() {
  const t = useTone()
  return (
    <section className={`${t.section} ${sectionY}`}>
      <div className={shell}>
        <Head title="El laboratorio" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {gallery.map((g, i) => (
            <figure
              key={g.src}
              className={`relative overflow-hidden ${i === 0 ? 'col-span-2 aspect-[2/1] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[420px]' : 'aspect-square'}`}
              style={{ borderRadius: 'var(--a-radius)' }}
            >
              <img src={g.src} alt={g.alt} className="photo-navy h-full w-full object-cover" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function SpartaFaq() {
  const t = useTone()
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className={`${t.sectionAlt} ${sectionY}`}>
      <div className={shell}>
        <Head title="Antes de entrar" />
        <ul className="mx-auto max-w-3xl divide-y" style={{ borderColor: t.dark ? 'rgba(255,255,255,0.08)' : '#E1E7EE' }}>
          {faqs.map((item, i) => {
            const on = open === i
            return (
              <li key={item.q}>
                <button
                  type="button"
                  className={`flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left ${t.ink}`}
                  onClick={() => setOpen(on ? -1 : i)}
                  aria-expanded={on}
                >
                  <span className="display-sm normal-case tracking-normal">{item.q}</span>
                  <ChevronDown size={18} className={`shrink-0 text-gold transition-transform ${on ? 'rotate-180' : ''}`} />
                </button>
                {on && <p className={`pb-5 body-sm ${t.muted}`}>{item.a}</p>}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function SpartaLocation() {
  const t = useTone()
  const { academy } = useApp()
  const l = academy.landing
  return (
    <section id="ubicacion" className={`${t.section} ${sectionY}`}>
      <div className={`${shell} grid gap-10 md:grid-cols-2 md:items-center`}>
        <div>
          <Head title="Huancayo" />
          <ul className={`space-y-3 text-sm ${t.muted}`}>
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 text-accent" /> {l.address}
            </li>
            <li className="flex items-start gap-2">
              <MessageCircle size={16} className="mt-0.5 text-accent" /> {l.whatsapp}
            </li>
            <li className="flex items-start gap-2">
              <AtSign size={16} className="mt-0.5 text-accent" /> {l.instagram}
            </li>
          </ul>
          <p className={`mt-6 text-sm ${t.ink}`}>{l.footerHours}</p>
          <a href="#cta" className="mt-8 inline-block">
            <Button className="bg-[#1C4D85] px-7 py-3.5 hover:bg-[#2C65A8]">QUIERO ENTRENAR</Button>
          </a>
        </div>
        <div className={`${t.cardDeep} relative min-h-[280px] overflow-hidden p-8`} style={{ borderRadius: 'var(--a-radius)' }}>
          <p className="hero-watermark absolute -left-4 bottom-0 opacity-[0.07]">HYO</p>
          <p className={`relative display-md ${t.ink}`}>Av. Ferrocarril 742</p>
          <p className={`relative mt-2 ${t.muted}`}>A dos cuadras del óvalo. Entrada por el portón azul. No hay recepción con café: hay un ring.</p>
        </div>
      </div>
    </section>
  )
}
