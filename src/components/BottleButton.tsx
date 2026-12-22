// One tap, one bottle: 500 ml to Google Health through /api/water.
import { useState } from 'react'
import { CATCH_UP_EVENT } from '../lib/cloudSync'
import { BOTTLE_ML } from '../lib/vitalHabits'

export function BottleButton() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'failed'>('idle')
  const [why, setWhy] = useState('')

  const log = async () => {
    setState('busy')
    let message = 'Not saved: no connection.'
    try {
      const res = await fetch('/api/water', { method: 'POST', signal: AbortSignal.timeout(45_000) })
      const a = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string }
      if (res.ok && a.ok) {
        window.dispatchEvent(new Event(CATCH_UP_EVENT))
        setState('done')
        // held a moment: a second tap straight after is nearly always a mis-tap
        window.setTimeout(() => setState('idle'), 3000)
        return
      }
      message = a.message ?? 'Not saved. Try again.'
    } catch {
      /* said below */
    }
    setWhy(message)
    setState('failed')
  }

  return (
    <button
      type="button"
      onClick={() => void log()}
      disabled={state === 'busy' || state === 'done'}
      title={state === 'failed' ? why : `Log one ${BOTTLE_ML} ml bottle`}
      className="neo-button relative z-10 shrink-0 bg-white px-2 py-1 text-[11px] font-bold text-black"
    >
      {state === 'busy' ? '…' : state === 'done' ? '✓ Logged' : state === 'failed' ? 'Retry' : `+${BOTTLE_ML} ml`}
      {state === 'failed' && <span role="alert" className="sr-only">{why}</span>}
    </button>
  )
}
