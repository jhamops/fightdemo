import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Map, RotateCcw, Smartphone, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useDemo } from '../context/DemoStore'

const YAPES_DE_PRUEBA = [
  { de: 'Andrea Rui*', monto: 120, nota: 'una alumna a la que le vence mañana' },
  { de: 'Rosa Roj*', monto: 90, nota: 'la mamá de Thiago (Kids)' },
  { de: 'Luis Tor*', monto: 100, nota: 'un alumno vencido hace 6 días' },
  { de: 'Martha Góm*', monto: 50, nota: 'alguien que no es alumno' },
]

const PASOS = [
  { titulo: 'Abre el día', texto: 'Cuánto entró, quién vino y a quién toca escribirle hoy.', ir: '/panel' },
  { titulo: 'Llega un alumno vencido', texto: 'Busca a Luis en recepción: avisa que venció y lo cobras ahí mismo.', ir: '/panel/recepcion?buscar=Luis' },
  { titulo: 'Suena un Yape', texto: 'La caja lo dice en voz alta y propone de quién es. Un toque y queda renovado.', yape: 0 },
  { titulo: 'Un interesado escribió', texto: 'De la clase de prueba a la inscripción, sin que se pierda en el chat.', ir: '/panel/interesados' },
  { titulo: 'Lo que sale solo', texto: 'Recordatorios, bienvenida y «te extrañamos»: cuáles salen hoy y cuánto cuesta.', ir: '/panel/mensajes' },
  { titulo: 'Cierra la caja', texto: 'Cuenta lo que hay. Vacío no es cero.', ir: '/panel/caja' },
  { titulo: 'Los números del mes', texto: 'Lo que entra, lo que sale, lo que te queda y quién se va.', ir: '/panel/numeros' },
  { titulo: 'La app del alumno', texto: 'Su carnet con QR, sus días, reservar y pagar con Yape.', alumno: true },
] as const

/** Solo para la demo: cambiar de academia, simular un Yape, recorrido guiado y reiniciar. */
export default function DemoDock() {
  const { academyId, setAcademy, login, logout, notify } = useApp()
  const { e, llegaYape, setVozYape, reiniciar } = useDemo()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [recorrido, setRecorrido] = useState(false)

  const yape = (i: number) => {
    const y = YAPES_DE_PRUEBA[i]
    login('admin')
    navigate('/panel')
    // un instante: que el panel monte y escuche el Yape como nuevo
    setTimeout(() => llegaYape(y.de, y.monto), 350)
    setAbierto(false)
  }

  return (
    <>
      <div className="fixed right-3 bottom-[84px] z-[70] flex flex-col items-end gap-2 md:right-4 md:bottom-4">
        {abierto && (
          <div className="anim-pop w-[min(340px,calc(100vw-24px))] border border-border bg-surface p-4 shadow-2xl" style={{ borderRadius: 'var(--a-radius)' }}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold tracking-widest text-muted uppercase">Controles de la demo</span>
              <button onClick={() => setAbierto(false)} className="cursor-pointer p-1 text-muted hover:text-text" aria-label="Cerrar">
                <X size={16} />
              </button>
            </div>

            <div className="text-xs font-semibold text-muted uppercase">Academia (marca blanca)</div>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {(['sparta', 'bulls'] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => setAcademy(id)}
                  className={`min-h-10 cursor-pointer border text-sm font-bold ${academyId === id ? 'border-primary bg-primary text-onprimary' : 'border-border text-text'}`}
                  style={{ borderRadius: 'var(--a-radius)' }}
                >
                  {id === 'sparta' ? 'Sparta (Huancayo)' : 'Bulls (Huancayo)'}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                logout()
                setAcademy(null)
                setAbierto(false)
                navigate('/')
              }}
              className="mt-1.5 min-h-10 w-full cursor-pointer text-sm font-semibold text-muted underline hover:text-text"
            >
              Volver a la pantalla de elegir
            </button>

            <div className="mt-4 text-xs font-semibold text-muted uppercase">Simular un Yape que entra</div>
            <div className="mt-1.5 space-y-1.5">
              {YAPES_DE_PRUEBA.map((y, i) => (
                <button
                  key={y.de}
                  onClick={() => yape(i)}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-2 border border-border px-3 text-left text-sm hover:border-[#742284]"
                  style={{ borderRadius: 'var(--a-radius)' }}
                >
                  <Smartphone size={16} className="shrink-0 text-[#742284]" />
                  <span className="min-w-0 flex-1">
                    <strong className="text-text">S/ {y.monto}</strong> <span className="text-muted">de {y.de}</span>
                    <span className="block text-xs text-muted">{y.nota}</span>
                  </span>
                </button>
              ))}
            </div>
            <button onClick={() => setVozYape(!e.vozYape)} className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-semibold text-text">
              {e.vozYape ? <Volume2 size={16} /> : <VolumeX size={16} />} Voz del Yape: {e.vozYape ? 'prendida' : 'apagada'}
            </button>

            <div className="mt-3 grid grid-cols-2 gap-1.5 border-t border-border pt-3">
              <button
                onClick={() => {
                  setRecorrido(true)
                  setAbierto(false)
                }}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 bg-primary text-sm font-bold text-onprimary"
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                <Map size={15} /> Recorrido
              </button>
              <button
                onClick={() => {
                  reiniciar()
                  notify('Demo reiniciada: datos de hoy')
                }}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 border border-border text-sm font-semibold text-text"
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                <RotateCcw size={15} /> Reiniciar
              </button>
            </div>
          </div>
        )}
        <button
          onClick={() => setAbierto((v) => !v)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 border border-border bg-surface/95 px-4 text-xs font-black tracking-widest text-text uppercase shadow-xl backdrop-blur"
          style={{ borderRadius: 999 }}
        >
          <Sparkles size={15} className="text-primary" /> Demo
        </button>
      </div>

      {recorrido && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <div className="anim-fade-in absolute inset-0 bg-black/60" onClick={() => setRecorrido(false)} />
          <div className="anim-pop relative max-h-[90vh] w-full overflow-y-auto border border-border bg-surface p-5 sm:max-w-lg" style={{ borderRadius: 'var(--a-radius)' }}>
            <div className="mb-1 flex items-center justify-between">
              <h3 className="display-sm text-text">Recorrido de 5 minutos</h3>
              <button onClick={() => setRecorrido(false)} className="cursor-pointer p-1 text-muted hover:text-text" aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>
            <p className="mb-4 text-sm text-muted">Un día normal en la academia, en orden. Toca cada paso.</p>
            <ol className="space-y-2">
              {PASOS.map((p, i) => (
                <li key={p.titulo}>
                  <button
                    onClick={() => {
                      setRecorrido(false)
                      if ('yape' in p) yape(p.yape)
                      else if ('alumno' in p) {
                        login('student')
                        navigate('/mi')
                      } else {
                        login('admin')
                        navigate(p.ir)
                      }
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 border border-border p-3 text-left hover:border-primary"
                    style={{ borderRadius: 'var(--a-radius)' }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-primary font-display font-bold text-onprimary" style={{ borderRadius: 999 }}>
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-text">{p.titulo}</span>
                      <span className="block text-sm text-muted">{p.texto}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-muted" />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  )
}
