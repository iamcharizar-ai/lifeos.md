// Behind two rows of the day: why last night scored what it did and what to do tonight, and how full of creatine the muscles are.
import { useState } from 'react'
import type { Night } from '../../bridge/night'
import { DRAIN, creatineWord, type Creatine } from '../lib/creatine'
import { Sheet } from './Sheet'
import { Trend } from './Trend'

export function SleepSheet({ night, score, onClose }: { night: Night; score: number; onClose: () => void }) {
  return (
    <Sheet title={`Sleep · ${score}`} sub={night.why} onClose={onClose}>
      {night.tonight && <p className="night-to"><span>Tonight, in bed by</span><b>{night.tonight}</b></p>}
      <ul className="night-parts">{night.parts.map((p) => (
        <li key={p.id}><b>{p.name}</b><em>{Math.round(p.got)}/{p.of}</em><span className="night-bar" aria-hidden><i style={{ width: `${(p.got / p.of) * 100}%` }} className={p.got / p.of < 0.5 ? 'low' : ''} /></span><small>{p.say}</small></li>
      ))}</ul>
    </Sheet>
  )
}

export function CreatineSheet({ c, done, onToggle, onClose }: { c: Creatine; done: boolean; onToggle: () => void; onClose: () => void }) {
  const [why, setWhy] = useState(false)
  return (
    <Sheet title="Creatine" sub={creatineWord(c)} onClose={onClose} foot={<button type="button" className={`sheet-go ${done ? 'is-undo' : ''}`} onClick={() => { onToggle(); onClose() }}>{done ? 'Take the tick back' : 'Taken today'}</button>}>
      {c.ever && <Trend points={c.days.map((d) => ({ day: d.day, v: d.pct, note: d.took ? 'taken' : 'not taken' }))} unit="%" min={0} max={100} name="Muscle creatine, last eight weeks" />}
      <p className="body-say">{c.left > 0 ? `Take it ${c.left} more ${c.left === 1 ? 'day' : 'days'} in a row to be full.` : 'Keep taking it daily to stay there.'} {c.missed > 1 ? `Not taken for ${c.missed} days: nothing is lost for good, just go on.` : `One missed day costs about ${Math.max(1, Math.round(c.pct * DRAIN))}%.`}</p>
      <button type="button" className="body-why" aria-expanded={why} onClick={() => setWhy(!why)}>How is this worked out?</button>
      {why && <p className="body-say">It is an estimate from your ticks, not a measurement. In studies 3 g a day filled muscles in about 28 days, and about 30 days after stopping they were back where they began. People differ.</p>}
    </Sheet>
  )
}
