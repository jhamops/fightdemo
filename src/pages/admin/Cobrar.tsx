import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Minus, Plus, Search, Smartphone, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import {
  detalleDelEstado,
  ESTADO_TEXTO,
  ESTADO_TONO,
  estadoDe,
  fechaCorta,
  haceCuanto,
  MEDIOS,
  nuevoVencimiento,
  PLANES,
  planDe,
  progresoDeGrado,
  soles,
  soles2,
  DIAS_DE_GRACIA,
  diasHasta,
  type Cobro,
  type Linea,
  type Medio,
  type TipoComprobante,
} from '../../data/domain'
import { yapesSinAsignar } from '../../components/YapeEnVivo'
import { ComprobanteModal } from '../../components/Comprobante'
import { Avatar, Badge, Card, NotaDemo, PageTitle } from '../../components/ui'
import { COLOR_MEDIO } from './Dashboard'

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/**
 * Cobrar: la mensualidad y lo de la tienda en un solo comprobante. Como la caja de ILLAK: medios en
 * MAYÚSCULAS, vuelto a la vista, y el Yape que llegó se liga al cobro (solo si coincide el monto).
 */
export default function Cobrar() {
  const { academy, notify } = useApp()
  const { e, ahora, cobrar } = useDemo()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const yapeInicial = params.get('yape') ? e.yapes.find((y) => y.id === params.get('yape')) : undefined
  const [alumnoId, setAlumnoId] = useState<string | null>(params.get('alumno'))
  const [busca, setBusca] = useState('')
  const alumno = alumnoId ? e.alumnos.find((a) => a.id === alumnoId) : undefined

  const [planId, setPlanId] = useState<string | null>(alumno ? alumno.planId : null)
  const [conPlan, setConPlan] = useState(!!alumno && !params.get('sinplan'))
  const [conExamen, setConExamen] = useState(false)
  const [carrito, setCarrito] = useState<Record<string, number>>(() => (params.get('producto') ? { [params.get('producto')!]: 1 } : {}))
  const [medio, setMedio] = useState<Medio>(yapeInicial ? 'YAPE' : 'EFECTIVO')
  const [yapeId, setYapeId] = useState<string | null>(yapeInicial?.id ?? null)
  const [recibido, setRecibido] = useState('')
  const [tipo, setTipo] = useState<TipoComprobante>('BOLETA')
  const [hecho, setHecho] = useState<Cobro | null>(null)

  const elegir = (id: string | null) => {
    setAlumnoId(id)
    const a = id ? e.alumnos.find((x) => x.id === id) : undefined
    setPlanId(a ? a.planId : null)
    setConPlan(!!a)
    setConExamen(false)
    setBusca('')
  }

  const resultados = useMemo(() => {
    const t = sinTildes(busca.trim())
    if (!t) return []
    return e.alumnos.filter((a) => !a.baja && (sinTildes(a.nombre).includes(t) || a.dni.startsWith(t))).slice(0, 5)
  }, [busca, e.alumnos])

  const plan = planId ? planDe(planId) : null
  const grado = alumno ? progresoDeGrado(alumno, e.asistencias) : null
  const lineas: Linea[] = [
    ...(alumno && conPlan && plan ? [{ tipo: 'plan' as const, refId: plan.id, descripcion: `${plan.nombre} · ${alumno.nombre.split(' ')[0]}`, cantidad: 1, precio: plan.precio }] : []),
    ...(alumno && conExamen && grado?.siguiente ? [{ tipo: 'examen' as const, refId: 'examen', descripcion: `Examen a ${grado.siguiente}`, cantidad: 1, precio: grado.examen }] : []),
    ...Object.entries(carrito)
      .filter(([, n]) => n > 0)
      .map(([id, n]) => {
        const p = e.productos.find((x) => x.id === id)!
        return { tipo: 'producto' as const, refId: id, descripcion: p.nombre, cantidad: n, precio: p.precio }
      }),
  ]
  const total = Math.round(lineas.reduce((t, l) => t + l.precio * l.cantidad, 0) * 100) / 100
  const yapes = yapesSinAsignar(e.yapes, ahora)
  const yape = yapeId ? e.yapes.find((y) => y.id === yapeId) : undefined
  const yapeNoCoincide = medio === 'YAPE' && yape && Math.abs(yape.monto - total) > 0.001
  const recibidoN = Number(recibido.replace(',', '.'))
  const vuelto = medio === 'EFECTIVO' && recibido ? recibidoN - total : null
  const faltaEfectivo = vuelto !== null && vuelto < 0
  const puede = lineas.length > 0 && total > 0 && !yapeNoCoincide && !faltaEfectivo

  const confirmar = () => {
    const c = cobrar({
      alumnoId: alumno?.id,
      cliente: alumno ? (alumno.apoderado?.nombre ?? alumno.nombre) : 'Cliente de mostrador',
      dni: alumno?.dni,
      lineas,
      medio,
      tipo,
      yapeId: medio === 'YAPE' && yape ? yape.id : undefined,
    })
    setHecho(c)
    notify(`Cobrado ${soles2(c.total)} · ${c.numero}`)
  }

  const cerrar = () => {
    const marcar = params.get('marcar') && alumno ? alumno.id : null
    setHecho(null)
    if (marcar) navigate(`/panel/recepcion?marcar=${marcar}`)
    else {
      elegir(null)
      setCarrito({})
      setYapeId(null)
      setRecibido('')
      navigate('/panel/cobrar', { replace: true })
    }
  }

  const est = alumno ? estadoDe(alumno, ahora) : null
  const atraso = alumno ? -diasHasta(alumno.vence, ahora) : 0

  return (
    <div className="anim-fade-up">
      <PageTitle title="Cobrar" subtitle="Mensualidad, examen o algo de la tienda: todo en un solo comprobante." porque="si cobrar toma tiempo, se cobra «después»… o nunca. Un toque al plan y el vencimiento se corre solo; la boleta le llega por WhatsApp y el cobro ya queda en la caja." />

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          {/* ¿Quién paga? */}
          <Card className="p-5">
            <div className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">¿Quién paga?</div>
            {alumno ? (
              <div className="flex flex-wrap items-center gap-3">
                <Avatar src={alumno.foto} name={alumno.nombre} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="text-lg font-semibold text-text">{alumno.nombre}</div>
                  <div className="text-[15px] text-muted">
                    {detalleDelEstado(alumno, ahora)} · {planDe(alumno.planId).nombre}
                    {alumno.apoderado && ` · paga ${alumno.apoderado.nombre}`}
                  </div>
                </div>
                <Badge tone={ESTADO_TONO[est!]}>{ESTADO_TEXTO[est!]}</Badge>
                <button onClick={() => elegir(null)} className="min-h-10 cursor-pointer text-sm font-semibold text-primary">
                  Cambiar
                </button>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
                  <input
                    value={busca}
                    onChange={(ev) => setBusca(ev.target.value)}
                    placeholder="Busca al alumno por nombre o DNI"
                    className="min-h-12 w-full border border-border bg-surface2 pr-3 pl-11 text-[16px] text-text outline-none focus:border-primary"
                    style={{ borderRadius: 'var(--a-radius)' }}
                  />
                </div>
                <div className="mt-2 space-y-1.5">
                  {resultados.map((a) => (
                    <button key={a.id} onClick={() => elegir(a.id)} className="flex w-full cursor-pointer items-center gap-3 border border-border p-2.5 text-left hover:border-primary" style={{ borderRadius: 'var(--a-radius)' }}>
                      <Avatar src={a.foto} name={a.nombre} size="sm" />
                      <span className="flex-1 font-semibold text-text">{a.nombre}</span>
                      <span className="text-sm text-muted">{detalleDelEstado(a, ahora)}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted">Sin alumno = venta de mostrador (agua, vendas…).</p>
              </>
            )}
          </Card>

          {/* La mensualidad */}
          {alumno && (
            <Card className="p-5">
              <label className="flex cursor-pointer items-center gap-3">
                <input type="checkbox" checked={conPlan} onChange={(ev) => setConPlan(ev.target.checked)} className="h-5 w-5 accent-[var(--a-primary)]" />
                <span className="text-xs font-bold tracking-widest text-muted uppercase">Renovar el plan</span>
              </label>
              {conPlan && (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PLANES.filter((p) => (alumno.disciplina === 'Kids' ? p.id === 'p6' : p.id !== 'p6')).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setPlanId(p.id)}
                        className={`min-h-16 cursor-pointer border-2 p-2.5 text-left ${planId === p.id ? 'border-primary bg-primary/8' : 'border-border hover:border-muted'}`}
                        style={{ borderRadius: 'var(--a-radius)' }}
                      >
                        <div className="text-sm font-semibold text-text">{p.nombre}</div>
                        <div className="font-display text-lg font-bold text-primary">{soles(p.precio)}</div>
                      </button>
                    ))}
                  </div>
                  {plan && (
                    <p className="mt-3 text-[15px] text-text">
                      Nuevo vencimiento: <strong>{fechaCorta(nuevoVencimiento(alumno, plan, ahora))}</strong>
                      <span className="text-muted">
                        {' '}
                        {atraso > DIAS_DE_GRACIA
                          ? `(venció hace ${atraso} días: corre desde hoy)`
                          : atraso > 0
                            ? `(venció hace ${atraso} días: corre desde que venció, dentro de los ${DIAS_DE_GRACIA} de gracia)`
                            : '(sigue desde su vencimiento: no pierde días)'}
                      </span>
                    </p>
                  )}
                </>
              )}
              {grado?.listo && (
                <label className="mt-4 flex cursor-pointer items-center gap-3 border-t border-border pt-4">
                  <input type="checkbox" checked={conExamen} onChange={(ev) => setConExamen(ev.target.checked)} className="h-5 w-5 accent-[var(--a-primary)]" />
                  <span className="text-[15px] text-text">
                    Examen a <strong>{grado.siguiente}</strong> ({soles(grado.examen)}) — ya cumplió {grado.hechas} clases
                  </span>
                </label>
              )}
            </Card>
          )}

          {/* Tienda */}
          <Card className="p-5">
            <div className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">De la tienda</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {e.productos.map((p) => {
                const n = carrito[p.id] ?? 0
                const agotado = p.stock - n <= 0
                return (
                  <div key={p.id} className={`flex flex-col border-2 p-2.5 ${n ? 'border-primary bg-primary/6' : 'border-border'}`} style={{ borderRadius: 'var(--a-radius)' }}>
                    <button
                      disabled={agotado}
                      onClick={() => setCarrito((c) => ({ ...c, [p.id]: n + 1 }))}
                      className="flex-1 cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div className="text-sm leading-tight font-semibold text-text">{p.nombre}</div>
                      <div className="mt-1 font-display text-lg font-bold text-primary">{soles(p.precio)}</div>
                      <div className={`text-xs ${p.stock <= p.minimo ? 'font-bold text-amber-700' : 'text-muted'}`}>quedan {p.stock - n}</div>
                    </button>
                    {n > 0 && (
                      <div className="mt-2 flex items-center justify-between">
                        <button onClick={() => setCarrito((c) => ({ ...c, [p.id]: n - 1 }))} className="flex h-9 w-9 cursor-pointer items-center justify-center border border-border text-text" style={{ borderRadius: 999 }} aria-label="Uno menos">
                          <Minus size={15} />
                        </button>
                        <span className="font-bold text-text">{n}</span>
                        <button disabled={agotado} onClick={() => setCarrito((c) => ({ ...c, [p.id]: n + 1 }))} className="flex h-9 w-9 cursor-pointer items-center justify-center border border-border text-text disabled:opacity-40" style={{ borderRadius: 999 }} aria-label="Uno más">
                          <Plus size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Total y medio */}
        <div>
          <Card className="space-y-5 p-5 lg:sticky lg:top-20">
            <div>
              {lineas.length === 0 ? (
                <p className="text-[15px] text-muted">Elige qué se cobra.</p>
              ) : (
                <ul className="space-y-1.5">
                  {lineas.map((l, i) => (
                    <li key={i} className="flex justify-between gap-3 text-[15px]">
                      <span className="text-text">
                        {l.cantidad > 1 && `${l.cantidad} × `}
                        {l.descripcion}
                      </span>
                      <span className="shrink-0 font-semibold text-text">{soles2(l.precio * l.cantidad)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex items-end justify-between border-t border-border pt-3">
                <span className="text-sm font-bold tracking-widest text-muted uppercase">Total</span>
                <span className="display-stat text-text">{soles2(total)}</span>
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-bold tracking-widest text-muted uppercase">¿Cómo paga?</div>
              <div className="grid grid-cols-2 gap-2">
                {MEDIOS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMedio(m)}
                    className={`min-h-14 cursor-pointer border-2 text-[16px] font-black tracking-wide ${medio === m ? 'text-white' : 'border-border text-text hover:border-muted'}`}
                    style={{ borderRadius: 'var(--a-radius)', ...(medio === m ? { background: COLOR_MEDIO[m], borderColor: COLOR_MEDIO[m] } : {}) }}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {medio === 'EFECTIVO' && total > 0 && (
              <div>
                <div className="mb-2 text-sm font-semibold text-text">¿Con cuánto paga?</div>
                <div className="flex flex-wrap gap-2">
                  {[total, 50, 100, 200].filter((v, i, xs) => v >= total && xs.indexOf(v) === i).map((v) => (
                    <button key={v} onClick={() => setRecibido(String(v))} className="min-h-10 cursor-pointer border border-border px-3 text-sm font-semibold text-text hover:border-muted" style={{ borderRadius: 999 }}>
                      {v === total ? 'Justo' : soles(v)}
                    </button>
                  ))}
                  <input
                    inputMode="decimal"
                    value={recibido}
                    onChange={(ev) => setRecibido(ev.target.value)}
                    placeholder="Otro"
                    className="min-h-10 w-24 border border-border bg-surface2 px-3 text-text outline-none focus:border-primary"
                    style={{ borderRadius: 999 }}
                  />
                </div>
                {vuelto !== null && (
                  <div className={`mt-3 p-3 text-center ${faltaEfectivo ? 'bg-red-500/10 text-red-700' : 'bg-emerald-600/10 text-emerald-800'}`} style={{ borderRadius: 'var(--a-radius)' }}>
                    <div className="text-sm font-semibold">{faltaEfectivo ? 'Falta' : 'Vuelto'}</div>
                    <div className="font-display text-4xl font-bold">{soles2(Math.abs(vuelto))}</div>
                  </div>
                )}
              </div>
            )}

            {medio === 'YAPE' && (
              <div>
                <div className="mb-2 text-sm font-semibold text-text">¿Cuál Yape es?</div>
                {yapes.length === 0 && <p className="text-sm text-muted">No hay Yapes sin asignar. Se cobra igual y queda como Yape.</p>}
                <div className="space-y-1.5">
                  {yapes.map((y) => (
                    <button
                      key={y.id}
                      onClick={() => setYapeId(yapeId === y.id ? null : y.id)}
                      className={`flex min-h-12 w-full cursor-pointer items-center gap-2 border-2 px-3 text-left ${yapeId === y.id ? 'border-[#742284] bg-[#742284]/8' : 'border-border'}`}
                      style={{ borderRadius: 'var(--a-radius)' }}
                    >
                      <Smartphone size={16} className="shrink-0 text-[#742284]" />
                      <span className="flex-1 text-[15px] text-text">
                        <strong>{soles2(y.monto)}</strong> de {y.de}
                      </span>
                      <span className="text-xs text-muted">{haceCuanto(y.fecha, ahora)}</span>
                      {yapeId === y.id && <X size={15} className="text-muted" />}
                    </button>
                  ))}
                </div>
                {yapeNoCoincide && (
                  <p className="mt-2 flex items-start gap-2 text-sm font-semibold text-red-700">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0" /> El Yape es {soles2(yape!.monto)} y el total {soles2(total)}: no coincide. Revisa qué se cobra o elige otro Yape.
                  </p>
                )}
              </div>
            )}

            <div>
              <div className="mb-2 text-xs font-bold tracking-widest text-muted uppercase">Comprobante</div>
              <div className="grid grid-cols-2 gap-2">
                {(['BOLETA', 'NOTA'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTipo(t)}
                    className={`min-h-11 cursor-pointer border-2 text-sm font-bold ${tipo === t ? 'border-primary bg-primary/8 text-text' : 'border-border text-muted'}`}
                    style={{ borderRadius: 'var(--a-radius)' }}
                  >
                    {t === 'BOLETA' ? 'BOLETA' : 'NOTA DE VENTA'}
                  </button>
                ))}
              </div>
            </div>

            <button
              disabled={!puede}
              onClick={confirmar}
              className="min-h-16 w-full cursor-pointer bg-primary text-xl font-black tracking-wide text-onprimary uppercase hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              style={{ borderRadius: 'var(--a-radius)' }}
            >
              Cobrar {soles2(total)}
            </button>
            <NotaDemo>
              {academy.shortName} emitiría la boleta electrónica a SUNAT como ILLAK (ApisPerú). En la demo el número es simulado.
            </NotaDemo>
          </Card>
        </div>
      </div>

      <ComprobanteModal cobro={hecho} onClose={cerrar} />
    </div>
  )
}
