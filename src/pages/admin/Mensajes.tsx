import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bot, MessageCircle, Send, Zap } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo, esperadoEnCaja } from '../../context/DemoStore'
import type { EstadoDemo } from '../../data/seed'
import type { AcademyConfig } from '../../config/types'
import { pendientesDeHoy, TIPOS } from '../../data/mensajes'
import { ding } from '../../lib/voz'
import {
  COSTO_MENSAJE_USD,
  diasHasta,
  DIAS_SIN_VENIR,
  diasSinVenir,
  DOLAR,
  esHoy,
  estadoDe,
  MEDIOS,
  planDe,
  primerNombre,
  soles,
  soles2,
  type TipoMensaje,
} from '../../data/domain'
import { Card, Chips, NotaDemo, PageTitle } from '../../components/ui'
import { FilaPendiente, useEnviarPendiente } from './Dashboard'

export default function Mensajes() {
  const { academy, notify } = useApp()
  const { e, ahora, setAutomatico } = useDemo()
  const enviar = useEnviarPendiente()
  const loc = useLocation()
  const pendientes = pendientesDeHoy(e.alumnos, e.asistencias, e.interesados, e.mensajes, { academia: academy, ahora })
  const automaticos = pendientes.filter((p) => e.automaticos[p.tipo])
  const aMano = pendientes.filter((p) => !e.automaticos[p.tipo])
  const enviadosHoy = e.mensajes.filter((m) => esHoy(m.fecha, ahora))

  useEffect(() => {
    if (loc.hash === '#resumen') document.getElementById('resumen')?.scrollIntoView({ behavior: 'smooth' })
  }, [loc.hash])

  // Estimado del mes por tipo (con los datos de esta academia)
  const activos = e.alumnos.filter((a) => !a.baja).length
  const nuevosMes = e.alumnos.filter((a) => -diasHasta(a.inicio, ahora) <= 30).length
  const pruebasMes = e.interesados.filter((l) => l.prueba && -diasHasta(l.creado, ahora) <= 30).length
  const porMes: Record<TipoMensaje, number> = {
    vence_pronto: activos,
    vence_hoy: Math.round(activos * 0.5),
    vencido: Math.round(activos * 0.3),
    bienvenida: nuevosMes,
    tercera: nuevosMes,
    te_extranamos: Math.round(activos * 0.15),
    cumple: Math.round(activos / 12),
    examen: Math.round(activos * 0.1),
    prueba: pruebasMes,
    interesado: 0,
  }
  const prendidos = (Object.keys(TIPOS) as TipoMensaje[]).filter((t) => e.automaticos[t])
  const totalMes = prendidos.reduce((s, t) => s + porMes[t], 0)
  const costoMes = totalMes * COSTO_MENSAJE_USD * DOLAR

  return (
    <div className="anim-fade-up space-y-8">
      <PageTitle title="Mensajes" subtitle="Recordar, dar la bienvenida y recuperar al que dejó de venir: la lista sale sola de tus datos." porque="acordarse de escribirle a cada uno a mano no se sostiene. Avisar antes de que venza cobra más que perseguir al que ya venció; tú eliges qué sale solo y ves cuánto cuesta." />

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center gap-2 font-semibold text-text">
            <MessageCircle size={18} className="text-emerald-600" /> A mano · gratis
          </div>
          <p className="mt-1 text-[15px] text-muted">Tocas «Escribir» y se abre tu WhatsApp con el mensaje ya escrito. Lo mandas tú.</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 font-semibold text-text">
            <Zap size={18} className="text-primary" /> Automático · con WhatsApp Business
          </div>
          <p className="mt-1 text-[15px] text-muted">
            Sale solo desde el número de la academia. Meta cobra ~US$ {COSTO_MENSAJE_USD} por recordatorio en Perú (≈ {soles2(COSTO_MENSAJE_USD * DOLAR)}). Contestar al que escribió primero: gratis hasta 1 000 al mes.
          </p>
        </Card>
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="display-sm text-text">Hoy toca ({pendientes.length})</h2>
            <p className="text-sm text-muted">Ya se mandaron {enviadosHoy.length} hoy.</p>
          </div>
          {automaticos.length > 0 && (
            <button
              onClick={() => {
                automaticos.forEach((p) => enviar(p, true))
                notify(`${automaticos.length} mensajes salieron solos (simulado)`)
              }}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 bg-primary px-4 text-sm font-bold text-onprimary uppercase"
              style={{ borderRadius: 'var(--a-radius)' }}
            >
              <Send size={16} /> Simular los {automaticos.length} automáticos
            </button>
          )}
        </div>
        {pendientes.length === 0 ? (
          <Card className="p-5 text-muted">Nada pendiente por hoy.</Card>
        ) : (
          <div className="space-y-4">
            {automaticos.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-bold tracking-widest text-primary uppercase">Salen solos a las 9:00 am</div>
                <Card className="divide-y divide-border">
                  {automaticos.map((p) => (
                    <FilaPendiente key={p.clave} p={p} />
                  ))}
                </Card>
              </div>
            )}
            {aMano.length > 0 && (
              <div>
                <div className="mb-2 text-xs font-bold tracking-widest text-muted uppercase">Para mandar a mano</div>
                <Card className="divide-y divide-border">
                  {aMano.map((p) => (
                    <FilaPendiente key={p.clave} p={p} />
                  ))}
                </Card>
              </div>
            )}
          </div>
        )}
      </section>

      <section>
        <h2 className="display-sm text-text">¿Cuáles salen solos?</h2>
        <p className="mb-3 text-sm text-muted">
          Prendidos: {prendidos.length} · ≈ {totalMes} mensajes al mes ≈ <strong className="text-text">{soles2(costoMes)} al mes</strong> (con {activos} alumnos)
        </p>
        <Card className="divide-y divide-border">
          {(Object.keys(TIPOS) as TipoMensaje[]).map((t) => {
            const info = TIPOS[t]
            const on = !!e.automaticos[t]
            return (
              <label key={t} className="flex cursor-pointer items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-text">{info.nombre}</div>
                  <div className="text-sm text-muted">
                    {info.cuando}
                    {t === 'interesado' ? ' · gratis: te escribió primero' : ` · ≈ ${porMes[t]} al mes`}
                  </div>
                </div>
                <span className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${on ? 'bg-primary' : 'bg-border'}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={(ev) => setAutomatico(t, ev.target.checked)} />
                  <span className={`absolute h-5 w-5 rounded-full bg-white shadow transition-all ${on ? 'left-6' : 'left-1'}`} />
                </span>
              </label>
            )
          })}
        </Card>
      </section>

      <Resumen />
    </div>
  )
}

