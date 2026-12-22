// When the journey (version 24) begins, for this ledger. Pure.
//
// No date in the code decides it: one row in the shared ledger does, written when the player chooses to begin. Every app reads the same row, so every app
// agrees. Until there is one, and on every day before the one it opens, the game is folded exactly as it always was: badges won by work alone, their gems
// and coins, and everything bought with them stay.
//
// It opens on the morning after the row reached the server, never the same day: a day already begun is finished by the rules it began under. And only a row
// the server has stamped counts. One waiting in a phone that is offline could be days old by the time it arrives, and would reach back over days other
// devices had already played; from the server's stamp it can only reach forward. The first row stands; a second one changes nothing.
import { USE_EVENT } from './events.ts'
import { addDays } from './facts.ts'

/** An `item_use` row like any other action, so an app from before the journey reads it as nothing: `{ uid: '', what: 'journey', tz: 330, n }`. */
export const JOURNEY = 'journey'
export interface JourneyRow { type: string; day: string; id?: string; inserted_at?: string; payload?: Record<string, unknown> | null }

const DAY = /^\d{4}-\d{2}-\d{2}$/
export const isOptIn = (e: JourneyRow): boolean => e.type === USE_EVENT && e.payload?.what === JOURNEY
/** The payload for beginning now. `tz` is minutes east of Greenwich, so the server's stamp can be read as the player's own date. */
export const optIn = (now: Date): { uid: string; what: string; tz: number } => ({ uid: '', what: JOURNEY, tz: -now.getTimezoneOffset() })

/** The morning a choice opens: the one after the server took it, read as the player's own date. For a row that has a stamp. */
export function opensOn(e: JourneyRow): string {
  const tz = Number(e.payload?.tz), off = Number.isFinite(tz) ? Math.max(-840, Math.min(840, tz)) : 0
  const there = new Date(Date.parse(e.inserted_at!) + off * 60_000).toISOString().slice(0, 10)
  // a device whose clock runs ahead has already begun a later day; one that is far out is not believed
  return addDays(DAY.test(e.day) && e.day > there && e.day <= addDays(there, 1) ? e.day : there, 1)
}
/** The first day of the journey, or null while there is none (not chosen, or not yet on the server). */
export function journeyFrom(events: readonly JourneyRow[]): string | null {
  const rows = events.filter(isOptIn).map((e) => ({ e, at: Date.parse(e.inserted_at ?? '') })).filter((x) => Number.isFinite(x.at))
  if (!rows.length) return null
  rows.sort((a, b) => a.at - b.at || ((a.e.id ?? '') < (b.e.id ?? '') ? -1 : 1))
  return opensOn(rows[0].e)
}
/** Chosen, but the server has not stamped it yet. */
export const journeyWaiting = (events: readonly JourneyRow[]): boolean => journeyFrom(events) === null && events.some(isOptIn)
/** Mark the days of the journey. */
export const underway = <T extends { day: string }>(days: readonly T[], from: string | null | undefined): (T & { journey?: true })[] => (from ? days.map((d) => (d.day >= from ? { ...d, journey: true as const } : d)) : [...days])
