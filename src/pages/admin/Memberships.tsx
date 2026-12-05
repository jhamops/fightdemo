import { BadgeCheck, ShieldCheck } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { DIAS_DE_GRACIA, DIAS_POR_VENCER, estadoDe, PLANES, soles } from '../../data/domain'
import { Badge, Card, PageTitle } from '../../components/ui'

export default function Memberships() {
  const { academy } = useApp()
  const { e, ahora } = useDemo()
  const activos = e.alumnos.filter((a) => !a.baja && estadoDe(a, ahora) !== 'vencido')

  return (
    <div className="anim-fade-up space-y-6">
      <PageTitle title="Planes" subtitle={`Lo que pagan tus ${academy.terminology.students.toLowerCase()} y cuántos hay en cada uno`} porque="los reclamos en gimnasios vienen de cobrar sin avisar o después de que el alumno canceló. Reglas claras y escritas cuidan al alumno y a ti." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PLANES.map((p) => {
          const n = activos.filter((a) => a.planId === p.id).length
          return (
            <Card key={p.id} className={`relative p-6 ${p.destacado ? 'border-primary/60' : ''}`}>
              {p.destacado && (
                <div className="absolute -top-3 left-4">
                  <Badge tone="primary">El que más se vende</Badge>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted">
                <BadgeCheck size={16} className="text-primary" />
                <span className="text-xs font-semibold tracking-wide uppercase">
                  {p.dias} días · {p.clases ? `${p.clases} clases` : 'ilimitado'}
                </span>
              </div>
              <h3 className="display-sm mt-3 text-text">{p.nombre}</h3>
              <div className="mt-1 font-display text-4xl font-bold text-primary">{soles(p.precio)}</div>
              <div className="mt-1 text-[15px] text-muted">{p.detalle}</div>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-[15px]">
                <span className="text-muted">
                  <strong className="text-text">{n}</strong> {academy.terminology.students.toLowerCase()}
                </span>
                <span className="text-muted">
                  ≈ <strong className="text-text">{soles(Math.round((n * p.precio * 30) / p.dias))}</strong> al mes
                </span>
              </div>
            </Card>
          )
        })}
      </div>

      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck size={20} className="text-primary" />
          <h2 className="display-sm text-text">Reglas claras (y que cuidan de Indecopi)</h2>
        </div>
        <ul className="mt-4 grid gap-3 text-[15px] text-text md:grid-cols-2">
          <li>• Se avisa {DIAS_POR_VENCER} días antes de vencer. <strong>Nunca se renueva ni se cobra solo.</strong></li>
          <li>• Si paga con hasta {DIAS_DE_GRACIA} días de atraso, el plan corre desde que venció; después, desde el día que paga.</li>
          <li>• Congelar por lesión o viaje: los días se le devuelven.</li>
          <li>• Darse de baja toma un toque y deja constancia con número; no se le vuelve a cobrar.</li>
          <li>• Cada pago tiene su comprobante y se le manda por WhatsApp.</li>
          <li>• El vencido no se bloquea en la puerta: recepción decide y queda anotado.</li>
        </ul>
      </Card>
    </div>
  )
}