/** El resumen que le llega al dueño cada noche: ILLAK calcula, el mensaje solo lo cuenta. */
export function textoDelResumen(e: EstadoDemo, academia: AcademyConfig, ahora: Date): string {
  const cobros = e.cobros.filter((c) => esHoy(c.fecha, ahora))
  const total = cobros.reduce((t, c) => t + c.total, 0)
  const medios = MEDIOS.map((m) => ({ m, t: cobros.filter((c) => c.medio === m).reduce((s, c) => s + c.total, 0) })).filter((x) => x.t)
  const asis = e.asistencias.filter((a) => esHoy(a.fecha, ahora))
  const porClase = new Map<string, number>()
  asis.forEach((a) => porClase.set(a.clase, (porClase.get(a.clase) ?? 0) + 1))
  const masLlena = [...porClase.entries()].sort((x, y) => y[1] - x[1])[0]
  const vencidos = e.alumnos.filter((a) => estadoDe(a, ahora) === 'vencido' && diasHasta(a.vence, ahora) >= -30)
  const deuda = vencidos.reduce((t, a) => t + planDe(a.planId).precio, 0)
  const manana = e.alumnos.filter((a) => !a.baja && diasHasta(a.vence, ahora) === 1)
  const sinContestar = e.interesados.filter((l) => l.etapa === 'pregunto' && !l.contactado).length
  const pruebasManana = e.interesados.filter((l) => l.etapa === 'agendo' && l.prueba && diasHasta(l.prueba.fecha, ahora) === 1).length
  const stock = e.productos.filter((p) => p.stock <= p.minimo)
  const desde = new Date(ahora.getTime() - 24 * 3600_000).toISOString()
  const chats = e.chats.filter((c) => c.mensajes[0]?.fecha >= desde && c.mensajes.some((m) => m.de === 'ia'))
  const deNoche = chats.filter((c) => {
    const h = new Date(c.mensajes[0].fecha).getHours()
    return h >= 21 || h < 7
  }).length
  const agendadas = chats.filter((c) => c.prueba).length
  const teEsperan = e.chats.filter((c) => c.estado === 'te_espera')
  const cierre = e.cierres.filter((c) => esHoy(c.fecha, ahora)).at(-1)
  let caja = 'Caja: todavía abierta'
  if (cierre) {
    const dif = (cierre.contado.EFECTIVO ?? 0) - cierre.esperado.EFECTIVO
    caja = cierre.contado.EFECTIVO === null ? 'Caja cerrada sin contar el efectivo' : Math.abs(dif) <= 0.5 ? 'Caja cerrada: cuadró ✅' : `Caja cerrada: ${dif < 0 ? 'faltó' : 'sobró'} ${soles2(Math.abs(dif))}`
  } else if (e.caja) {
    caja = `Caja abierta: debería haber ${soles2(esperadoEnCaja(e).EFECTIVO)} en efectivo`
  }
  const linea = (s: string | false) => (s ? s : null)
  return [
    `🥊 ${academia.name} — ${ahora.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}`,
    '',
    `💰 Entró hoy: ${soles(total)}${medios.length ? ` (${medios.map((x) => `${x.m.toLowerCase()} ${soles(x.t)}`).join(' · ')})` : ''}`,
    `🧍 Vinieron ${new Set(asis.map((a) => a.alumnoId)).size}${masLlena ? ` · la más llena: ${masLlena[0]} (${masLlena[1]})` : ''}`,
    linea(vencidos.length > 0 && `⚠️ Te deben ${soles(deuda)}: ${vencidos.slice(0, 3).map((a) => primerNombre(a.nombre)).join(', ')}${vencidos.length > 3 ? ` y ${vencidos.length - 3} más` : ''}`),
    linea(manana.length > 0 && `📅 Vencen mañana: ${manana.map((a) => primerNombre(a.nombre)).join(', ')}`),
    linea((sinContestar > 0 || pruebasManana > 0) && `🙋 Interesados: ${sinContestar} sin contestar · ${pruebasManana} prueba(s) mañana`),
    linea(chats.length > 0 && `🤖 WhatsApp: la IA contestó a ${chats.length}${deNoche ? ` (${deNoche} de noche)` : ''}${agendadas ? ` y agendó ${agendadas} prueba${agendadas > 1 ? 's' : ''}` : ''}`),
    linea(teEsperan.length > 0 && `👉 Te esperan en WhatsApp: ${teEsperan.map((c) => `${primerNombre(c.nombre)} (${c.motivo?.replace('No sabe: ', '').toLowerCase()})`).join(', ')}`),
    linea(stock.length > 0 && `📦 Por acabarse: ${stock.map((p) => `${p.nombre} (${p.stock})`).join(', ')}`),
    `🔒 ${caja}`,
  ]
    .filter((x) => x !== null)
    .join('\n')
}

