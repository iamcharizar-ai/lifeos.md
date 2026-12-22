// What a sync writes. The Google Health CLI gives raw readings; the game reads
// the numbers made from them (a night's sleep score, a morning's recovery), so
// they are worked out here, once, with the weeks already in the ledger for
// company (steadiness and recovery compare a night against the ones before it).
// A day whose numbers are the same as the ledger's writes nothing, so running
// it every morning, or twice, costs nothing.
import { createHash } from 'node:crypto'
import type { Span } from './cardio.ts'
import { SOURCES } from './health.ts'
import { NIGHT, rowsToWrite, toVitals, type DayPayload, type Kind, type SimpleSet } from './map.ts'
import { addDays, emptyVitals, foldVitals, type LedgerEvent, type VitalsState } from './model.ts'

/** Recovery and steadiness look at the weeks before a day, so a sync reads this many days of the ledger from before its first day. */
export const LOOK_BACK = 35
export const DEVICE = 'health-sync'

/**
 * What the read covered, and when Strong's own workouts were (cardio.ts).
 *   whole  the daily logs whose answer is known to be every day there is (the server's reads): in those, a day left out has nothing logged
 *   began  when the read began (ISO). What the ledger says since then was asked of Google later than this was, so it is the newer word
 */
export interface ReadContext { from: string; to: string; strong?: readonly Span[]; whole?: readonly Kind[]; began?: string }

const EXERCISE = ['cardioMin', 'cardioN', 'cardioM', 'cardioKinds', 'walkMin', 'mixedMin', 'unsortedMin'] as const
/**
 * Every day the read covered is worked out again whole, so a session corrected, moved or deleted in Google Health takes its minutes with it.
 * A day with no session is a measured 0 only when something shows the band was heard from that day (it has steps), or when a session was
 * there before. Otherwise nothing is written: "not synced yet" must never read as "did nothing".
 *
 * Taking a session away needs more than one silent answer. Google leaves an empty list out of its reply altogether, so "deleted" and "not there just
 * now" look the same. A day with fewer sessions than the ledger holds is only marked (`exerciseGone`), and its minutes go when a read GONE_MS later still
 * does not have them. If the session is back, the mark goes instead. A list with a session nobody could read says nothing about what is missing.
 */
export const GONE_MS = 6 * 3_600_000
const OTHER = ['walkMin', 'mixedMin', 'unsortedMin'] as const
function settleExercise(fresh: Record<string, DayPayload>, known: VitalsState, c: ReadContext, at: string, unread: boolean): void {
  for (let day = c.from; day <= c.to; day = addDays(day, 1)) {
    const now = (fresh[day] ?? {}) as Record<string, unknown>, was = (known.days[day] ?? {}) as Record<string, unknown>
    const heard = EXERCISE.some((k) => was[k] !== undefined || now[k] !== undefined) || (now.steps ?? was.steps) !== undefined
    if (!heard) continue
    const count = (d: Record<string, unknown>) => Number(d.cardioN ?? (Number(d.cardioMin) > 0 ? 1 : 0))
    const lost = count(now) < count(was) || OTHER.some((k) => Number(was[k]) > 0 && now[k] === undefined)
    const since = Date.parse(String(was.exerciseGone ?? ''))
    if (lost && (unread || !(Date.parse(at) - since >= GONE_MS))) {
      for (const k of EXERCISE) delete now[k]
      if (!unread && !Number.isFinite(since)) now.exerciseGone = `${at.slice(0, 13)}:00:00.000Z` // to the hour, so two syncs at once write one row
      if (Object.keys(now).length) fresh[day] = now as DayPayload
      else delete fresh[day]
      continue
    }
    if (was.exerciseGone !== undefined) now.exerciseGone = null
    const settled: Record<string, unknown> = { ...now, cardioMin: now.cardioMin ?? 0 }
    // null takes back what an earlier read said and this one no longer does
    for (const k of EXERCISE) if (settled[k] === undefined && was[k] !== undefined) settled[k] = null
    fresh[day] = settled as DayPayload
  }
}

/**
 * Water and food are typed in, and can be taken out again. A day with nothing logged is left out of Google's answer, as one that has not come yet is, so
 * this waits for a second look the same way: marked first, and a measured 0 when a read GONE_MS later still has nothing. Less than before is simply less.
 */
