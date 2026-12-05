import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PackagePlus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { soles, soles2, type Producto } from '../../data/domain'
import { Badge, Button, Card, Field, inputCls, Modal, NotaDemo, PageTitle } from '../../components/ui'

/** Guantes, vendas, bebidas: lo que se vende en el mostrador, con su stock (como el inventario de ILLAK). */
export default function Tienda() {
  const { e, ahora } = useDemo()
  const [recibir, setRecibir] = useState<Producto | null>(null)

  const delMes = e.cobros.filter((c) => {
    const f = new Date(c.fecha)
    return f.getMonth() === ahora.getMonth() && f.getFullYear() === ahora.getFullYear()
  })
  const vendido = (id: string) => delMes.flatMap((c) => c.lineas).filter((l) => l.tipo === 'producto' && l.refId === id).reduce((t, l) => t + l.cantidad, 0)
  const ventas = e.productos.map((p) => ({ p, n: vendido(p.id) }))
  const totalMes = ventas.reduce((t, x) => t + x.n * x.p.precio, 0)
  const ganancia = ventas.reduce((t, x) => t + x.n * (x.p.precio - x.p.costo), 0)
  const valorStock = e.productos.reduce((t, p) => t + p.stock * p.costo, 0)

  return (
    <div className="anim-fade-up space-y-6">
      <PageTitle title="Tienda" subtitle="Lo que vendes en el mostrador. Al cobrar, el stock baja solo." porque="guantes, vendas y agua son ganancia extra, pero sin control se acaban o se pierde la plata. Al vender baja el stock y te avisa antes de que se acabe." />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-5">
          <div className="text-sm font-semibold text-muted">Vendiste este mes</div>
          <div className="mt-1 font-display text-4xl font-bold text-text">{soles(totalMes)}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold text-muted">Te quedó de ganancia</div>
          <div className="mt-1 font-display text-4xl font-bold text-emerald-700">{soles(Math.round(ganancia))}</div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold text-muted">Plata parada en el estante</div>
          <div className="mt-1 font-display text-4xl font-bold text-text">{soles(Math.round(valorStock))}</div>
        </Card>
      </div>

      <Card className="divide-y divide-border">
        {ventas
          .sort((x, y) => y.n * y.p.precio - x.n * x.p.precio)
          .map(({ p, n }) => {
            const bajo = p.stock <= p.minimo
            return (
              <div key={p.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1 basis-52">
                  <div className="text-[16px] font-semibold text-text">{p.nombre}</div>
                  <div className="text-sm text-muted">
                    {p.categoria} · lo compras a {soles2(p.costo)}, lo vendes a {soles2(p.precio)} · ganas {soles2(p.precio - p.costo)}
                  </div>
                </div>
                <div className="w-28 text-sm text-muted">{n} vendidos en el mes</div>
                <div className="w-28 text-right">
                  <div className={`font-display text-2xl font-bold ${bajo ? 'text-amber-700' : 'text-text'}`}>{p.stock}</div>
                  {bajo ? <Badge tone="amber">Por acabarse</Badge> : <span className="text-xs text-muted">en stock</span>}
                </div>
                <div className="flex gap-2">
                  <Link to={`/panel/cobrar?producto=${p.id}`} className="inline-flex min-h-10 items-center border border-border px-3 text-sm font-semibold text-text hover:border-muted" style={{ borderRadius: 'var(--a-radius)' }}>
                    Vender
                  </Link>
                  <Button variant="outline" className="min-h-10" onClick={() => setRecibir(p)}>
                    <PackagePlus size={15} /> Llegó
                  </Button>
                </div>
              </div>
            )
          })}
      </Card>
      <NotaDemo>En el sistema real esto es el inventario de ILLAK: código de barras, pedidos al proveedor, deuda con el proveedor y conteo con el celular.</NotaDemo>

      {recibir && <Recibir p={recibir} onClose={() => setRecibir(null)} />}
    </div>
  )
}

function Recibir({ p, onClose }: { p: Producto; onClose: () => void }) {
  const { recibirMercaderia } = useDemo()
  const { notify } = useApp()
  const [n, setN] = useState('12')
  return (
    <Modal open onClose={onClose} title={`Llegó: ${p.nombre}`}>
      <Field label="¿Cuántos llegaron?">
        <input className={inputCls} style={{ borderRadius: 'var(--a-radius)' }} inputMode="numeric" value={n} onChange={(ev) => setN(ev.target.value.replace(/\D/g, ''))} />
      </Field>
      <p className="mt-2 text-[15px] text-muted">
        Quedarán {p.stock + (Number(n) || 0)}. Pagaste {soles2((Number(n) || 0) * p.costo)}.
      </p>
      <Button
        className="mt-4 min-h-12 w-full"
        disabled={!(Number(n) > 0)}
        onClick={() => {
          recibirMercaderia(p.id, Number(n))
          notify(`+${n} ${p.nombre}`)
          onClose()
        }}
      >
        Sumar al stock
      </Button>
    </Modal>
  )
}
