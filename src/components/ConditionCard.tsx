// Physical condition, in one folded strip: three words when closed, the sessions behind them when open.
import { useMemo } from 'react'
import type { DayFacts } from '../game-core/facts.ts'
import type { ExerciseDay } from '../game-core/events.ts'
import { STRONG_URL } from '../lib/arborLink'
import { conditionOf, type Line } from '../lib/condition'

const dayName = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

function Row({ l }: { l: Line }) {
  return (
    <span className={`cond-row c-${l.id}`}>
      <b>{l.name}</b>
      <span className="cond-bar" aria-hidden><i style={{ width: `${Math.round(l.share * 100)}%` }} /></span>
      <em>{l.short}</em>
    </span>
  )
}

export function ConditionCard({ facts, exercise, today }: { facts: DayFacts[]; exercise: Record<string, ExerciseDay>; today: string }) {
  const c = useMemo(() => conditionOf(facts, exercise, today), [facts, exercise, today])
  return (
    <details className="neo-card cond">
      <summary aria-label={`Condition. ${c.lines.map((l) => `${l.name}: ${l.word}. ${l.say}`).join('. ')}`}>{c.lines.map((l) => <Row key={l.id} l={l} />)}</summary>
      <div className="cond-more">
        <h3>Cardio, last four weeks</h3>
        {c.sessions.length > 0
          ? <ul>{c.sessions.slice(0, 10).map((s) => <li key={s.day}><time dateTime={s.day}>{dayName(s.day)}</time><b>{s.what}</b><span className="num">{s.min} min{s.km ? ` · ${s.km} km` : ''}</span></li>)}</ul>
          : <p>{c.read > 0 ? 'Nothing recorded. Start a run, ride or swim on the band or in Google Health and it appears here by itself.' : 'Google Health has not sent any exercise yet. Steps can arrive without it.'}</p>}
        {c.unsorted > 0 && <p>{c.unsorted} min this week are recorded only as “Workout”. Give them their real name in Google Health and they count.</p>}
        {c.mixed > 0 && <p>{c.mixed} min of circuits and intervals this week: kept apart, neither strength nor cardio.</p>}
        <p className="cond-foot">Exercise read on {c.read} of the last 14 days. A day not read is never counted as a day missed. Forgot to record one? Add it in Google Health.</p>
        <a href={STRONG_URL} target="_blank" rel="noreferrer">Open Strong ↗</a>
      </div>
    </details>
  )
}
