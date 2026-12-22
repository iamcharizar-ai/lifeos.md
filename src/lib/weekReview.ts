// The week, looked back on: what happened by itself, what moved, and one thing to aim at next. Everything in it is worked out from
// what the apps already recorded. Two small rows are written, both by choice: a tick when the week is closed (`week-review`, filed under
// the week's Monday, as a month's review is under its first day) and the aim for the next one (a `metric` row on that week's Monday).
import type { DayFacts } from '../game-core/facts.ts'
import { addDays, mondayOf } from '../game-core/facts.ts'
import type { ExerciseDay } from '../game-core/events.ts'

export const WEEK_REVIEW_ID = 'week-review'
export const AIM_KEY = 'week-aim'
export type Area = 'code' | 'fitness' | 'arbor' | 'guitar' | 'cardio'
export const AREA_NAME: Record<Area, string> = { code: 'Code', fitness: 'Gym', arbor: 'Arbor', guitar: 'Guitar', cardio: 'Cardio' }
const AREAS: Area[] = ['code', 'fitness', 'arbor', 'guitar', 'cardio']

/** Something that got better, from whichever app noticed it. */
export interface Gain { day: string; text: string; from: string }
export interface AreaWeek { area: Area; days: number; before: number; /** days there was something to read, when that is not all of them */ read?: number }
export interface Week {
  monday: string
  /** days of it that have happened */
  days: number
  areas: AreaWeek[]
  /** nights and days read, with their averages; null where nothing was read */
  sleep: { nights: number; score: number } | null
  steps: { days: number; mean: number } | null
  gains: Gain[]
  suggest: { area: Area; days: number; why: string } | null
}

const did = (f: DayFacts | undefined, area: Area, x: ExerciseDay | undefined): boolean => (area === 'cardio' ? (x?.cardioMin ?? 0) > 0 : Boolean(f?.habits.some((h) => h.tag === area && h.pillar && h.frac >= 1)))

export function weekOf(facts: readonly DayFacts[], exercise: Record<string, ExerciseDay>, gains: readonly Gain[], monday: string, today: string): Week {
  const by = new Map(facts.map((f) => [f.day, f]))
  const span = (m: string) => Array.from({ length: 7 }, (_, i) => addDays(m, i)).filter((d) => d <= today)
  const now = span(monday), was = span(addDays(monday, -7))
  const count = (l: string[], a: Area) => l.filter((d) => did(by.get(d), a, exercise[d])).length
  const areas = AREAS.map((area): AreaWeek => {
    const read = area === 'cardio' ? now.filter((d) => typeof exercise[d]?.cardioMin === 'number').length : now.length
    return { area, days: count(now, area), before: count(was, area), ...(read < now.length ? { read } : {}) }
  })
    // what is not part of this life, or was never read, is not listed as a nought
    .filter((a) => a.days + a.before > 0 || (a.area !== 'cardio' && now.some((d) => by.get(d)?.habits.some((h) => h.tag === a.area && h.pillar))))
  const nights = now.map((d) => by.get(d)?.body?.sleepScore).filter((x): x is number => typeof x === 'number'), walks = now.filter((d) => d < today || now.length === 7).map((d) => by.get(d)?.body?.steps).filter((x): x is number => typeof x === 'number')
  const mean = (l: number[]) => Math.round(l.reduce((a, b) => a + b, 0) / l.length)
  // the thing that slipped most, and only by a day: an aim is meant to be met. Nothing slipped, nothing is suggested.
  const slid = areas.filter((a) => a.before > a.days && a.read === undefined).sort((a, b) => b.before - b.days - (a.before - a.days))[0]
  return {
    monday, days: now.length, areas,
    sleep: nights.length ? { nights: nights.length, score: mean(nights) } : null,
    steps: walks.length ? { days: walks.length, mean: mean(walks) } : null,
    gains: gains.filter((g) => g.day >= monday && g.day <= now[now.length - 1]).sort((a, b) => (a.day < b.day ? 1 : -1)),
    suggest: slid ? { area: slid.area, days: Math.min(6, slid.days + 1), why: `${slid.before} days the week before, ${slid.days} last week` } : null,
  }
}

/** The week to look back on today: the one that has just ended, or on a Sunday the one ending. It waits until it is closed, and only the newest ever waits. */
export const reviewWeek = (today: string): string => { const m = mondayOf(today); return addDays(m, 6) === today ? m : addDays(m, -7) }

export interface Aim { area: Area; days: number }
export const aimText = (a: Aim): string => `${a.area}:${a.days}`
export function readAim(raw: string | undefined): Aim | null {
  const m = /^(code|fitness|arbor|guitar|cardio):([1-7])$/.exec(raw ?? '')
  return m ? { area: m[1] as Area, days: Number(m[2]) } : null
}
/** How far this week's aim is. */
export function aimNow(aim: Aim, facts: readonly DayFacts[], exercise: Record<string, ExerciseDay>, today: string): number {
  const m = mondayOf(today), by = new Map(facts.map((f) => [f.day, f]))
  return Array.from({ length: 7 }, (_, i) => addDays(m, i)).filter((d) => d <= today && did(by.get(d), aim.area, exercise[d])).length
}