const PREGUNTAS = ['¿Quién me debe?', '¿Cuánto entró esta semana?', '¿Qué clase se llena más?', '¿Quién dejó de venir?', '¿Quién escribió por WhatsApp?'] as const

function Resumen() {
  const { academy } = useApp()
  const { e, ahora } = useDemo()
  const [canal, setCanal] = useState<'whatsapp' | 'telegram'>('whatsapp')
  const [pregunta, setPregunta] = useState<(typeof PREGUNTAS)[number] | null>(null)
  const texto = textoDelResumen(e, academy, ahora)
  const verde = canal === 'whatsapp'
  const [llegando, setLlegando] = useState(false)
  const queLlegue = () => {
    setPregunta(null)
    setLlegando(true)
    ding()
    window.setTimeout(() => setLlegando(false), 2600)
  }
  const compartir = verde ? `https://wa.me/?text=${encodeURIComponent(texto)}` : `https://t.me/share/url?url=${encodeURIComponent(' ')}&text=${encodeURIComponent(texto)}`

  const respuesta = (() => {
    if (!pregunta) return ''
    if (pregunta === '¿Quién me debe?') {
      const v = e.alumnos.filter((a) => estadoDe(a, ahora) === 'vencido' && diasHasta(a.vence, ahora) >= -30)
      return v.length ? v.map((a) => `• ${a.nombre}: ${soles(planDe(a.planId).precio)} (venció ${-diasHasta(a.vence, ahora)} días atrás)`).join('\n') : 'Nadie te debe 🙌'
    }
    if (pregunta === '¿Cuánto entró esta semana?') {
      const c = e.cobros.filter((x) => -diasHasta(x.fecha, ahora) < 7)
      const planes = c.filter((x) => x.lineas.some((l) => l.tipo === 'plan')).reduce((t, x) => t + x.total, 0)
      const tienda = c.reduce((t, x) => t + x.total, 0) - planes
      return `Esta semana (7 días): ${soles(planes + tienda)}\n• Mensualidades: ${soles(planes)}\n• Tienda: ${soles(tienda)}`
    }
    if (pregunta === '¿Qué clase se llena más?') {
      const m = new Map<string, number>()
      e.asistencias.filter((a) => -diasHasta(a.fecha, ahora) < 28).forEach((a) => m.set(a.clase, (m.get(a.clase) ?? 0) + 1))
      return [...m.entries()]
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3)
        .map(([c, n], i) => `${i + 1}. ${c}: ${n} ingresos en 4 semanas`)
        .join('\n')
    }
    if (pregunta === '¿Quién escribió por WhatsApp?') {
      const c = e.chats.filter((x) => -diasHasta(x.mensajes[0]?.fecha ?? '', ahora) <= 1)
      return c.length
        ? c.map((x) => `• ${x.nombre}: ${x.prueba ? `prueba ${x.prueba.clase} ✅` : x.estado === 'te_espera' ? `te espera (${x.motivo?.toLowerCase()})` : x.estado === 'atendido' ? 'lo atendiste tú' : 'la IA le contestó, falta que elija día'}`).join('\n')
        : 'Nadie escribió desde ayer.'
    }
    const s = e.alumnos.filter((a) => {
      const d = diasSinVenir(a, e.asistencias, ahora)
      return !a.baja && estadoDe(a, ahora) !== 'congelado' && d !== null && d >= DIAS_SIN_VENIR
    })
    return s.length ? s.map((a) => `• ${a.nombre}: no viene hace ${diasSinVenir(a, e.asistencias, ahora)} días`).join('\n') : 'Todos vienen seguido 💪'
  })()

  return (
    <section id="resumen" className="scroll-mt-24">
      <h2 className="display-sm text-text">El resumen de cada noche</h2>
      <p className="mb-3 text-sm text-muted">Le llega al dueño a las 10 pm, aunque no abra el sistema. Y puede preguntarle cosas.</p>
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div>
          <Chips value={canal} onChange={setCanal} options={[{ id: 'whatsapp', label: 'WhatsApp' }, { id: 'telegram', label: 'Telegram' }]} />
          <div className="mt-3 overflow-hidden border-[6px] border-[#1f2937] bg-[#1f2937]" style={{ borderRadius: 28 }}>
            <div className={`flex items-center gap-2 px-4 py-3 text-white ${verde ? 'bg-[#075e54]' : 'bg-[#2aabee]'}`}>
              <Bot size={18} />
              <div>
                <div className="text-sm font-semibold">{academy.shortName} · Resumen</div>
                <div className="text-[11px] opacity-80">{verde ? 'cuenta de empresa' : 'bot'}</div>
              </div>
            </div>
            {llegando ? (
              <div className="anim-fade-in bg-gradient-to-b from-[#1e293b] to-[#334155] p-4 text-white" style={{ minHeight: 360 }}>
                <div className="mt-6 text-center font-display text-5xl font-bold">22:00</div>
                <div className="text-center text-sm opacity-80">{ahora.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                <div className="anim-pop mt-8 bg-white/90 p-3 text-[13px] text-[#111]" style={{ borderRadius: 14 }}>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#54656f] uppercase">
                    <span className={`inline-block h-3 w-3 ${verde ? 'bg-[#25d366]' : 'bg-[#2aabee]'}`} style={{ borderRadius: 3 }} />
                    {verde ? 'WhatsApp' : 'Telegram'} · ahora
                  </div>
                  <div className="mt-1 font-semibold">{academy.shortName} · Resumen</div>
                  <div className="line-clamp-3">{texto.split('\n').filter(Boolean).slice(1, 4).join(' · ')}</div>
                </div>
              </div>
            ) : (
            <div className={`space-y-2 p-3 ${verde ? 'bg-[#ece5dd]' : 'bg-[#dfe9f2]'}`} style={{ minHeight: 360 }}>
              <div className="max-w-[92%] bg-white px-3 py-2 text-[13.5px] leading-relaxed whitespace-pre-line text-[#111]" style={{ borderRadius: 10 }}>
                {texto}
                <div className="mt-1 text-right text-[10px] text-[#667]">22:00</div>
              </div>
              {pregunta && (
                <>
                  <div className={`ml-auto max-w-[80%] px-3 py-2 text-[13.5px] text-[#111] ${verde ? 'bg-[#dcf8c6]' : 'bg-[#effdde]'}`} style={{ borderRadius: 10 }}>
                    {pregunta}
                  </div>
                  <div className="max-w-[92%] bg-white px-3 py-2 text-[13.5px] leading-relaxed whitespace-pre-line text-[#111]" style={{ borderRadius: 10 }}>
                    {respuesta}
                  </div>
                </>
              )}
            </div>
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={queLlegue} className="min-h-11 cursor-pointer border-2 border-primary px-3 text-sm font-bold text-primary hover:bg-primary hover:text-onprimary" style={{ borderRadius: 'var(--a-radius)' }}>
              Que llegue ahora
            </button>
            <a href={compartir} target="_blank" rel="noreferrer" className={`flex min-h-11 items-center justify-center px-3 text-center text-sm font-bold text-white ${verde ? 'bg-[#128c4b]' : 'bg-[#2aabee]'}`} style={{ borderRadius: 'var(--a-radius)' }}>
              Mandármelo a mi {verde ? 'WhatsApp' : 'Telegram'}
            </a>
          </div>
          <p className="mt-2 text-sm text-muted">«Mandármelo» abre tu {verde ? 'WhatsApp' : 'Telegram'} con el resumen de hoy, para que veas cómo te llegaría.</p>
        </div>
        <Card className="p-5">
          <h3 className="font-semibold text-text">Pregúntale (desde el celular)</h3>
          <p className="mt-1 text-[15px] text-muted">Las cuentas las hace el sistema con tus datos; el asistente solo las cuenta en palabras. Así no inventa números.</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {PREGUNTAS.map((p) => (
              <button
                key={p}
                onClick={() => setPregunta(p)}
                className={`min-h-12 cursor-pointer border-2 px-3 text-left text-[15px] font-semibold ${pregunta === p ? 'border-primary bg-primary/8 text-text' : 'border-border text-text hover:border-muted'}`}
                style={{ borderRadius: 'var(--a-radius)' }}
              >
                {p}
              </button>
            ))}
          </div>
          <NotaDemo>Telegram es gratis para esto (ILLAK ya avisa así a su dueño). Por WhatsApp va como mensaje de la cuenta de empresa (~{soles2(COSTO_MENSAJE_USD * DOLAR)} cada uno).</NotaDemo>
        </Card>
      </div>
    </section>
  )
}
