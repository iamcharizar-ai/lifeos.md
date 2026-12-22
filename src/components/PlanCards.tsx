// What the plan asks, and what it only counts.
import { useState } from 'react'
import { countNow, countOn, countKey, type Plan, type Question } from '../lib/routines/rules'
import type { Ticks } from '../lib/store'
import { Sheet } from './Sheet'

/** A step ready to go further. It never goes by itself. */
export function AskCard({ q, onAnswer }: { q: Question; onAnswer: (yes: boolean) => void }) {
  return <section className="ask-card neo-card" aria-label={q.about}><b>{q.about}</b><p>{q.text}</p><div><button type="button" className="neo-button is-yes" onClick={() => onAnswer(true)}>{q.yes}</button><button type="button" className="neo-button" onClick={() => onAnswer(false)}>{q.no}</button></div></section>
}

/** Only counted. It stands at the very end of the page, never asks, and pays nothing. */
export function Counts({ plan, ticks, today, onTick }: { plan: Plan; ticks: Ticks; today: string; onTick: (key: string, on: boolean) => void }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <>
      {plan.counts?.map((c) => {
        const { have, most } = countNow(c, plan, ticks, today), n = countOn(c, ticks, today)
        // the lowest free number, so taking one back and adding again never lands on one still there
        const free = () => { let i = 0; while (ticks[today]?.[countKey(c.id, i)]) i++; return countKey(c.id, i) }
        const last = () => Object.keys(ticks[today] ?? {}).filter((k) => k.startsWith(`c:${c.id}:`)).sort((a, b) => Number(b.split(':')[2]) - Number(a.split(':')[2]))[0]
        return (
          <div key={c.id} className="text-center">
            <button type="button" className="link-btn" onClick={() => setOpen(c.id)}>{c.name}</button>
            {open === c.id && <Sheet title={c.name} sub="This week" onClose={() => setOpen(null)} foot={<button type="button" className="sheet-go" onClick={() => onTick(free(), true)}>Add one</button>}>
              <p className="count-num"><b>{have}</b> of {most}</p>
              {n > 0 && <div className="step-more"><button type="button" onClick={() => onTick(last(), false)}>Take one back</button></div>}
            </Sheet>}
          </div>
        )
      })}
    </>
  )
}
