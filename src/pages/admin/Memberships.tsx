import { BadgeCheck, Users } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { money, plans } from '../../data/mock'
import { Badge, Card, SectionTitle } from '../../components/ui'

export default function Memberships() {
  const { academy } = useApp()
  return (
    <div className="anim-fade-up">
      <SectionTitle title="Membresías" subtitle="Planes disponibles para tus alumnos" />
      <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => (
          <Card key={p.id} className={`relative p-6 transition-colors hover:border-muted ${p.featured ? 'border-primary/50' : ''}`}>
            {p.featured && (
              <div className="absolute -top-2.5 left-4">
                <Badge tone="primary">Más popular</Badge>
              </div>
            )}
            <div className="flex items-center gap-2 text-muted">
              <BadgeCheck size={16} className="text-primary" />
              <span className="text-xs font-semibold tracking-wide uppercase">{p.validity}</span>
            </div>
            <h3 className="mt-3 font-display text-xl font-bold text-text uppercase">{p.name}</h3>
            <div className="mt-2 font-display text-3xl font-extrabold text-primary">{money(p.price)}</div>
            <div className="mt-1 text-sm text-muted">{p.classes}</div>
            <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-sm text-muted">
              <Users size={14} />
              <span>
                <strong className="text-text">{p.enrolled}</strong> {academy.terminology.students.toLowerCase()} inscritos
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
