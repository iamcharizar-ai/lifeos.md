// The weekly weigh-in card: tap, type the number, save. It goes to Google Health through /api/weigh.
import { useState } from 'react'
import { CATCH_UP_EVENT } from '../lib/cloudSync'
import { noteWeigh, parseKg, type Weigh } from '../lib/weighDay'

export function WeighCard({ today, last }: { today: string; last: Weigh | null }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const kg = parseKg(text)

  const save = async () => {
    if (kg === null || busy) return
    // a slipped digit would otherwise land in Google Health
    if (last && Math.abs(kg - last.kg) >= 5 && !window.confirm(`${kg} kg? Last time was ${last.kg} kg.`)) return
    setBusy(true)
    setNote('')
    try {
      const res = await fetch('/api/weigh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kg }), signal: AbortSignal.timeout(30_000) })
      const a = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string }
      if (!res.ok || !a.ok) return setNote(a.message ?? 'Not saved. Try again.')
      noteWeigh({ day: today, kg })
      window.dispatchEvent(new Event(CATCH_UP_EVENT))
    } catch {
      setNote('Not saved: no connection.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="neo-card bg-white px-3 py-3">
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center justify-between gap-3 text-left">
          <span>
            <span className="block text-base font-bold">⚖️ Weigh-in</span>
            <span className="block text-[11px] font-bold text-neo-gray-dark">{last ? `Last: ${last.kg} kg` : 'Once a week'}</span>
          </span>
          <span className="neo-button neo-card-yellow px-3 py-1 text-[11px] font-bold uppercase">Log</span>
        </button>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); void save() }} className="flex items-center gap-2">
          <input
            autoFocus
            inputMode="decimal"
            enterKeyHint="done"
            aria-label="Weight in kilograms"
            placeholder={last ? String(last.kg) : 'kg'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="num min-w-0 flex-1 border-2 border-black bg-white px-3 py-2 text-xl font-bold"
          />
          <span className="text-sm font-bold">kg</span>
          <button type="submit" disabled={kg === null || busy} className="neo-button neo-card-yellow px-3 py-2 text-[11px] font-bold uppercase disabled:opacity-40">
            {busy ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}
      {note && <p role="alert" className="mt-2 text-[11px] font-bold">{note}</p>}
    </div>
  )
}
