import { useRef, useState } from 'react'
import { headOf, keepLines, lineAt, moodOf, poolOf, readLines, useOwnLines, type Big } from '../lib/nudge'

/** Life OS speaking, above the day. It names what is next; a tap says something else. */
export function NudgeCard({ big, away, day }: { big: Big[]; away: number | null; day: string }) {
  const own = useOwnLines(), [turn, setTurn] = useState(0), hour = new Date().getHours(), mood = moodOf(big, away, hour), next = big.find((b) => !b.done)
  return (
    <button type="button" className={`nudge is-${mood}`} onClick={() => setTurn((t) => t + 1)} aria-label="Another line">
      <b>{headOf(mood, away, hour)}</b>
      <span>{lineAt(poolOf(mood, own), day, hour, turn)}</span>
      {mood !== 'done' && next && <em>Next: {next.name}</em>}
    </button>
  )
}

/** Lines of your own, from a file. They stay on this device. */
export function LoadReminders() {
  const file = useRef<HTMLInputElement>(null), own = useOwnLines(), [said, setSaid] = useState('')
  const read = async (f: File | undefined) => {
    if (!f) return
    let got = null
    try { got = f.size < 500_000 ? readLines(JSON.parse(await f.text())) : null } catch { /* said below */ }
    if (got) keepLines(got)
    setSaid(got ? `${Object.values(got).reduce((n, l) => n + l.length, 0)} lines of yours, kept on this device only.` : 'That file has no reminders in it.')
    if (file.current) file.current.value = ''
  }
  return (
    <>
      <input ref={file} type="file" accept=".json,application/json" hidden aria-label="Reminders file" onChange={(e) => void read(e.target.files?.[0])} />
      <button type="button" className="link-btn" onClick={() => file.current?.click()}>Open a reminders file</button>
      {own && <button type="button" className="link-btn" onClick={() => { keepLines(null); setSaid('Your lines are gone from this device.') }}>Remove my lines</button>}
      {said && <p role="status" className="nudge-said">{said}</p>}
    </>
  )
}
