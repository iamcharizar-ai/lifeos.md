// The two kinds of ledger event the game reads directly, turned into what
// facts.ts takes. Pokedex and Life OS both call these, so the two apps cannot
// read the same event differently.
import { cardioDays } from './cardio.ts'
import { readCare, type CareDay } from './contest.ts'
import type { BodyFacts, ItemUse } from './facts.ts'
import type { Moment } from './fold.ts'
import { V17_START, isTag, type Tag } from './rules.ts'

export interface GameEvent {
  type: string
  day: string
  at: string
  payload: Record<string, unknown>
}

/** Written by the Vitals band sync, one row per day. */
export const BODY_EVENT = 'vitals'
/** Written by the Pokedex when something is chosen by hand (who is next, a branch, who leads, which form shows): `{ item, uid, what, to? }`. */
export const USE_EVENT = 'item_use'
/** Written by Life OS for today only: `{ habits: JSON [{ id, tier, tag }], care?: JSON { skin: 0-1, ... } }` (contest.ts), the list as it stood that day. See listsOf for which one stands. */
export const LIST_EVENT = 'day_list'

const BODY_FIELDS = ['sleepScore', 'steps', 'recovery', 'deepMin', 'waterMl', 'foodLogged', 'cardioMin'] as const

/** day → what the band measured. Pass events oldest first: a later reading replaces an earlier one, and null takes it back. */
export function bodyOf(events: GameEvent[]): Record<string, BodyFacts> {
  const out: Record<string, BodyFacts> = {}
  for (const ev of events) {
    if (ev.type !== BODY_EVENT) continue
    for (const k of BODY_FIELDS) {
      const v = ev.payload?.[k]
      if (typeof v === 'number' && Number.isFinite(v)) (out[ev.day] ??= {})[k] = v
      else if (v === null && out[ev.day]) delete out[ev.day][k]
    }
  }
  // cardio done in Strong: the larger of the two readings, never both (cardio.ts)
  for (const [day, c] of Object.entries(cardioDays(events))) (out[day] ??= {}).cardioMin = Math.max(out[day].cardioMin ?? 0, c.min)
  return out
}

/** One day's recorded exercise as the bridge wrote it, for showing. The game itself only reads the cardio minutes (see BodyFacts). */
export interface ExerciseDay { cardioMin?: number; cardioN?: number; cardioM?: number; /** a word each: "run cycle" */ cardioKinds?: string; walkMin?: number; mixedMin?: number; unsortedMin?: number }
/** day → recorded exercise, for days that were read. Pass events oldest first, as for bodyOf. */
export function exerciseOf(events: GameEvent[]): Record<string, ExerciseDay> {
  const out: Record<string, ExerciseDay> = {}
  for (const ev of events) {
    if (ev.type !== BODY_EVENT) continue
    for (const k of ['cardioMin', 'cardioN', 'cardioM', 'walkMin', 'mixedMin', 'unsortedMin', 'cardioKinds'] as const) {
      const v = ev.payload?.[k]
      if (k === 'cardioKinds' ? typeof v === 'string' && v : typeof v === 'number' && Number.isFinite(v)) (out[ev.day] ??= {})[k] = v as never
      else if (v === null && out[ev.day]) delete out[ev.day][k]
    }
  }
  for (const [day, c] of Object.entries(cardioDays(events))) {
    const d = (out[day] ??= {}), kinds = [...new Set([...(d.cardioKinds ?? '').split(' '), ...c.kinds])].filter(Boolean).join(' ')
    d.cardioMin = Math.max(d.cardioMin ?? 0, c.min); d.cardioN = Math.max(d.cardioN ?? 0, c.n); if (kinds) d.cardioKinds = kinds
  }
  return out
}

/** One night as the band reported it, for showing. The game itself only reads the score (see BodyFacts). */
export interface SleepNight {
  /** the morning it ended: the day it is filed under */
  day: string
  score?: number
  /** "YYYY-MM-DDTHH:MM", where you were */
  bed?: string
  wake?: string
  sleepMin?: number
  awakeMin?: number
  deepMin?: number
  remMin?: number
  lightMin?: number
}
const NIGHT_NUMBERS = ['sleepMin', 'awakeMin', 'deepMin', 'remMin', 'lightMin'] as const
const NIGHT_TEXT = ['bed', 'wake'] as const

/** day → the night that ended on it. Same rules as bodyOf: oldest first, a later reading replaces an earlier one, null takes it back. A day with nothing about sleep is absent. */
export function sleepOf(events: GameEvent[]): Record<string, SleepNight> {
  const out: Record<string, SleepNight> = {}
  for (const ev of events) {
    if (ev.type !== BODY_EVENT) continue
    const p = ev.payload ?? {}
    const set = (k: keyof SleepNight, v: unknown, ok: boolean) => {
      if (ok) (out[ev.day] ??= { day: ev.day } as SleepNight)[k as 'score'] = v as never
      else if (v === null && out[ev.day]) delete out[ev.day][k as 'score']
    }
    set('score', p.sleepScore, typeof p.sleepScore === 'number' && Number.isFinite(p.sleepScore))
    for (const k of NIGHT_NUMBERS) set(k, p[k], typeof p[k] === 'number' && Number.isFinite(p[k] as number))
    for (const k of NIGHT_TEXT) set(k, p[k], typeof p[k] === 'string' && (p[k] as string).length > 0)
  }
  for (const d of Object.keys(out)) if (Object.keys(out[d]).length <= 1) delete out[d]
  return out
}

