import { PanelLeft, PanelRight, RotateCcw, Square, SquareRoundCorner, StretchHorizontal } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { CardStyle, NavigationKind } from '../../config/types'
import { Button, Card, Field, SectionTitle, inputCls } from '../../components/ui'

const navOptions: { value: NavigationKind; label: string; icon: typeof PanelLeft }[] = [
  { value: 'left', label: 'Sidebar izquierda', icon: PanelLeft },
  { value: 'right', label: 'Sidebar derecha', icon: PanelRight },
  { value: 'top', label: 'Topbar', icon: StretchHorizontal },
]

const styleOptions: { value: CardStyle; label: string; hint: string; icon: typeof Square }[] = [
  { value: 'sharp', label: 'Definido', hint: 'Esquinas rectas, aspecto serio', icon: Square },
  { value: 'rounded', label: 'Suave', hint: 'Esquinas redondeadas, aspecto amigable', icon: SquareRoundCorner },
]

const swatches = ['#e5323a', '#d3171f', '#f97316', '#eab308', '#10b981', '#0ea5e9', '#8b5cf6', '#ec4899', '#f4f4f2', '#17150f']

export default function Branding() {
  const { academy, overrides, setOverrides, resetOverrides, notify } = useApp()

  return (
    <div className="anim-fade-up">
      <SectionTitle
        title="Identidad de la academia"
        subtitle="Personaliza la plataforma: los cambios se aplican al instante en toda la interfaz"
        action={
          <Button variant="outline" onClick={() => { resetOverrides(); notify('Identidad restablecida', 'info') }}>
            <RotateCcw size={15} /> Restablecer
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Logo */}
        <Card className="p-6">
          <h3 className="mb-1 font-display text-lg font-bold text-text uppercase">Logo</h3>
          <p className="mb-5 text-sm text-muted">
            {academy.logoMark ? 'Marca gráfica de la academia.' : 'Versión simulada con las iniciales de la academia.'}
          </p>
          <div className="flex items-center gap-5">
            {academy.logoMark ? (
              <img src={academy.logoMark} alt={academy.name} className="h-16 w-16 object-contain" />
            ) : (
              <div
                className="flex h-16 w-16 items-center justify-center bg-primary font-display text-xl font-extrabold text-onprimary"
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                {overrides.logoInitials}
              </div>
            )}
            <Field label="Iniciales">
              <input
                className={`${inputCls} w-28 text-center font-bold uppercase`}
                style={{ borderRadius: 'var(--a-radius)' }}
                maxLength={2}
                value={overrides.logoInitials}
                onChange={(e) => setOverrides({ logoInitials: e.target.value.toUpperCase() })}
                disabled={!!academy.logoMark}
              />
            </Field>
          </div>
        </Card>

        {/* Colores */}
        <Card className="p-6">
          <h3 className="mb-1 font-display text-lg font-bold text-text uppercase">Colores</h3>
          <p className="mb-5 text-sm text-muted">Color principal y color de acento de la marca.</p>
          <div className="space-y-4">
            {([
              { key: 'primary' as const, label: 'Color principal' },
              { key: 'accent' as const, label: 'Color secundario' },
            ]).map(({ key, label }) => (
              <div key={key}>
                <div className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">{label}</div>
                <div className="flex flex-wrap items-center gap-2">
                  {swatches.map((c) => (
                    <button
                      key={c}
                      onClick={() => setOverrides({ [key]: c })}
                      className={`h-8 w-8 cursor-pointer border-2 transition-transform hover:scale-110 ${
                        overrides[key] === c ? 'border-text' : 'border-transparent'
                      }`}
                      style={{ background: c, borderRadius: 'var(--a-radius)' }}
                      aria-label={`${label} ${c}`}
                    />
                  ))}
                  <input
                    type="color"
                    value={overrides[key]}
                    onChange={(e) => setOverrides({ [key]: e.target.value })}
                    className="h-8 w-10 cursor-pointer border border-border bg-transparent"
                    title="Color personalizado"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Estilo */}
        <Card className="p-6">
          <h3 className="mb-1 font-display text-lg font-bold text-text uppercase">Estilo</h3>
          <p className="mb-5 text-sm text-muted">La personalidad visual de tarjetas y botones.</p>
          <div className="grid grid-cols-2 gap-3">
            {styleOptions.map(({ value, label, hint, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setOverrides({ cardStyle: value })}
                className={`cursor-pointer border p-4 text-left transition-colors ${
                  overrides.cardStyle === value ? 'border-primary bg-primary/8' : 'border-border hover:border-muted'
                }`}
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                <Icon size={20} className={overrides.cardStyle === value ? 'text-primary' : 'text-muted'} />
                <div className="mt-2 text-sm font-bold text-text">{label}</div>
                <div className="text-xs text-muted">{hint}</div>
              </button>
            ))}
          </div>
        </Card>

        {/* Navegación */}
        <Card className="p-6">
          <h3 className="mb-1 font-display text-lg font-bold text-text uppercase">Navegación</h3>
          <p className="mb-5 text-sm text-muted">Cómo se desplaza tu equipo por el panel.</p>
          <div className="grid grid-cols-3 gap-3">
            {navOptions.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setOverrides({ navigation: value })}
                className={`cursor-pointer border p-4 text-center transition-colors ${
                  overrides.navigation === value ? 'border-primary bg-primary/8' : 'border-border hover:border-muted'
                }`}
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                <Icon size={22} className={`mx-auto ${overrides.navigation === value ? 'text-primary' : 'text-muted'}`} />
                <div className="mt-2 text-xs font-bold text-text">{label}</div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-4 border-primary/40 bg-primary/5 p-5">
        <p className="text-sm text-text">
          <strong>Así funciona el white-label:</strong> {academy.name} y cualquier otra academia usan la misma plataforma,
          pero cada una define su logo, colores, estilo y navegación. Prueba cambiar de academia con el selector
          flotante <strong>“Demo”</strong> de la esquina inferior derecha.
        </p>
      </Card>
    </div>
  )
}
