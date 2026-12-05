import { useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, ShieldCheck } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { academies } from '../config/academies'
import type { AcademyConfig } from '../config/types'

/**
 * La demo no abre con ninguna academia puesta: primero se elige.
 * Esta pantalla no usa los colores de ninguna (las variables todavía no son de nadie):
 * cada tarjeta se pinta con los suyos, para que se vea que es la misma app con dos marcas.
 */
export default function ElegirAcademia() {
  const lista = Object.values(academies)
  return (
    <div className="min-h-screen px-4 py-10 sm:py-16" style={{ background: '#111214', color: '#F4F4F5', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-bold tracking-widest uppercase" style={{ color: '#A1A1AA' }}>
          Demo · datos de ejemplo
        </p>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold sm:text-4xl">Elige una academia</h1>
        <p className="mt-3 max-w-2xl text-[17px] leading-relaxed" style={{ color: '#D4D4D8' }}>
          Es el mismo sistema con la marca de cada una: su logo, sus colores, sus nombres. Las dos son de Huancayo.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {lista.map((a) => (
            <Tarjeta key={a.id} a={a} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Tarjeta({ a }: { a: AcademyConfig }) {
  const { setAcademy, login } = useApp()
  const navigate = useNavigate()
  const c = a.colors
  const marca = a.logoMarkOnDark
  const ir = (adonde: 'web' | 'panel') => {
    setAcademy(a.id)
    if (adonde === 'panel') {
      login('admin')
      navigate('/panel')
    } else {
      window.scrollTo(0, 0)
      navigate('/')
    }
  }
  return (
    <article className="overflow-hidden" style={{ background: c.brand800, borderRadius: 16, border: `1px solid rgba(255,255,255,0.12)` }}>
      <div className="relative h-44 sm:h-52">
        <img src={a.landing.heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: a.landing.heroIsPoster ? 'center 18%' : 'center 30%' }} />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${c.brand800} 5%, rgba(0,0,0,0.35))` }} />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4">
          {marca ? (
            <img src={marca} alt="" className="h-16 w-16 shrink-0 object-contain" />
          ) : (
            <span className="h-12 w-12 shrink-0" style={{ background: c.accent, borderRadius: 4 }} aria-hidden />
          )}
          <div>
            <h2 className="text-3xl leading-none font-bold text-white uppercase" style={{ fontFamily: a.typography.display }}>
              {a.name}
            </h2>
            <p className="mt-1 flex items-center gap-1 text-sm font-semibold" style={{ color: '#E4E4E7' }}>
              <MapPin size={14} /> Huancayo
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 pt-3">
        <div className="flex gap-1.5" aria-label="Sus colores">
          {[c.primary, c.accent, c.gold, c.bg].map((color) => (
            <span key={color} className="h-3 flex-1" style={{ background: color, borderRadius: 99 }} />
          ))}
        </div>
        <p className="mt-3 text-[15px] leading-relaxed" style={{ color: '#D4D4D8' }}>
          {(a.landing.heroText ?? a.landing.tagline).replace(/\.$/, '')}. Menú {a.navigation === 'top' ? 'arriba' : 'al costado'}; a sus alumnos les dice «{a.terminology.students.toLowerCase()}».
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button
            onClick={() => ir('web')}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 px-4 text-[15px] font-bold"
            style={{ background: c.primary, color: c.onPrimary, borderRadius: 10 }}
          >
            Ver su página web <ArrowRight size={16} />
          </button>
          <button
            onClick={() => ir('panel')}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 px-4 text-[15px] font-bold text-white"
            style={{ border: '1.5px solid rgba(255,255,255,0.45)', borderRadius: 10 }}
          >
            <ShieldCheck size={16} /> Entrar al panel
          </button>
        </div>
      </div>
    </article>
  )
}
