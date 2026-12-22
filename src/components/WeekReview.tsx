// Last week, in one card: what happened, what got better, and one thing to aim at. It waits folded until it is closed; nothing is owed for skipping it.
import { useEffect, useRef, useState } from 'react'
import { AREA_NAME, type Aim, type Week } from '../lib/weekReview'

export interface WeekCtx { week: Week; closed: boolean; /** the aim standing for the week after the one looked back on */ aim: Aim | null; onClose: (aim: Aim | null) => void; onReopen: () => void }
const range = (m: string): string => { const a = new Date(m + 'T12:00:00'), b = new Date(a); b.setDate(b.getDate() + 6); const f = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); return `${f(a)} to ${f(b)}` }

export function WeekReview({ week, closed, aim, onClose, onReopen }: WeekCtx) {
  const [pick, setPick] = useState<Aim | null>(aim ?? (week.suggest ? { area: week.suggest.area, days: week.suggest.days } : null))
  // two taps before the screen has caught up are one
  const sent = useRef(false)
  useEffect(() => { sent.current = false }, [closed])
  if (closed) return <p className="week-closed">Last week is closed. <button type="button" onClick={onReopen}>Open it again</button></p>
  const areas = week.areas
  return (
    <details className="neo-card week">
      <summary><b>Your week</b><span>{range(week.monday)}</span></summary>
      <div className="week-in">
        <ul className="week-areas">{areas.map((a) => (
          <li key={a.area} data-tag={a.area}>
            <b>{AREA_NAME[a.area]}</b>
            <span className="week-pips" role="img" aria-label={`${a.days} of ${week.days} days`}>{Array.from({ length: 7 }, (_, i) => <i key={i} className={i < a.days ? 'on' : ''} />)}</span>
            <em>{a.days} {a.days === 1 ? 'day' : 'days'}{a.days !== a.before ? ` · ${a.before} before` : ''}{a.read !== undefined ? ` · read on ${a.read}` : ''}</em>
          </li>))}</ul>
        {(week.sleep || week.steps) && <p className="week-line">{[week.sleep ? `Sleep score ${week.sleep.score}, from ${week.sleep.nights} ${week.sleep.nights === 1 ? 'night' : 'nights'}` : '', week.steps ? `${week.steps.mean.toLocaleString('en-IN')} steps a day, from ${week.steps.days}` : ''].filter(Boolean).join('. ')}.</p>}
        {week.gains.length > 0 && <><h3>Got better</h3><ul className="week-gains">{week.gains.slice(0, 5).map((g) => <li key={g.day + g.text}><b>{g.text}</b><small>{g.from}</small></li>)}</ul></>}
        <h3>One thing for next week</h3>
        {week.suggest && <p className="week-line">{AREA_NAME[week.suggest.area]} slipped: {week.suggest.why}.</p>}
        <div className="week-pick" role="group" aria-label="What to aim at">{areas.map((a) => <button key={a.area} type="button" aria-pressed={pick?.area === a.area} onClick={() => setPick(pick?.area === a.area ? null : { area: a.area, days: Math.max(1, Math.min(6, a.days + (a.days < 6 ? 1 : 0))) })}>{AREA_NAME[a.area]}</button>)}</div>
        {pick && <div className="week-days"><button type="button" aria-label="Fewer days" disabled={pick.days <= 1} onClick={() => setPick({ ...pick, days: pick.days - 1 })}>−</button><b>{AREA_NAME[pick.area]} on {pick.days} {pick.days === 1 ? 'day' : 'days'}</b><button type="button" aria-label="More days" disabled={pick.days >= 7} onClick={() => setPick({ ...pick, days: pick.days + 1 })}>+</button></div>}
        <button type="button" className="neo-button neo-card-yellow week-close" onClick={() => { if (!sent.current) { sent.current = true; onClose(pick) } }}>{pick ? 'Close the week with this aim' : 'Close the week'}</button>
      </div>
    </details>
  )
}