/** Items used from the Bag, in the order they were used. */
export function usesOf(events: GameEvent[]): ItemUse[] {
  const out: ItemUse[] = []
  for (const ev of events)
    if (ev.type === USE_EVENT && typeof ev.payload?.uid === 'string' && typeof ev.payload?.what === 'string')
      out.push({ day: ev.day, item: typeof ev.payload.item === 'string' ? ev.payload.item : '', uid: ev.payload.uid, what: ev.payload.what, ...(typeof ev.payload.to === 'string' ? { to: ev.payload.to } : {}) })
  return out
}

/** day → how well each part of looking after yourself went. The last row of a day that says anything about it stands. Pass events oldest first. */
export function careOf(events: GameEvent[]): Record<string, CareDay> {
  const out: Record<string, CareDay> = {}
  for (const ev of events) if (ev.type === LIST_EVENT && ev.payload?.care !== undefined) { const c = readCare(ev.payload.care); if (c) out[ev.day] = c; else delete out[ev.day] }
  return out
}

export interface ListedHabit {
  id: string
  tier: string
  /** the habit's domain as it stood that day (version 4 lists carry it) */
  tag?: Tag
}

function parseList(raw: unknown): ListedHabit[] | null {
  try {
    const list = JSON.parse(String(raw)) as { id?: unknown; tier?: unknown; tag?: unknown }[]
    if (!Array.isArray(list)) return null
    return list
      .filter((h) => typeof h?.id === 'string' && typeof h?.tier === 'string')
      .map((h) => ({ id: h.id as string, tier: h.tier as string, ...(isTag(h.tag) ? { tag: h.tag } : {}) }))
  } catch {
    return null // a malformed list is no list: the day falls back to the library
  }
}

/**
 * day → that day's habit list. Pass events oldest first.
 *
 * Before version 4 the last list written for a day is the one that stands.
 * From version 4 a day's list can grow but not shrink: the first one stands,
 * a later one that day can only add habits (in the tier and domain they had
 * when they were added), and taking a habit off, moving it or changing its
 * tier waits for tomorrow. So a missed habit cannot be edited out of today.
 * A list written with `fix: true` is a deliberate correction and replaces the day's.
 */
export function listsOf(events: GameEvent[]): Record<string, ListedHabit[]> {
  const out: Record<string, ListedHabit[]> = {}
  for (const ev of events) {
    if (ev.type !== LIST_EVENT) continue
    const list = parseList(ev.payload?.habits)
    if (!list) continue
    const cur = out[ev.day]
    // version 17: the latest list written for a day stands, so a habit taken off in Life OS is off the game's day at once
    if (!cur || ev.payload?.fix === true || ev.day >= V17_START) out[ev.day] = list
    else {
      const have = new Set(cur.map((h) => h.id))
      for (const h of list) if (!have.has(h.id)) cur.push(h)
    }
  }
  return out
}

/** Would writing `list` for a day change what stands for it? Life OS asks before it writes, so an edit that cannot count is not sent over and over. */
export function listAdds(stands: ListedHabit[] | undefined, list: ListedHabit[], day = ''): boolean {
  if (!stands) return true
  // version 17: any difference counts (a habit taken off, or a tier or domain changed), not only one added
  if (day >= V17_START) {
    const key = (l: ListedHabit[]) => l.map((h) => `${h.id}|${h.tier}|${h.tag ?? ''}`).sort().join(',')
    return key(stands) !== key(list)
  }
  const have = new Set(stands.map((h) => h.id))
  return list.some((h) => !have.has(h.id))
}

// ── news told once, in whichever app told it first ──────────────────────────
// Pokedex and Life OS each say what just happened (a boss came or left, an egg hatched, a Pokemon was caught). Each kept its own
// list of what it had told, in its own browser, so the same news came twice, once in each. The ledger is shared, so the record
// of what has been told is a row in it: an `item_use` whose `what` is 'told' and whose `to` is the news keys, comma apart. The
// fold ignores it (it changes nothing in the game); both apps read it and skip what is already told, and write it when they tell.

/** The `what` of the item_use that records news as told. */
export const TOLD = 'told'

/** One piece of news, the same string in both apps: its day, its kind and whatever tells two of that kind apart. */
export function newsKey(m: Moment): string {
  const o = m as unknown as Record<string, unknown>
  return [m.day, m.kind, ...['form', 'uid', 'level', 'n', 'item', 'what', 'id', 'league', 'slot', 'week', 'rank', 'lap', 'tag', 'step', 'tier', 'facility', 'egg'].map((k) => (k in o && o[k] !== undefined ? String(o[k]) : ''))].join('|')
}

/** Every news key told so far, in either app. */
export function toldOf(uses: ItemUse[]): Set<string> {
  const out = new Set<string>()
  for (const u of uses) if (u.what === TOLD && u.to) for (const k of u.to.split(',')) if (k) out.add(k)
  return out
}

/** The payload that records `keys` as told (the ones already told are left out; null when nothing is left to write). */
export function toldPayload(keys: string[], told: Set<string>): { uid: string; what: string; to: string; n: string } | null {
  const fresh = [...new Set(keys)].filter((k) => !told.has(k))
  return fresh.length ? { uid: '', what: TOLD, to: fresh.join(','), n: Math.random().toString(36).slice(2, 10) } : null
}
