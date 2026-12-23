// About how full the muscles are of creatine, from the days it was taken. An estimate, never a measurement: 3-5 g a day fills them in about four weeks
// (Hultman 1996: 3 g a day for 28 days ended where a loading week does), and 30 days after stopping nothing measurable was left of it. So each day taken
// fills a tenth of what is missing, and each day not taken loses a little of what is there. A miss never sets it back to nothing. Pure.
import type { Ticks } from './store.ts'
import { addDays } from '../game-core/facts.ts'

export const FILL = 0.1, DRAIN = 0.06, FULL = 0.95
/** Looked back this far: anything older has long gone. */
const FAR = 120
/** Which habit is creatine, and which one it was part of until `before` (its ticks up to then are counted). */
export interface Load { also?: string; before?: string }
export interface Creatine { /** 0-100, today's dose counted once it is ticked */ pct: number; /** the last eight weeks, oldest first */ days: { day: string; pct: number; took: boolean }[]; /** days since the last one, today not counted */ missed: number; /** days of taking it until full; 0 when it is */ left: number; ever: boolean }

export function creatineOf(id: string, load: Load, ticks: Ticks, today: string): Creatine {
  const took = (d: string) => Boolean(ticks[d]?.[id] || (load.also && load.before && d < load.before && ticks[d]?.[load.also]))
  let x = 0, missed = 0, ever = false; const all: Creatine['days'] = []
  for (let n = FAR; n >= 0; n--) {
    const day = addDays(today, -n), did = took(day)
    // today is not a day missed: it is not over
    if (did) { x += (1 - x) * FILL; missed = 0; ever = true } else if (n > 0) { x *= 1 - DRAIN; missed++ }
    all.push({ day, pct: Math.round(x * 100), took: did })
  }
  return { pct: Math.round(x * 100), days: all.slice(-56), missed: ever ? missed : 0, left: x >= FULL ? 0 : Math.ceil(Math.log((1 - FULL) / (1 - x)) / Math.log(1 - FILL)), ever }
}
export const creatineWord = (c: Creatine): string => (!c.ever ? 'Fills up over about four weeks' : c.left === 0 ? 'Muscles full' : `Muscles about ${c.pct}% full`)
