import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Bot, CalendarCheck, Check, Hand, Send, UserRound } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { duenoDe, LO_QUE_SABE, LO_QUE_TE_PASA, pintar, proximoDiaCon, respuestasRapidas } from '../../data/asistente'
import { diaLocal, diasHasta, fechaCorta, hora, sumarDias, type Chat, type Origen } from '../../data/domain'
import { ding } from '../../lib/voz'
import { Card, Chips, inputCls, NotaDemo, PageTitle } from '../../components/ui'

interface Escena {
  etiqueta: string
  nombre: string
  celular: string
  origen: Origen
  textos: (ahora: Date) => string[]
}

/** Lo que más le escriben a una academia (y lo que la IA no debe contestar). */
const ESCENAS: Escena[] = [
  { etiqueta: '«¿Cuánto cuesta el box?» y agenda', nombre: 'Kiara Mendoza Ríos', celular: '956 314 208', origen: 'TikTok', textos: (a) => ['Hola! cuánto cuesta el box? 🥊', `y ${proximoDiaCon('Boxeo', a, '18:00')} en la noche puedo ir?`] },
  { etiqueta: 'Mamá pregunta por su hijo', nombre: 'Carmen Rojas Huamán', celular: '973 552 106', origen: 'Facebook', textos: (a) => ['Hola, mi hijo tiene 8 años, tienen clases para niños?', `${proximoDiaCon('Kids', a)} puede ir?`] },
  { etiqueta: 'Pide descuento (va al dueño)', nombre: 'Luis Ángel Paucar', celular: '948 207 631', origen: 'Instagram', textos: () => ['Buenas, hacen descuento si vamos 2 amigos a muay thai?'] },
  { etiqueta: 'Pregunta algo que no está en tus datos', nombre: 'Diego Salas Vera', celular: '961 830 447', origen: 'Recomendado', textos: () => ['Dónde quedan? tienen estacionamiento?'] },
]

const ESTADO: Record<Chat['estado'], { texto: string; clase: string }> = {
  ia: { texto: 'La IA lo lleva', clase: 'bg-[#742284]/12 text-[#742284]' },
  te_espera: { texto: 'Te espera a ti', clase: 'bg-red-500/12 text-red-600' },
  atendido: { texto: 'Lo atiendes tú', clase: 'bg-emerald-600/12 text-emerald-700' },
}

