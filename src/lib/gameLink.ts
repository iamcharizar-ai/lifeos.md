// What the game reads straight from the ledger, beyond habits and ticks: what
// the band measured (`vitals`, written by the Vitals sync), stones spent and
// partners chosen in the Pokedex (`item_use`), and each day's frozen habit
// list (`day_list`, written here once a day). Kept as the events
// themselves and folded by the shared core, so this app and the Pokedex read
// them the same way. Cached locally so the partner strip is right offline.
import { useSyncExternalStore } from 'react'
import { BODY_EVENT, LIST_EVENT, USE_EVENT, bodyOf, careOf, exerciseOf, listsOf, sleepOf, usesOf, type ExerciseDay, type GameEvent, type SleepNight } from '../game-core/events.ts'
import { bandFrom, type BodyFacts, type FactsInput } from '../game-core/facts.ts'
import { BOSS_DAY_EVENT, CARD_EVENT, bossOf, type BossInput } from '../game-core/boss.ts'
import { isOptIn } from '../game-core/journey.ts'
import { isChoice, playing, sealed } from '../game-core/adventure.ts'
import { inOrder } from '../game-core/order.ts'
import { SLEEP_HABIT } from '../game-core/rules.ts'
import { CARDIO_EVENT, CARDIO_GONE, CARDIO_ITEM, cardioDays } from '../game-core/cardio.ts'
import { DAY_START_EVENT } from '../game-core/day.ts'
import { strongMarks } from '../game-core/strong.ts'
import type { DayMarks } from '../game-core/facts.ts'
import { lastWeigh, type Weigh } from './weighDay.ts'

type Stored = GameEvent & { device?: string; inserted_at?: string }

export interface GameLink {
  body: Record<string, BodyFacts>
  /** day → the habit list as it stood that day */
  lists: Record<string, { id: string; tier: string }[]>
  /** day → how well each part of looking after yourself went, for the game's contests */
  care: ReturnType<typeof careOf>
  /** first day the band reported a sleep score; null = no band yet */
  band: string | null
  /** day → the night that ended on it, as the band reported it (bed and wake times, stages, score) */
  nights: Record<string, SleepNight>
  /** calendar dates started by hand ("Start my day"), when the band's reading had not come */
  started: string[]
  /** day → millilitres of water logged in Google Health. Mirrors the game’s hydration reading for the Water tile */
  water: Record<string, number>
  /** the latest weight the ledger holds. Read only here (the weekly weigh-in) */
  weigh: Weigh | null
  /** day → cardio done in Strong, and when: what ticks the plan's `cardio` item */
  cardio: ReturnType<typeof cardioDays>
  /** day → exercise recorded in Google Health, for the condition strip (the game reads the cardio minutes from `body`) */
  exercise: Record<string, ExerciseDay>
  /** what the game reads on that day, in the adventure that day belongs to (game-core/adventure.ts): what was done in another is not in it */
  game: (today: string) => GameRows
}
/** `uses`: items used and choices made; `boss`: the weekly boss's cards and progress; `marks`: day → what Strong logged; `journey`: the journey's first day */
export interface GameRows { id: string; uses: NonNullable<FactsInput['uses']>; boss: BossInput; marks: Record<string, DayMarks>; journey: string | null; save?: FactsInput['save'] }

const KEY = 'lifeos.gamelink.v1'
const listeners = new Set<() => void>()
// the day too: one sync writes a row for each day it read, at one time, and two days can say the very same thing
const keyOf = (e: Stored): string => `${e.device ?? ''}|${e.at}|${e.day}|${e.type}|${JSON.stringify(e.payload)}`
/** Everything in a `vitals` row that something here or in the game reads. A row holds only what changed, so any one of them may come alone. */
const READ = ['weightKg', 'sleepScore', 'steps', 'recovery', 'waterMl', 'foodLogged', 'cardioMin', 'cardioN', 'cardioM', 'cardioKinds', 'walkMin', 'mixedMin', 'unsortedMin', 'sleepMin', 'awakeMin', 'deepMin', 'remMin', 'lightMin', 'bed', 'wake']
// a vitals row matters here only when it carries something the game reads
const relevant = (e: Stored): boolean =>
  e.type === USE_EVENT || e.type === LIST_EVENT || e.type === DAY_START_EVENT || e.type === CARD_EVENT || e.type === BOSS_DAY_EVENT || e.type === CARDIO_EVENT || e.type === CARDIO_GONE ||
  // a workout from Strong (it carries the whole session as `gear`), and a deleted one
  (e.type === 'workout' && typeof e.payload?.gear === 'string') || e.type === 'workout_delete' || (e.type === BODY_EVENT && READ.some((k) => k in (e.payload ?? {})))

