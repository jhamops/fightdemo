import { useApp } from '../../context/AppContext'
import { weekSchedule } from '../../data/mock'
import { Card, SectionTitle } from '../../components/ui'

const discColor: Record<string, string> = {
  MMA: 'border-l-red-500',
  'Muay Thai': 'border-l-amber-500',
  Boxeo: 'border-l-sky-500',
  BJJ: 'border-l-emerald-500',
}

export default function Schedule() {
  const { academy } = useApp()
  const todayIdx = (new Date().getDay() + 6) % 7

  return (
    <div className="anim-fade-up">
      <SectionTitle title="Horarios" subtitle="Programación semanal de clases" />
      <div className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {weekSchedule.map((d, di) => {
          const isToday = di === Math.min(todayIdx, weekSchedule.length - 1)
          return (
            <Card key={d.day} className={`p-5 ${isToday ? 'border-primary/60' : ''}`}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-text uppercase">{d.day}</h3>
                {isToday && <span className="bg-primary px-2 py-0.5 text-[10px] font-black tracking-widest text-onprimary uppercase" style={{ borderRadius: 999 }}>Hoy</span>}
              </div>
              <ul className="space-y-3">
                {d.classes.map((c, i) => (
                  <li
                    key={i}
                    className={`border-l-4 bg-surface2 p-3 ${discColor[c.discipline] ?? 'border-l-muted'}`}
                    style={{ borderRadius: 4 }}
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-sm font-bold text-text">{c.time}</span>
                      <span className="text-[11px] text-muted">{c.enrolled}/{c.capacity} inscritos</span>
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-text">{c.discipline}</div>
                    <div className="text-xs text-muted">
                      {academy.terminology.coach} {c.coach}
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden bg-bg" style={{ borderRadius: 99 }}>
                      <div className="h-full bg-primary" style={{ width: `${(c.enrolled / c.capacity) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
