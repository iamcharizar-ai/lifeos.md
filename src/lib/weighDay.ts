// The weekly weigh-in. The card is due from Wednesday (midweek, clear of the weekend's food and salt) until a weight
// is in, from here or from anywhere else that writes to Google Health. Then it is gone until the next Wednesday.
import { useSyncExternalStore } from 'react'
import { MAX_KG, MIN_KG } from './weighLimits.ts'

export const WEIGH_WEEKDAY = 3 // Wednesday

/** The most recent weigh day on or before `today` (YYYY-MM-DD). */
export function weighAnchor(today: string): string {
  const d = new Date(today + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() - WEIGH_WEEKDAY + 7) % 7))
  return d.toISOString().slice(0, 10)
}

export interface Weigh {
  day: string
  kg: number
}

/** The latest believable weight among the ledger's `vitals` rows (oldest first). A scale read as someone steps off is not one. */
export function lastWeigh(sorted: { type: string; day: string; payload?: Record<string, unknown> | null }[]): Weigh | null {
  let best: Weigh | null = null
  for (const e of sorted) {
    const kg = e.payload?.weightKg
    if (e.type !== 'vitals' || typeof kg !== 'number' || kg < MIN_KG || kg > MAX_KG) continue
    if (!best || e.day >= best.day) best = { day: e.day, kg }
  }
  return best
}

export const weighDue = (today: string, last: Weigh | null): boolean => !last || last.day < weighAnchor(today)

/** "74,4" or "74.4" to kilograms; null when it is not a weight. */
export function parseKg(text: string): number | null {
  const t = text.trim().replace(',', '.')
  if (!/^\d{2,3}(\.\d{1,2})?$/.test(t)) return null
  const kg = Number(t)
  return kg >= MIN_KG && kg <= MAX_KG ? kg : null
}

// what was just saved here, so the card does not come back on a reload before the ledger has the row
const KEY = 'lifeos.weighed.v1'
const listeners = new Set<() => void>()
function load(): Weigh | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null') as Weigh | null
  } catch {
    return null
  }
}
let saved: Weigh | null = typeof localStorage === 'undefined' ? null : load()
export function noteWeigh(w: Weigh): void {
  saved = w
  localStorage.setItem(KEY, JSON.stringify(w))
  listeners.forEach((l) => l())
}
export const useSavedWeigh = (): Weigh | null =>
  useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => saved)