function load(): Stored[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Stored[]
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

/** day → water logged, oldest event first: a later reading replaces an earlier one, null takes it back (same rules as the game's bodyOf). */
function waterOf(sorted: Stored[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const e of sorted) {
    if (e.type !== BODY_EVENT) continue
    const v = e.payload?.waterMl
    if (typeof v === 'number' && Number.isFinite(v)) out[e.day] = v
    else if (v === null) delete out[e.day]
  }
  return out
}

let events: Stored[] = load()
const seen = new Set(events.map(keyOf))
/** The rows of the adventure `today` belongs to, folded once for each day asked for. */
const rowsOn = (rows: Stored[]): GameLink['game'] => {
  const known = new Map<string, GameRows>()
  return (today) => {
    let g = known.get(today)
    if (!g) {
      const p = playing(rows, today), sorted = inOrder(p.rows)
      g = { id: p.id, uses: usesOf(sorted), boss: bossOf(sorted), marks: strongMarks(sorted, p.journey), journey: p.journey, ...(p.save ? { save: p.save } : {}) }
      known.set(today, g)
    }
    return g
  }
}
/** An action to send from here (news told), sealed into the adventure being played as the Pokedex seals its own. */
export const sealUse = (today: string, payload: Record<string, string>): { uid: string; what: string } & Record<string, string> => sealed(state.game(today).id, USE_EVENT, payload as { uid: string; what: string }).payload as never
const derive = (): GameLink => {
  const sorted = inOrder(events)
  const body = bodyOf(sorted)
  return { weigh: lastWeigh(sorted), water: waterOf(sorted), exercise: exerciseOf(sorted), cardio: cardioDays(sorted), body, game: rowsOn(events), lists: listsOf(sorted), care: careOf(sorted), band: bandFrom({ habits: [], ticks: {}, today: '', body }), nights: sleepOf(sorted), started: [...new Set(sorted.filter((e) => e.type === DAY_START_EVENT).map((e) => e.day))] }
}
let state: GameLink = derive()

export const getGameLink = (): GameLink => state
export const useGameLink = (): GameLink =>
  useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, getGameLink)

/** Fold ledger events (remote or replayed at boot) in. Idempotent. */
export function applyGameEvents(fresh: Stored[]): void {
  const add = fresh.filter((e) => relevant(e) && !seen.has(keyOf(e)))
  // the same row again, now with the server's stamp: when the journey begins is read from it (journey.ts)
  const stamps = new Map(fresh.filter((e) => e.inserted_at && (isOptIn(e) || isChoice(e))).map((e) => [keyOf(e), e]))
  const stamped = events.some((e) => !e.inserted_at && stamps.has(keyOf(e)))
  if (!add.length && !stamped) return
  for (const e of add) seen.add(keyOf(e))
  events = [...(stamped ? events.map((e) => (e.inserted_at ? e : stamps.get(keyOf(e)) ?? e)) : events), ...add]
  state = derive()
  try {
    localStorage.setItem(KEY, JSON.stringify(events))
  } catch {
    /* quota: the ledger still has it */
  }
  listeners.forEach((l) => l())
}

/** The ticks with what Strong's cardio adds: the plan's `cardio` item, on each day a session was done. */
export function withCardio<T extends Record<string, Record<string, string>>>(ticks: T, cardio: GameLink['cardio']): T {
  const days = Object.entries(cardio)
  return days.length ? { ...ticks, ...Object.fromEntries(days.map(([d, c]) => [d, { ...ticks[d], [CARDIO_ITEM]: c.at }])) } : ticks
}

/** A sleep habit is filled by the band only on a morning it has a reading. (Since version 13 it is never ticked by hand: with no reading it waits.) */
export const sleepMeasured = (link: GameLink, habitId: string, day: string): boolean =>
  habitId === SLEEP_HABIT && typeof link.body[day]?.sleepScore === 'number'

export type SleepState = 'measured' | 'waiting' | 'off'
/** Last night, as the Sleep row should show it: measured, waiting for the reading, or no band in use. */
export const sleepState = (link: GameLink, day: string): SleepState =>
  typeof link.body[day]?.sleepScore === 'number' ? 'measured' : link.band !== null && day >= link.band ? 'waiting' : 'off'
