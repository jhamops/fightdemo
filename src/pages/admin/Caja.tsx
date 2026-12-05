import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Minus, Smartphone, Unlock } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { cobrosDeLaCaja, esperadoEnCaja, useDemo } from '../../context/DemoStore'
import { esHoy, hora, MEDIOS, soles2, TOLERANCIA_CAJA, type Cobro, type Medio } from '../../data/domain'
import { ComprobanteModal } from '../../components/Comprobante'
import { Button, Card, Field, inputCls, Modal, NotaDemo, PageTitle } from '../../components/ui'
import { COLOR_MEDIO } from './Dashboard'

function Diferencia({ esperado, contado }: { esperado: number; contado: number | null }) {
  if (contado === null) return <span className="text-sm font-semibold text-muted">No contado</span>
  const d = Math.round((contado - esperado) * 100) / 100
  if (Math.abs(d) <= TOLERANCIA_CAJA) return <span className="text-sm font-bold text-emerald-700">Cuadra</span>
  return <span className={`text-sm font-bold ${d < 0 ? 'text-red-600' : 'text-amber-700'}`}>{d < 0 ? `Falta ${soles2(-d)}` : `Sobra ${soles2(d)}`}</span>
}

/** La caja del día: lo que debería haber por medio, los Yapes, los gastos y el cierre contando. */
export default function Caja() {
  const { notify } = useApp()
  const { e, ahora, agregarGasto, abrirCaja, yapeAparte } = useDemo()
  const [ver, setVer] = useState<Cobro | null>(null)
  const [cerrar, setCerrar] = useState(false)
  const [gasto, setGasto] = useState({ d: '', m: '' })
  const [fondo, setFondo] = useState('100')

  const ultimo = e.cierres.at(-1)
  const yapesHoy = e.yapes.filter((y) => esHoy(y.fecha, ahora)).sort((x, y) => y.fecha.localeCompare(x.fecha))

  if (!e.caja) {
    return (
      <div className="anim-fade-up mx-auto max-w-xl">
        <PageTitle title="Caja del día" subtitle="La caja está cerrada." />
        {ultimo && (
          <Card className="mb-4 p-5">
            <div className="text-xs font-bold tracking-widest text-muted uppercase">Último cierre · {hora(ultimo.fecha)}</div>
            <div className="mt-3 divide-y divide-border">
              {MEDIOS.map((m) => (
                <div key={m} className="flex items-center justify-between py-2">
                  <span className="font-semibold text-text">{m}</span>
                  <span className="text-sm text-muted">
                    debía {soles2(ultimo.esperado[m])} · contó {ultimo.contado[m] === null ? '—' : soles2(ultimo.contado[m]!)}
                  </span>
                  <Diferencia esperado={ultimo.esperado[m]} contado={ultimo.contado[m]} />
                </div>
              ))}
            </div>
          </Card>
        )}
        <Card className="p-5">
          <Field label="Sencillo con el que abres (efectivo)">
            <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} inputMode="decimal" value={fondo} onChange={(ev) => setFondo(ev.target.value)} />
          </Field>
          <Button className="mt-4 min-h-12 w-full" onClick={() => abrirCaja(Number(fondo) || 0)}>
            <Unlock size={17} /> Abrir caja
          </Button>
        </Card>
      </div>
    )
  }

  const esperado = esperadoEnCaja(e)
  const cobros = cobrosDeLaCaja(e).sort((x, y) => y.fecha.localeCompare(x.fecha))
  const gastos = e.movimientos.filter((m) => m.fecha >= e.caja!.abiertaDesde)

  return (
    <div className="anim-fade-up space-y-6">
      <PageTitle
        title="Caja del día"
        subtitle={`Abierta a las ${hora(e.caja.abiertaDesde)} con ${soles2(e.caja.fondo)} de sencillo`}
        porque="el efectivo y los Yapes se mezclan y al final del día no cuadra. Cada cobro queda con su medio, y al cerrar se cuenta sin ver cuánto debería haber: así nadie «ajusta» el número."
        action={
          <Button className="min-h-12" onClick={() => setCerrar(true)}>
            <Lock size={17} /> Cerrar caja
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MEDIOS.map((m) => (
          <Card key={m} className="p-4" style={{ borderTop: `4px solid ${COLOR_MEDIO[m]}`, borderRadius: 'var(--a-radius)' }}>
            <div className="text-sm font-black tracking-wide text-muted">{m}</div>
            <div className="mt-1 font-display text-3xl font-bold text-text">{soles2(esperado[m])}</div>
            <div className="text-xs text-muted">{m === 'EFECTIVO' ? 'sencillo + cobros − gastos' : `${cobros.filter((c) => c.medio === m).length} cobros`}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="display-sm mb-3 text-text">Cobros ({cobros.length})</h2>
          <Card className="max-h-[520px] divide-y divide-border overflow-y-auto">
            {cobros.length === 0 && <p className="p-4 text-muted">Todavía nada.</p>}
            {cobros.map((c) => (
              <button key={c.id} onClick={() => setVer(c)} className="flex w-full cursor-pointer items-center gap-3 p-3 text-left hover:bg-surface2">
                <span className="w-12 font-mono text-sm text-muted">{hora(c.fecha)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-text">{c.cliente}</span>
                  <span className="block truncate text-sm text-muted">
                    {c.numero} · {c.lineas.map((l) => l.descripcion).join(', ')}
                  </span>
                </span>
                <span className="text-xs font-black" style={{ color: COLOR_MEDIO[c.medio] }}>
                  {c.medio}
                </span>
                <span className="w-20 text-right font-semibold text-text">{soles2(c.total)}</span>
              </button>
            ))}
          </Card>
        </section>

        <div className="space-y-6">
          <section>
            <h2 className="display-sm mb-3 text-text">Yapes de hoy ({yapesHoy.length})</h2>
            <Card className="divide-y divide-border">
              {yapesHoy.length === 0 && <p className="p-4 text-muted">Ninguno todavía.</p>}
              {yapesHoy.map((y) => {
                const c = y.cobroId ? e.cobros.find((x) => x.id === y.cobroId) : undefined
                return (
                  <div key={y.id} className="flex flex-wrap items-center gap-3 p-3">
                    <Smartphone size={17} className="shrink-0 text-[#742284]" />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-text">
                        {soles2(y.monto)} <span className="font-normal text-muted">de {y.de}</span>
                      </div>
                      <div className="text-sm text-muted">
                        {hora(y.fecha)} · {c ? `→ ${c.numero} (${c.cliente.split(' ')[0]})` : y.aparte ? `aparte: ${y.aparte}` : 'sin asignar'}
                      </div>
                    </div>
                    {!c && !y.aparte && (
                      <div className="flex gap-1.5">
                        <Link to={`/panel/cobrar?yape=${y.id}`} className="inline-flex min-h-10 items-center bg-primary px-3 text-sm font-bold text-onprimary" style={{ borderRadius: 'var(--a-radius)' }}>
                          Asignar
                        </Link>
                        <button onClick={() => yapeAparte(y.id, 'no es de la academia')} className="min-h-10 cursor-pointer border border-border px-3 text-sm font-semibold text-text" style={{ borderRadius: 'var(--a-radius)' }}>
                          No es venta
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </Card>
            <p className="mt-2 text-sm text-muted">Un Yape sin asignar no suma a la caja hasta que se liga a un cobro: así el total de YAPE cuadra con el celular.</p>
          </section>

          <section>
            <h2 className="display-sm mb-3 text-text">Gastos de la caja</h2>
            <Card className="p-4">
              <form
                className="flex flex-wrap gap-2"
                onSubmit={(ev) => {
                  ev.preventDefault()
                  const m = Number(gasto.m.replace(',', '.'))
                  if (!gasto.d.trim() || !(m > 0)) return
                  agregarGasto(gasto.d.trim(), m)
                  setGasto({ d: '', m: '' })
                  notify('Gasto anotado: sale del efectivo')
                }}
              >
                <input className={`${inputCls} min-w-40 flex-1`} style={{ borderRadius: 'var(--a-radius)' }} placeholder="¿En qué? (agua, limpieza…)" value={gasto.d} onChange={(ev) => setGasto({ ...gasto, d: ev.target.value })} />
                <input className={`${inputCls} w-24`} style={{ borderRadius: 'var(--a-radius)' }} placeholder="S/" inputMode="decimal" value={gasto.m} onChange={(ev) => setGasto({ ...gasto, m: ev.target.value })} />
                <Button type="submit" variant="outline">
                  <Minus size={15} /> Anotar
                </Button>
              </form>
              <ul className="mt-3 divide-y divide-border">
                {gastos.map((g) => (
                  <li key={g.id} className="flex justify-between py-2 text-[15px]">
                    <span className="text-text">
                      <span className="font-mono text-sm text-muted">{hora(g.fecha)}</span> {g.descripcion}
                    </span>
                    <span className="font-semibold text-red-600">− {soles2(g.monto)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </div>
      </div>

      <CerrarCaja open={cerrar} onClose={() => setCerrar(false)} esperado={esperado} />
      <ComprobanteModal cobro={ver} onClose={() => setVer(null)} />
    </div>
  )
}

function CerrarCaja({ open, onClose, esperado }: { open: boolean; onClose: () => void; esperado: Record<Medio, number> }) {
  const { cerrarCaja } = useDemo()
  const { notify } = useApp()
  const [contado, setContado] = useState<Record<Medio, string>>({ YAPE: '', EFECTIVO: '', PLIN: '', TARJETA: '' })
  const valor = (m: Medio) => (contado[m].trim() === '' ? null : Number(contado[m].replace(',', '.')))
  return (
    <Modal open={open} onClose={onClose} title="Cerrar la caja">
      <p className="mb-4 text-[15px] text-text">Cuenta lo que hay y escríbelo. Si algo no lo cuentas, déjalo vacío: vacío no es cero.</p>
      <div className="space-y-3">
        {MEDIOS.map((m) => (
          <div key={m} className="grid grid-cols-[90px_1fr_auto] items-center gap-3">
            <span className="text-sm font-black" style={{ color: COLOR_MEDIO[m] }}>
              {m}
            </span>
            <input
              className={inputCls}
              style={{ borderRadius: 'var(--a-radius)' }}
              inputMode="decimal"
              placeholder={m === 'EFECTIVO' ? 'Cuenta los billetes' : m === 'TARJETA' ? 'Lo que dice el POS' : 'Lo que dice el celular'}
              value={contado[m]}
              onChange={(ev) => setContado({ ...contado, [m]: ev.target.value })}
            />
            <span className="w-24 text-right">{contado[m].trim() !== '' && <Diferencia esperado={esperado[m]} contado={valor(m)} />}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">El sistema no te muestra cuánto debería haber hasta que cuentas (conteo a ciegas, como en ILLAK). La diferencia de hasta {soles2(TOLERANCIA_CAJA)} se toma como cuadre.</p>
      <Button
        className="mt-4 min-h-12 w-full"
        onClick={() => {
          cerrarCaja({ YAPE: valor('YAPE'), EFECTIVO: valor('EFECTIVO'), PLIN: valor('PLIN'), TARJETA: valor('TARJETA') })
          notify('Caja cerrada')
          onClose()
        }}
      >
        Cerrar la caja
      </Button>
      <NotaDemo>Para la demo: lo esperado en efectivo es {soles2(esperado.EFECTIVO)}.</NotaDemo>
    </Modal>
  )
}
