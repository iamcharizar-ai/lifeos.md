// Follow the circle: it grows while you breathe in and shrinks while you breathe out, with a buzz at each turn so the eyes can close.
import { useEffect, useRef, useState } from 'react'
import type { Breath } from '../lib/routines/rules'

export function BreathPacer({ pace, onFull }: { pace: Breath; onFull: () => void }) {
  const [began, setBegan] = useState<number | null>(null), [now, setNow] = useState(0), [full, setFull] = useState(false)
  const total = pace.minutes * 60, cycle = pace.in + pace.out
  // the session ends on an out-breath, never half way through one
  const length = Math.ceil(total / cycle) * cycle
  const gone = began === null ? 0 : Math.max(0, (now - began) / 1000)
  const running = began !== null, inhaling = running && gone % cycle < pace.in
  const done = useRef(onFull)
  useEffect(() => { done.current = onFull })
  useEffect(() => {
    if (began === null) return
    const t = setInterval(() => {
      const at = Date.now()
      if ((at - began) / 1000 >= length) { setBegan(null); setFull(true); done.current(); try { navigator.vibrate?.([200, 100, 200]) } catch { /* none here */ } }
      else setNow(at)
    }, 100)
    // the screen stays on while it runs, where the phone allows it
    const lock = navigator.wakeLock?.request('screen').catch(() => null)
    return () => { clearInterval(t); void lock?.then((l) => l?.release().catch(() => {})) }
  }, [began, length])
  useEffect(() => { if (running) try { navigator.vibrate?.(inhaling ? 60 : [30, 60, 30]) } catch { /* none here */ } }, [running, inhaling])
  const left = Math.ceil(length - gone)
  return (
    <div className="pacer">
      <div className="pacer-ring" aria-live="polite">
        <i aria-hidden style={{ transform: `scale(${inhaling ? 1 : 0.62})`, transitionDuration: `${running ? (inhaling ? pace.in : pace.out) : 0.3}s` }} />
        <b>{running ? (inhaling ? 'Breathe in' : 'Breathe out') : full ? 'Done' : 'Ready'}</b>
      </div>
      <small>{running ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : `In ${pace.in} s · out ${pace.out} s · ${pace.minutes} min, through the nose`}</small>
      <button type="button" className={running ? 'sheet-go is-part' : 'sheet-go'} onClick={() => { setFull(false); setNow(Date.now()); setBegan(running ? null : Date.now()) }}>{running ? 'Stop' : full ? 'Again' : 'Start'}</button>
    </div>
  )
}