export default function WhatsApp() {
  const { academy } = useApp()
  const { e, ahora, chatEntrante, chatCliente, chatResponderIA, setIaContesta } = useDemo()
  const [sel, setSel] = useState<string | null>(null)
  const [escribiendo, setEscribiendo] = useState<string | null>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => clearTimeout(t)), [])
  const luego = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const ultimo = (c: Chat) => c.mensajes.at(-1)?.fecha ?? ''
  const chats = [...e.chats].sort((a, b) => (a.estado === 'te_espera' ? 0 : 1) - (b.estado === 'te_espera' ? 0 : 1) || ultimo(b).localeCompare(ultimo(a)))
  const actual = e.chats.find((c) => c.id === sel) ?? chats[0]

  /** La IA contesta, y si el cliente tiene algo más que decir, lo dice después (como en la vida real). */
  const conversar = (id: string, siguientes: string[]) => {
    if (!e.iaContesta) return
    setEscribiendo(id)
    luego(() => {
      chatResponderIA(id)
      setEscribiendo(null)
      const [otro, ...resto] = siguientes
      if (otro) {
        luego(() => {
          chatCliente(id, otro)
          ding()
          conversar(id, resto)
        }, 2600)
      }
    }, 1700)
  }

  const simular = (esc: Escena) => {
    const [primero, ...resto] = esc.textos(new Date())
    const id = chatEntrante({ nombre: esc.nombre, celular: esc.celular, origen: esc.origen }, primero)
    ding()
    setSel(id)
    conversar(id, resto)
  }

  // números de las últimas 24 h
  const desde = new Date(ahora.getTime() - 24 * 3600_000).toISOString()
  const recientes = e.chats.filter((c) => c.mensajes[0]?.fecha >= desde)
  const contestados = recientes.filter((c) => c.mensajes.some((m) => m.de === 'ia'))
  const deNoche = contestados.filter((c) => {
    const h = new Date(c.mensajes[0].fecha).getHours()
    return h >= 21 || h < 7
  })
  const pruebas = recientes.filter((c) => c.prueba)
  const esperan = e.chats.filter((c) => c.estado === 'te_espera')

  return (
    <div className="anim-fade-up space-y-6">
      <PageTitle
        title="WhatsApp"
        subtitle="La IA contesta al toque, de día y de noche, solo con tus datos. Lo que no sabe, te lo pasa."
        porque="el que contesta primero se lleva al alumno, y a las 11 pm nadie contesta. La IA atiende el «¿cuánto cuesta?» y agenda la prueba; a ti te deja solo lo que necesita de ti."
        action={
          <button
            onClick={() => setIaContesta(!e.iaContesta)}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 border-2 px-4 text-[15px] font-bold ${e.iaContesta ? 'border-[#742284] bg-[#742284] text-white' : 'border-border text-text'}`}
            style={{ borderRadius: 'var(--a-radius)' }}
            aria-pressed={e.iaContesta}
          >
            <Bot size={18} /> La IA contesta: {e.iaContesta ? 'prendida' : 'apagada'}
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Dato n={contestados.length} t="contestó en 24 h, en segundos" />
        <Dato n={deNoche.length} t="de noche, mientras dormías" />
        <Dato n={pruebas.length} t="pruebas agendadas solas" verde />
        <Dato n={esperan.length} t="te esperan a ti" rojo={esperan.length > 0} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className={`min-w-0 space-y-4 ${sel ? 'hidden lg:block' : ''}`}>
          <Card className="p-4">
            <h2 className="text-[15px] font-bold text-text">Simular que alguien escribe</h2>
            <div className="mt-2 grid gap-2">
              {ESCENAS.map((esc) => (
                <button
                  key={esc.etiqueta}
                  onClick={() => simular(esc)}
                  className="min-h-11 cursor-pointer border border-border px-3 py-2 text-left text-[14.5px] font-semibold text-text hover:border-[#25d366]"
                  style={{ borderRadius: 'var(--a-radius)' }}
                >
                  {esc.etiqueta}
                </button>
              ))}
            </div>
            {!e.iaContesta && <p className="mt-2 text-sm text-red-600">Con la IA apagada, los mensajes esperan a que alguien los conteste.</p>}
          </Card>

          <Card className="divide-y divide-border overflow-hidden">
            {chats.map((c) => (
              <button
                key={c.id}
                onClick={() => setSel(c.id)}
                className={`flex w-full cursor-pointer items-start gap-3 p-3 text-left hover:bg-surface2 ${actual?.id === c.id ? 'lg:bg-surface2' : ''}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#25d366]/15 text-sm font-bold text-[#128c4b]" style={{ borderRadius: 99 }}>
                  {c.nombre
                    .split(' ')
                    .slice(0, 2)
                    .map((x) => x[0])
                    .join('')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-semibold text-text">{c.nombre}</span>
                    <span className="shrink-0 text-xs text-muted">{cuando(ultimo(c), ahora)}</span>
                  </span>
                  <span className="block truncate text-sm text-muted">{pintar(c.mensajes.at(-1)?.texto ?? '', academy).replace(/\n+/g, ' ')}</span>
                  <span className="mt-1 flex flex-wrap gap-1.5">
                    <span className={`px-2 py-0.5 text-xs font-bold ${ESTADO[c.estado].clase}`} style={{ borderRadius: 99 }}>
                      {ESTADO[c.estado].texto}
                    </span>
                    {c.prueba && (
                      <span className="bg-emerald-600/12 px-2 py-0.5 text-xs font-bold text-emerald-700" style={{ borderRadius: 99 }}>
                        Prueba agendada
                      </span>
                    )}
                  </span>
                </span>
              </button>
            ))}
          </Card>
        </div>

        {actual && (
          <div className={`min-w-0 ${sel ? '' : 'hidden lg:block'}`}>
            <Conversacion chat={actual} escribiendo={escribiendo === actual.id} onVolver={() => setSel(null)} onCliente={(t) => (chatCliente(actual.id, t), actual.estado !== 'atendido' && conversar(actual.id, []))} />
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="display-sm text-text">Lo que la IA sabe</h2>
          <p className="mt-1 text-sm text-muted">Sale de tus datos: si cambias un precio u horario, la IA ya lo dice distinto.</p>
          <ul className="mt-3 space-y-2 text-[15px] text-text">
            {LO_QUE_SABE.map((x) => (
              <li key={x} className="flex gap-2">
                <Check size={18} className="mt-0.5 shrink-0 text-emerald-600" /> {x}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="display-sm text-text">Lo que te pasa a ti</h2>
          <p className="mt-1 text-sm text-muted">Le avisa al cliente que le escribes hoy y te lo deja marcado.</p>
          <ul className="mt-3 space-y-2 text-[15px] text-text">
            {LO_QUE_TE_PASA.map((x) => (
              <li key={x} className="flex gap-2">
                <Hand size={18} className="mt-0.5 shrink-0 text-red-600" /> {x}
              </li>
            ))}
          </ul>
          <NotaDemo>
            Contestar a quien te escribió (dentro de 24 h) por la API de WhatsApp: los primeros 1 000 al mes son gratis (Meta, desde octubre de 2026). En la demo la IA es simulada con reglas; en
            el sistema real una IA redacta, pero precios, horarios y cupos salen del sistema: si no está en tus datos, no lo dice.
          </NotaDemo>
        </Card>
      </div>
    </div>
  )
}

function cuando(iso: string, ahora: Date) {
  if (!iso) return ''
  const d = diasHasta(iso, ahora)
  return d === 0 ? hora(iso) : d === -1 ? 'ayer' : fechaCorta(iso)
}

function Dato({ n, t, verde, rojo }: { n: number; t: string; verde?: boolean; rojo?: boolean }) {
  return (
    <Card className="p-4">
      <div className={`font-display text-4xl font-bold ${rojo ? 'text-red-600' : verde ? 'text-emerald-700' : 'text-text'}`}>{n}</div>
      <div className="text-sm text-muted">{t}</div>
    </Card>
  )
}

function Conversacion({ chat, escribiendo, onVolver, onCliente }: { chat: Chat; escribiendo: boolean; onVolver: () => void; onCliente: (t: string) => void }) {
  const { academy } = useApp()
  const { ahora, chatEquipo, chatDevolverIA } = useDemo()
  const [como, setComo] = useState<'cliente' | 'academia'>(chat.estado === 'ia' ? 'cliente' : 'academia')
  const [texto, setTexto] = useState('')
  const fondo = useRef<HTMLDivElement>(null)
  useEffect(() => {
    fondo.current?.scrollTo({ top: fondo.current.scrollHeight, behavior: 'smooth' })
  }, [chat.mensajes.length, escribiendo])
  // al cambiar de chat, el modo vuelve al que corresponde (se ajusta durante el render, sin efecto)
  const [chatVisto, setChatVisto] = useState(chat.id)
  if (chatVisto !== chat.id) {
    setChatVisto(chat.id)
    setComo(chat.estado === 'ia' ? 'cliente' : 'academia')
    setTexto('')
  }

  const enviar = () => {
    const t = texto.trim()
    if (!t) return
    if (como === 'cliente') onCliente(t)
    else chatEquipo(chat.id, t)
    setTexto('')
  }
  const dueno = duenoDe(academy)
  const pruebaCuando = chat.prueba ? (() => {
    const d = diasHasta(chat.prueba.fecha, ahora)
    return d === 0 ? 'hoy' : d === 1 ? 'mañana' : fechaCorta(chat.prueba.fecha)
  })() : ''

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
        <button onClick={onVolver} className="cursor-pointer p-1 lg:hidden" aria-label="Volver a la lista">
          <ArrowLeft size={20} />
        </button>
        <UserRound size={22} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{chat.nombre}</div>
          <div className="text-xs opacity-85">
            {chat.celular} · llegó por {chat.origen}
          </div>
        </div>
        <Link to="/panel/interesados" className="shrink-0 text-sm font-semibold underline-offset-2 hover:underline">
          Interesados →
        </Link>
      </div>

      {chat.estado === 'te_espera' && (
        <div className="flex gap-2 bg-red-500/10 px-4 py-2.5 text-[15px] text-text">
          <Hand size={18} className="mt-0.5 shrink-0 text-red-600" />
          <span>
            <strong>Te espera a ti:</strong> {chat.motivo}. La IA ya le dijo que le escribes hoy.
          </span>
        </div>
      )}
      {chat.prueba && (
        <div className="flex gap-2 bg-emerald-600/10 px-4 py-2.5 text-[15px] text-text">
          <CalendarCheck size={18} className="mt-0.5 shrink-0 text-emerald-700" />
          <span>
            <strong>Prueba agendada:</strong> {pruebaCuando} {chat.prueba.clase}. Ya está en Interesados y en las reservas.
          </span>
        </div>
      )}

      <div ref={fondo} className="max-h-[58vh] min-h-[320px] space-y-2 overflow-y-auto bg-[#ece5dd] p-3 sm:p-4">
        {chat.mensajes.map((m, i) => {
          const nuevoDia = i === 0 || diaLocal(m.fecha) !== diaLocal(chat.mensajes[i - 1].fecha)
          const nuestro = m.de !== 'cliente'
          return (
            <div key={m.id}>
              {nuevoDia && (
                <div className="my-2 text-center">
                  <span className="bg-white/80 px-2.5 py-1 text-xs font-semibold text-[#54656f]" style={{ borderRadius: 6 }}>
                    {diaLocal(m.fecha) === diaLocal(ahora) ? 'Hoy' : diaLocal(m.fecha) === diaLocal(sumarDias(ahora, -1)) ? 'Ayer' : fechaCorta(m.fecha)}
                  </span>
                </div>
              )}
              <div className={`flex ${nuestro ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-3 py-2 text-[14.5px] leading-relaxed text-[#111] shadow-sm ${nuestro ? 'bg-[#d9fdd3]' : 'bg-white'}`} style={{ borderRadius: 10 }}>
                  {m.de === 'ia' && (
                    <div className="mb-0.5 flex items-center gap-1 text-xs font-bold text-[#742284]">
                      <Bot size={13} /> IA de {academy.shortName}
                    </div>
                  )}
                  {m.de === 'equipo' && <div className="mb-0.5 text-xs font-bold text-[#075e54]">{dueno[0].toUpperCase() + dueno.slice(1)} (tú)</div>}
                  <div className="whitespace-pre-line">{pintar(m.texto, academy)}</div>
                  <div className="mt-1 flex items-center justify-end gap-2 text-[11px] text-[#54656f]">
                    {m.fuentes && m.fuentes.length > 0 && <span>Sacado de: {m.fuentes.join(' · ')}</span>}
                    <span>{hora(m.fecha)}</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
        {escribiendo && (
          <div className="flex justify-end">
            <div className="bg-[#d9fdd3] px-3 py-2 text-[14px] text-[#54656f] italic" style={{ borderRadius: 10 }}>
              La IA está escribiendo…
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-border p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Chips
            value={como}
            onChange={setComo}
            options={[
              { id: 'cliente', label: 'Soy el cliente (demo)' },
              { id: 'academia', label: 'Contesto yo' },
            ]}
          />
          {chat.estado === 'atendido' && (
            <button onClick={() => chatDevolverIA(chat.id)} className="min-h-10 cursor-pointer text-sm font-semibold text-[#742284]">
              Devolverle el chat a la IA
            </button>
          )}
        </div>
        {como === 'academia' && (
          <div className="flex flex-wrap gap-2">
            {respuestasRapidas(chat).map((r) => (
              <button key={r} onClick={() => setTexto(pintar(r, academy))} className="min-h-10 cursor-pointer border border-border px-3 py-1.5 text-left text-sm text-text hover:border-muted" style={{ borderRadius: 'var(--a-radius)' }}>
                {pintar(r, academy).length > 70 ? `${pintar(r, academy).slice(0, 70)}…` : pintar(r, academy)}
              </button>
            ))}
          </div>
        )}
        <form
          className="flex gap-2"
          onSubmit={(ev) => {
            ev.preventDefault()
            enviar()
          }}
        >
          <input
            className={inputCls}
            style={{ borderRadius: 'var(--a-radius)' }}
            value={texto}
            onChange={(ev) => setTexto(ev.target.value)}
            placeholder={como === 'cliente' ? 'Ej.: ¿tienen clases el sábado?' : 'Tu respuesta: la IA deja de contestar este chat'}
            aria-label={como === 'cliente' ? 'Mensaje del cliente' : 'Tu respuesta'}
          />
          <button type="submit" className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 bg-[#128c4b] px-4 font-bold text-white hover:bg-[#0f7a41]" style={{ borderRadius: 'var(--a-radius)' }} aria-label="Enviar">
            <Send size={17} />
            <span className="hidden sm:inline">Enviar</span>
          </button>
        </form>
        {como === 'academia' && chat.estado !== 'atendido' && <p className="text-sm text-muted">Cuando contestas tú, la IA se calla en este chat (para no hablar los dos a la vez).</p>}
      </div>
    </Card>
  )
}
