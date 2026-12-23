// Every reading Google Health has, in one place. It comes straight from Google through /api/stats, behind a private key, and is not kept anywhere.
import { useEffect, useMemo, useState } from 'react'
import type { Stats } from '../../bridge/stats'
import { Sheet } from '../components/Sheet'
import { Trend } from '../components/Trend'
import { GROUPS, cardsOf, keepKey, keyIn, statsKey, write, type Card } from '../lib/stats'

type State = { s: 'locked'; say?: string } | { s: 'busy' } | { s: 'bad'; say: string } | { s: 'ok' }
/** For this visit, so going to another tab and back does not ask again. */
let seen: { stats: Stats; at: number } | null = null
const FRESH = 5 * 60_000

function Spark({ c }: { c: Card }) {
  const p = c.points.slice(-30); if (p.length < 3) return null
  const vs = p.map((x) => x.v), lo = Math.min(...vs), hi = Math.max(...vs), a = Date.parse(p[0].day), z = Date.parse(p[p.length - 1].day), x = (d: string) => 3 + ((Date.parse(d) - a) / Math.max(1, z - a)) * 86, y = (v: number) => 27 - ((v - lo) / Math.max(1e-9, hi - lo)) * 24
  return <svg viewBox="0 0 94 30" aria-hidden className="stat-spark"><path d={p.map((q, i) => `${i ? 'L' : 'M'}${x(q.day).toFixed(1)} ${y(q.v).toFixed(1)}`).join(' ')} /><circle cx={x(c.last.day)} cy={y(c.last.v)} r="3.5" /></svg>
}

export function StatsScreen({ today }: { today: string }) {
  const [state, setState] = useState<State>(() => (seen ? { s: 'ok' } : statsKey() ? { s: 'busy' } : { s: 'locked' })), [stats, setStats] = useState<Stats | null>(seen?.stats ?? null), [span, setSpan] = useState(30), [open, setOpen] = useState<string | null>(null), [text, setText] = useState(''), [go, setGo] = useState(0)
  useEffect(() => {
    const key = statsKey(); if (!key || (go === 0 && seen && Date.now() - seen.at < FRESH)) return
    const stop = new AbortController(); if (!seen) setState({ s: 'busy' })
    void fetch('/api/stats', { headers: { Authorization: `Bearer ${key}` }, signal: stop.signal, cache: 'no-store' }).then(async (r) => {
      const j = (await r.json().catch(() => null)) as (Stats & { message?: string }) | null
      if (stop.signal.aborted) return
      if (r.status === 401) { keepKey(''); setState({ s: 'locked', say: j?.message }); return }
      if (!r.ok || !j?.days) { setState({ s: 'bad', say: j?.message ?? 'The stats could not be read.' }); return }
      seen = { stats: j, at: Date.now() }; setStats(j); setState({ s: 'ok' })
    }).catch(() => { if (!stop.signal.aborted) setState({ s: 'bad', say: 'No connection.' }) })
    return () => stop.abort()
  }, [go])
  const cards = useMemo(() => (stats ? cardsOf(stats, today, span) : []), [stats, today, span]), shown = cards.find((c) => c.m.id === open)

  if (state.s === 'locked') return (
    <form className="neo-card stats-lock" onSubmit={(e) => { e.preventDefault(); const k = keyIn(text); if (!k) return; keepKey(k); setText(''); setState({ s: 'busy' }); setGo((n) => n + 1) }}>
      <h2 className="today-title">Stats</h2>
      <p>Your health readings stay behind a private key. Paste it once on this device: the key, or any of your private AI links.</p>
      <label>Private key<input type="password" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>
      {state.say && <p role="alert" className="log-bad">{state.say}</p>}
      <button type="submit" className="sheet-go" disabled={!text.trim()}>Open my stats</button>
    </form>
  )
  return (
    <div className="stats">
      <header className="stats-top"><h2 className="today-title">Stats</h2>
        <div role="group" aria-label="How far back">{[30, 90].map((n) => <button key={n} type="button" aria-pressed={span === n} onClick={() => setSpan(n)}>{n} days</button>)}</div>
      </header>
      {state.s === 'busy' && !stats && <p className="neo-card stats-wait" role="status">Reading Google Health. It takes about ten seconds.</p>}
      {state.s === 'bad' && <p className="neo-card stats-wait" role="alert">{state.say} <button type="button" onClick={() => { setState({ s: 'busy' }); setGo((n) => n + 1) }}>Try again</button></p>}
      {stats && stats.failed.length > 0 && <p className="stats-note">Google left some readings out this time.</p>}
      {stats && !cards.length && <p className="neo-card stats-wait">No readings in these {span} days.</p>}
      {GROUPS.map((g) => { const own = cards.filter((c) => c.m.group === g); return own.length > 0 && (
        <section key={g}><h3>{g}</h3><ul className="stat-grid">{own.map((c) => (
          <li key={c.m.id}><button type="button" className="neo-button" aria-haspopup="dialog" onClick={() => setOpen(c.m.id)}><span>{c.m.name}</span><b>{write(c.m, c.last.v)}</b><Spark c={c} />{c.line && <small className={c.tone}>{c.tone === 'good' ? '✓ ' : c.tone === 'bad' ? '! ' : ''}{c.line}</small>}</button></li>
        ))}</ul></section>
      ) })}
      {shown && <Sheet title={shown.m.name} sub={shown.line || undefined} onClose={() => setOpen(null)}>
        <Trend points={shown.points} unit={shown.m.unit} name={`${shown.m.name}, last ${span} days`} usual={shown.usual} fmt={(v) => write(shown.m, v)} />
        <p className="body-say">{shown.m.means}</p>
      </Sheet>}
    </div>
  )
}
