// The weekly weigh-in: a bar on the day it is due (lib/weighDay.ts). Tap it, type the number, save.
import { useState } from 'react'
import type { Weigh } from '../lib/weighDay'
import { WeighSheet } from './LogSheets'

export function WeighCard({ today, last }: { today: string; last: Weigh | null }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="due-bar neo-button">
        <span aria-hidden className="due-icon">⚖️</span>
        <span className="min-w-0 flex-1"><b>Weigh-in</b><small>{last ? `Last time ${last.kg} kg` : 'Once a week'}</small></span>
        <span aria-hidden className="due-go">›</span>
      </button>
      {open && <WeighSheet today={today} last={last} onClose={() => setOpen(false)} />}
    </>
  )
}