const LOGS = [['hydration', 'waterMl', 'waterGone'], ['nutrition', 'foodLogged', 'foodGone']] as const
function settleLogs(read: SimpleSet, fresh: Record<string, DayPayload>, known: VitalsState, c: ReadContext, at: string): void {
  for (const [kind, field, mark] of LOGS) {
    if (!read[kind] || !c.whole?.includes(kind)) continue
    const cap = SOURCES[kind].maxDays, floor = cap ? addDays(c.to, 1 - cap) : c.from
    for (let day = floor > c.from ? floor : c.from; day <= c.to; day = addDays(day, 1)) {
      const was = known.days[day], now = fresh[day]?.[field], since = Date.parse(String(was?.[mark] ?? ''))
      const put = (p: Record<string, unknown>) => { fresh[day] = { ...fresh[day], ...p } as DayPayload }
      if (now !== undefined) { if (was?.[mark] !== undefined) put({ [mark]: null }) }
      else if (!(Number(was?.[field]) > 0)) continue
      else if (Date.parse(at) - since >= GONE_MS) put({ [field]: 0, [mark]: null })
      else if (!Number.isFinite(since)) put({ [mark]: `${at.slice(0, 13)}:00:00.000Z` })
    }
  }
}
/** A night read again is that night whole: a stage or a time awake it no longer has goes with the old one. */
function settleNights(fresh: Record<string, DayPayload>, known: VitalsState): void {
  for (const [day, p] of Object.entries(fresh)) if (p.sleepMin !== undefined) for (const k of NIGHT) if (p[k] === undefined && known.days[day]?.[k] !== undefined) (p as Record<string, unknown>)[k] = null
}
/**
 * Two syncs overlap all the time (a push while the app is open), and the slower answer can be the older one. What another sync wrote since this one asked is
 * left alone: whole for a night or a day's exercise, so that two answers are never mixed.
 */
function yieldToNewer(fresh: Record<string, DayPayload>, known: VitalsState, began: string): void {
  for (const [day, p] of Object.entries(fresh)) {
    const newer = (k: string) => (known.at[day]?.[k] ?? '') > began, out = p as Record<string, unknown>
    for (const group of [NIGHT, [...EXERCISE, 'exerciseGone']] as readonly (readonly string[])[]) if (group.some(newer)) for (const k of group) delete out[k]
    for (const k of Object.keys(out)) if (newer(k)) delete out[k]
    if (!Object.keys(out).length) delete fresh[day]
  }
}

/** The `vitals` events to write, oldest day first. `known` is the ledger's own `vitals` events from LOOK_BACK days before the first day read. */
export function planWrites(read: SimpleSet, known: LedgerEvent[], at: string, ctx?: ReadContext): LedgerEvent[] {
  const fresh = toVitals(read, ctx?.strong)
  const state = foldVitals(emptyVitals(), known)
  // only a read that succeeded settles anything: a refused or half-read list leaves every day as it was
  if (read.exercise && ctx) settleExercise(fresh, state, ctx, at, Boolean(read.exercise.unread))
  if (ctx) settleLogs(read, fresh, state, ctx, at)
  settleNights(fresh, state)
  if (ctx?.began) yieldToNewer(fresh, state, ctx.began)
  const scores: Record<string, { sleepScore?: number; recovery?: number }> = {}
  for (const r of known) for (const k of ['sleepScore', 'recovery'] as const) if (typeof r.payload?.[k] === 'number') (scores[r.day] ??= {})[k] = r.payload[k] as number
  const out = rowsToWrite(fresh, state, scores)
  const newest: Record<string, string> = {}
  for (const r of known) if (r.at > (newest[r.day] ?? '')) newest[r.day] = r.at
  return Object.entries(out)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, payload]) => ({ id: rowId(day, payload, newest[day] ?? ''), device: DEVICE, at, day, type: 'vitals', payload: payload as LedgerEvent['payload'] }))
}

/**
 * A row's id, made from what it says and what the ledger held for its day when it was planned. Two syncs that
 * run at once (Google sends steps, distance and calories as separate notifications, seconds apart) read the
 * same ledger and plan the same row, so they make the same id and the ledger keeps one (written with
 * on_conflict=id, ignore-duplicates). A later sync that writes the same numbers again, after something else
 * changed them in between, sees a newer row for the day and so makes a new id: that write still lands.
 */
export function rowId(day: string, payload: object, newestKnown: string): string {
  const keys = Object.keys(payload).sort()
  const h = createHash('sha256').update(JSON.stringify(['vitals', day, newestKnown, keys.map((k) => [k, (payload as Record<string, unknown>)[k]])])).digest('hex')
  // shaped as a version-5-style UUID, which is what the column takes
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h[16], 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`
}

/** How the planned rows are sent: a row already there (same id) is skipped, not an error. */
export const WRITE_PATH = 'events?on_conflict=id'
export const WRITE_PREFER = 'resolution=ignore-duplicates,return=minimal'
