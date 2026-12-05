import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Banknote, Bot, CalendarClock, MessageCircle, PackageX, ScanLine, UserPlus, Users } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { clasesDelDia } from '../../data/seed'
import { coachDe } from '../../data/profesores'
import { pendientesDeHoy, type Pendiente } from '../../data/mensajes'
import { diaLocal, diasHasta, esHoy, estadoDe, MEDIOS, planDe, soles, type Medio } from '../../data/domain'
import { BotonWhatsApp, Card, PorQue } from '../../components/ui'

export const COLOR_MEDIO: Record<Medio, string> = { YAPE: '#742284', EFECTIVO: '#15803d', PLIN: '#0891b2', TARJETA: '#475569' }

export function useEnviarPendiente() {
  const { registrarMensaje, moverInteresado } = useDemo()
  return (p: Pendiente, auto = false) => {
    registrarMensaje({ clave: p.clave, tipo: p.tipo, para: p.paraId, texto: p.texto, auto })
    if (p.esInteresado && p.tipo === 'interesado') moverInteresado(p.paraId, { contactado: new Date().toISOString() })
  }
}

export function FilaPendiente({ p }: { p: Pendiente }) {
  const enviar = useEnviarPendiente()
  const accion =
    p.tipo === 'vencido' || p.tipo === 'vence_hoy'
      ? { to: `/panel/cobrar?alumno=${p.paraId}`, label: 'Cobrar' }
      : p.esInteresado
        ? { to: '/panel/interesados', label: 'Ver' }
        : { to: `/panel/alumnos/${p.paraId}`, label: 'Ficha' }
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-4">
      <div className="min-w-0 flex-1 basis-48">
        <div className="font-semibold text-text">{p.titulo}</div>
        <div className="text-sm text-muted">{p.detalle}</div>
      </div>
      <div className="flex gap-2">
        <Link to={accion.to} className="inline-flex min-h-10 items-center border border-border px-3 text-sm font-semibold text-text hover:border-muted" style={{ borderRadius: 'var(--a-radius)' }}>
          {accion.label}
        </Link>
        <BotonWhatsApp celular={p.celular} texto={p.texto} onEnviado={() => enviar(p)} label="Escribir" />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { academy } = useApp()
  const { e, ahora } = useDemo()

  const cobrosHoy = e.cobros.filter((c) => esHoy(c.fecha, ahora))
  const totalHoy = cobrosHoy.reduce((t, c) => t + c.total, 0)
  const porMedio = MEDIOS.map((m) => ({ m, t: cobrosHoy.filter((c) => c.medio === m).reduce((s, c) => s + c.total, 0) })).filter((x) => x.t > 0)
  const vinieron = new Set(e.asistencias.filter((a) => esHoy(a.fecha, ahora)).map((a) => a.alumnoId)).size
  // «te deben»: vencidos de este último mes (los de hace más ya se fueron sin avisar)
  const vencidos = e.alumnos.filter((a) => estadoDe(a, ahora) === 'vencido' && diasHasta(a.vence, ahora) >= -30)
  const deuda = vencidos.reduce((t, a) => t + planDe(a.planId).precio, 0)
  const nuevosInteresados = e.interesados.filter((l) => l.etapa === 'pregunto').length
  const pendientes = pendientesDeHoy(e.alumnos, e.asistencias, e.interesados, e.mensajes, { academia: academy, ahora })
  const clases = clasesDelDia(ahora)
  const hoy = diaLocal(ahora)
  const ahoraHHMM = ahora.toTimeString().slice(0, 5)
  const stockBajo = e.productos.filter((p) => p.stock <= p.minimo)
  const h = ahora.getHours()
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'
  const desdeAyer = new Date(ahora.getTime() - 24 * 3600_000).toISOString()
  const chatsIA = e.chats.filter((c) => c.mensajes[0]?.fecha >= desdeAyer && c.mensajes.some((m) => m.de === 'ia'))
  const pruebasIA = chatsIA.filter((c) => c.prueba).length
  const teEsperan = e.chats.filter((c) => c.estado === 'te_espera').length

  return (
    <div className="anim-fade-up space-y-8">
      <div>
        <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">{ahora.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="display-lg mt-1 text-text">
          {saludo}
          {academy.id === 'sparta' ? ', Omar' : ', Farid'}.
        </h1>
        <PorQue>el dueño también es coach: abre y ve qué entró, quién debe y qué hacer hoy, sin acordarse de nada.</PorQue>
      </div>

      {/* Lo más grande: la plata de hoy */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <Card className="p-5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted">
            <Banknote size={17} className="text-primary" /> Entró hoy
          </div>
          <div className="display-stat mt-2 text-text">{soles(totalHoy)}</div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {porMedio.map(({ m, t }) => (
              <span key={m} className="inline-flex items-center gap-1.5 border border-border px-2 py-1 text-xs font-bold text-text" style={{ borderRadius: 999 }}>
                <span className="h-2 w-2 rounded-full" style={{ background: COLOR_MEDIO[m] }} />
                {m} {soles(t)}
              </span>
            ))}
          </div>
          <Link to="/panel/caja" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            Ver la caja <ArrowRight size={14} />
          </Link>
        </Card>
        <MiniCifra icon={<ScanLine size={17} />} label="Vinieron hoy" valor={String(vinieron)} hint={`${academy.terminology.students.toLowerCase()} marcaron ingreso`} to="/panel/recepcion" />
        <MiniCifra icon={<Users size={17} />} label="Te deben" valor={soles(deuda)} hint={`${vencidos.length} con el plan vencido`} to="/panel/alumnos?filtro=vencido" alerta={vencidos.length > 0} />
        <MiniCifra icon={<UserPlus size={17} />} label="Preguntaron" valor={String(nuevosInteresados)} hint="interesados por contestar o agendar" to="/panel/interesados" />
      </div>

      {chatsIA.length > 0 && (
        <Link
          to="/panel/whatsapp"
          className="-mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border border-border bg-surface px-4 py-3 text-[15px] text-text hover:border-muted"
          style={{ borderRadius: 'var(--a-radius)' }}
        >
          <Bot size={19} className="shrink-0 text-[#742284]" />
          <span className="flex-1">
            WhatsApp: la IA contestó a <strong>{chatsIA.length}</strong> desde ayer{pruebasIA ? ` y agendó ${pruebasIA} prueba${pruebasIA > 1 ? 's' : ''}` : ''}.
          </span>
          {teEsperan > 0 && <strong className="text-red-600">{teEsperan} te {teEsperan > 1 ? 'esperan' : 'espera'} a ti →</strong>}
        </Link>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="display-sm text-text">Por hacer hoy</h2>
              <p className="text-sm text-muted">Sale solo de tus datos: nadie tiene que acordarse.</p>
            </div>
            <Link to="/panel/mensajes" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline">
              Todos ({pendientes.length}) <ArrowRight size={14} />
            </Link>
          </div>
          {pendientes.length === 0 ? (
            <Card className="p-4 text-[15px] text-muted">Nada pendiente. Todo al día.</Card>
          ) : (
            <Card className="divide-y divide-border">
              {pendientes.slice(0, 7).map((p) => (
                <FilaPendiente key={p.clave} p={p} />
              ))}
            </Card>
          )}
        </section>

        <aside className="space-y-6">
          <section>
            <h2 className="display-sm mb-3 text-text">Clases de hoy</h2>
            {clases.length === 0 ? (
              <Card className="p-4 text-muted">Hoy no hay clases.</Card>
            ) : (
              <Card className="divide-y divide-border">
                {clases.map((c) => {
                  const reservas = e.reservas.filter((r) => r.dia === hoy && r.hora === c.hora).length
                  const pasada = ahoraHHMM > c.hora
                  return (
                    <div key={c.hora + c.disciplina} className={`flex items-center gap-3 p-3.5 ${pasada ? 'opacity-60' : ''}`}>
                      <span className="w-12 font-mono text-sm font-bold text-primary">{c.hora}</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-text">{c.disciplina}</div>
                        <div className="text-sm text-muted">
                          {academy.terminology.coach} {coachDe(academy.id, c.coach)}
                        </div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="font-bold text-text">
                          {reservas}/{c.aforo}
                        </div>
                        <div className="text-xs text-muted">reservas</div>
                      </div>
                    </div>
                  )
                })}
              </Card>
            )}
          </section>

          {stockBajo.length > 0 && (
            <section>
              <h2 className="display-sm mb-3 text-text">Por acabarse en la tienda</h2>
              <Card className="divide-y divide-border">
                {stockBajo.map((p) => (
                  <Link key={p.id} to="/panel/tienda" className="flex items-center gap-3 p-3.5 hover:bg-surface2">
                    <PackageX size={18} className="shrink-0 text-amber-600" />
                    <span className="flex-1 text-text">{p.nombre}</span>
                    <span className="text-sm font-bold text-amber-700">quedan {p.stock}</span>
                  </Link>
                ))}
              </Card>
            </section>
          )}

          <Link to="/panel/mensajes#resumen" className="block">
            <Card className="flex items-center gap-3 p-4 hover:border-primary">
              <MessageCircle size={20} className="shrink-0 text-emerald-600" />
              <div className="flex-1">
                <div className="font-semibold text-text">Tu resumen llega a las 10 pm</div>
                <div className="text-sm text-muted">Por WhatsApp o Telegram: plata, quién vino, quién debe.</div>
              </div>
              <CalendarClock size={18} className="text-muted" />
            </Card>
          </Link>
        </aside>
      </div>
    </div>
  )
}

function MiniCifra({ icon, label, valor, hint, to, alerta }: { icon: ReactNode; label: string; valor: string; hint: string; to: string; alerta?: boolean }) {
  return (
    <Link to={to} className="block">
      <Card className="h-full p-5 transition-colors hover:border-primary">
        <div className="flex items-center gap-2 text-sm font-semibold text-muted">
          <span className={alerta ? 'text-red-600' : 'text-primary'}>{icon}</span> {label}
        </div>
        <div className={`mt-2 font-display text-4xl font-bold ${alerta ? 'text-red-600' : 'text-text'}`}>{valor}</div>
        <div className="mt-1 text-sm text-muted">{hint}</div>
      </Card>
    </Link>
  )
}
