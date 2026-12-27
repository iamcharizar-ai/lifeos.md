// Water and weight, typed in here and saved to Google Health first (/api/water, /api/weigh). Only when Google has it does anything here say so.
import { useRef, useState } from 'react'
import { CATCH_UP_EVENT } from '../lib/cloudSync'
import { BOTTLE_ML, DRINK_MAX, DRINK_MIN, WATER_GOAL_ML } from '../lib/vitalHabits'
import { noteWeigh, parseKg, type Weigh } from '../lib/weighDay'
import { Sheet } from './Sheet'

/** Send one entry. Resolves to nothing when it is saved, else to what went wrong, in words. */
async function save(path: string, body: object): Promise<string | null> {
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(45_000) })
    const a = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string }
    if (!res.ok || !a.ok) return a.message ?? 'Not saved. Try again.'
    window.dispatchEvent(new Event(CATCH_UP_EVENT))
    return null
  } catch {
    return 'Not saved: no connection.'
  }
}
type State = 'idle' | 'busy' | 'done'
const DONE_MS = 900
const litres = (ml: number): string => `${+(ml / 1000).toFixed(2)} L`

export function WaterSheet({ drunk, note, onClose }: { drunk: number; /** how the day's drinking stands */ note?: string; onClose: () => void }) {
  const [ml, setMl] = useState(BOTTLE_ML), [state, setState] = useState<State>('idle'), [why, setWhy] = useState(''), busy = useRef(false)
  const step = (d: number) => setMl((v) => Math.min(DRINK_MAX, Math.max(DRINK_MIN, v + d)))
  const log = async () => {
    // a ref, not the state: two taps can land before the screen is drawn again
    if (busy.current) return
    busy.current = true; setState('busy'); setWhy('')
    const bad = await save('/api/water', { ml })
    if (bad) { busy.current = false; setWhy(bad); setState('idle'); return }
    setState('done'); window.setTimeout(onClose, DONE_MS)
  }
  const share = (n: number) => `${Math.min(100, (n / WATER_GOAL_ML) * 100)}%`
  return (
    <Sheet title="Water" sub={`${litres(drunk)} of ${litres(WATER_GOAL_ML)} today`} onClose={onClose} foot={
      <button type="button" className="sheet-go" disabled={state !== 'idle'} onClick={() => void log()}>{state === 'busy' ? 'Saving…' : state === 'done' ? '✓ Logged' : `Log ${ml} ml`}</button>
    }>
      <div className="log-level" aria-hidden><i style={{ width: share(drunk) }} /><u style={{ left: share(drunk), width: `calc(${share(drunk + ml)} - ${share(drunk)})` }} /></div>
      <div className="log-num"><button type="button" onClick={() => step(-50)} aria-label="50 ml less">−</button><output aria-live="polite"><b>{ml}</b> ml</output><button type="button" onClick={() => step(50)} aria-label="50 ml more">+</button></div>
      <div className="log-picks" role="group" aria-label="Amount">{[250, 500, 750, 1000].map((n) => <button key={n} type="button" aria-pressed={n === ml} onClick={() => setMl(n)}>{n === 1000 ? '1 L' : `${n} ml`}</button>)}</div>
      {note && <p className="log-note">{note}</p>}
      {why && <p role="alert" className="log-bad">{why}</p>}
    </Sheet>
  )
}

export function WeighSheet({ today, last, onClose }: { today: string; last: Weigh | null; onClose: () => void }) {
  const [text, setText] = useState(last ? String(last.kg) : ''), [state, setState] = useState<State>('idle'), [why, setWhy] = useState(''), [sure, setSure] = useState(false), busy = useRef(false)
  const kg = parseKg(text), far = kg !== null && last !== null && Math.abs(kg - last.kg) >= 5
  const step = (d: number) => { setSure(false); setText(String(+((parseKg(text) ?? last?.kg ?? 70) + d).toFixed(1))) }
  const log = async () => {
    if (kg === null || busy.current) return
    // a slipped digit would otherwise land in Google Health
    if (far && !sure) { setSure(true); return }
    busy.current = true; setState('busy'); setWhy('')
    const bad = await save('/api/weigh', { kg })
    if (bad) { busy.current = false; setWhy(bad); setState('idle'); return }
    setState('done'); window.setTimeout(() => { noteWeigh({ day: today, kg }); onClose() }, DONE_MS)
  }
  return (
    <Sheet title="Weigh-in" sub={last ? `Last time: ${last.kg} kg` : 'Once a week'} onClose={onClose} foot={
      <button type="button" className="sheet-go" disabled={kg === null || state !== 'idle'} onClick={() => void log()}>{state === 'busy' ? 'Saving…' : state === 'done' ? '✓ Saved' : sure && far ? `Yes, ${kg} kg` : kg === null ? 'Type your weight' : `Save ${kg} kg`}</button>
    }>
      <form className="log-num" onSubmit={(e) => { e.preventDefault(); void log() }}><button type="button" onClick={() => step(-0.1)} aria-label="0.1 kg less">−</button>
        <label><input autoFocus inputMode="decimal" enterKeyHint="done" aria-label="Weight in kilograms" value={text} placeholder="0" size={5} onFocus={(e) => e.currentTarget.select()} onChange={(e) => { setText(e.target.value); setSure(false) }} /> kg</label>
        <button type="button" onClick={() => step(0.1)} aria-label="0.1 kg more">+</button></form>
      {sure && far && <p role="alert" className="log-bad">{kg} kg is a long way from {last!.kg} kg. Is it right?</p>}
      {why && <p role="alert" className="log-bad">{why}</p>}
    </Sheet>
  )
}
