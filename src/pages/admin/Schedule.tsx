import { useApp } from '../../context/AppContext'
import { useDemo } from '../../context/DemoStore'
import { HORARIO } from '../../data/seed'
import { coachDe } from '../../data/profesores'
import { COACH_PAGO_POR_CLASE, DIAS_SEMANA, diaLocal, indiceDelDia, soles, sumarDias } from '../../data/domain'
import { Card, PageTitle } from '../../components/ui'

const COLOR: Record<string, string> = { MMA: '#dc2626', 'Muay Thai': '#d97706', Boxeo: '#0284c7', BJJ: '#059669', Kids: '#7c3aed' }
const colorDe = (d: string) => COLOR[Object.keys(COLOR).find((k) => d.startsWith(k)) ?? ''] ?? '#64748b'

export default function Schedule() {
  const { academy } = useApp()
  const { e, ahora } = useDemo()
  const hoy = indiceDelDia(ahora)
  const lunes = sumarDias(ahora, -hoy)
  const porCoach = new Map<string, number>()
  HORARIO.flat().forEach((c) => {
    const n = coachDe(academy.id, c.coach)
    porCoach.set(n, (porCoach.get(n) ?? 0) + 1)
  })

  return (
    <div className="anim-fade-up space-y-6">
      <PageTitle title="Horarios" subtitle="La semana. Las reservas de hoy y mañana vienen de la app del alumno." porque="saber cuánta gente viene a cada clase te dice dónde poner coaches y qué horario mover. Las reservas evitan la clase repleta o vacía." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DIAS_SEMANA.slice(0, 6).map((dia, i) => {
          const fecha = diaLocal(sumarDias(lunes, i))
          return (
            <Card key={dia} className={`p-5 ${i === hoy ? 'border-2 border-primary' : ''}`}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="display-sm text-text">{dia}</h3>
                {i === hoy && (
                  <span className="bg-primary px-2.5 py-0.5 text-xs font-black tracking-widest text-onprimary uppercase" style={{ borderRadius: 999 }}>
                    Hoy
                  </span>
                )}
              </div>
              <ul className="space-y-2.5">
                {HORARIO[i].map((c) => {
                  const reservas = e.reservas.filter((r) => r.dia === fecha && r.hora === c.hora).length
                  const conReservas = i === hoy || i === (hoy + 1) % 7
                  return (
                    <li key={c.hora + c.disciplina} className="border-l-4 bg-surface2 p-3" style={{ borderRadius: 4, borderLeftColor: colorDe(c.disciplina) }}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-[15px] font-bold text-text">{c.hora}</span>
                        <span className="text-sm text-muted">{conReservas ? `${reservas}/${c.aforo} reservas` : `aforo ${c.aforo}`}</span>
                      </div>
                      <div className="mt-0.5 font-semibold text-text">{c.disciplina}</div>
                      <div className="text-sm text-muted">
                        {academy.terminology.coach} {coachDe(academy.id, c.coach)}
                      </div>
                      {conReservas && (
                        <div className="mt-2 h-1.5 w-full overflow-hidden bg-bg" style={{ borderRadius: 99 }}>
                          <div className="h-full" style={{ width: `${(reservas / c.aforo) * 100}%`, background: colorDe(c.disciplina) }} />
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </Card>
          )
        })}
      </div>
      <Card className="p-5">
        <h2 className="display-sm text-text">Clases por {academy.terminology.coach.toLowerCase()} a la semana</h2>
        <ul className="mt-3 grid gap-2 text-[15px] sm:grid-cols-2">
          {[...porCoach.entries()].map(([c, n]) => (
            <li key={c} className="flex justify-between border-b border-border py-1.5">
              <span className="text-text">{c}</span>
              <span className="text-muted">
                {n} clases · {soles(n * COACH_PAGO_POR_CLASE)} por semana
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
