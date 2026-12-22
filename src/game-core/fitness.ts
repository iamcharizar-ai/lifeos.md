// Training rhythm (version 24): how steady the last two weeks have been, for the dials at the camp and Life OS's condition strip. Shared by both.
//
// A picture of consistency, nothing else: it is not fitness, it pays nothing, and nothing is lost when it falls. 60% this week, 40% the
// week before, so one day off moves it a little and a week away moves it gently. Three separate things, never added together:
//   Strength   workouts Strong logged (or the gym pillar done)
//   Endurance  cardio sessions recorded in Google Health. Steps never count toward it, and a walk recorded on purpose does not either
//   Movement   steps
import type { DayFacts } from './facts.ts'
import { STEPS_GOAL } from './rules.ts'

/** Sessions a week that keep each dial full. More than this adds nothing: there is no reason here to train on a rest day. */
export const STRENGTH_WEEK = 3
export const CARDIO_WEEK = 2
/** Minutes of recorded cardio that make a day a cardio day. */
export const CARDIO_DAY_MIN = 15
export type Rhythm = 'Building' | 'Steady' | 'Due' | 'Resting' | 'Returning' | 'No reading'
export interface Pace {
  share: number
  word: Rhythm
  /** sessions, or average steps, in the last seven days */
  week: number
  /** days since the last one; null when there has been none, or nothing has been read */
  since: number | null
}
export interface Rhythms { strength: Pace; endurance: Pace; movement: Pace }

/** Did cardio happen: yes, no, or not known (no reading that day, which is never a "no"). */
export const ranOn = (f: Pick<DayFacts, 'body'>): boolean | null => (typeof f.body?.cardioMin === 'number' ? f.body.cardioMin >= CARDIO_DAY_MIN : null)
const lifted = (f: DayFacts): boolean => (f.marks?.workouts ?? 0) > 0 || f.habits.some((h) => h.pillar && h.tag === 'fitness' && h.frac >= 1)

/** A dial of days on which something was done, at most one a day: one enormous session is still one. `days` ends today, oldest first. */
function paceOf(days: readonly (boolean | null)[], perWeek: number, dueAfter: number): Pace {
  const last = days.slice(-7), before = days.slice(-14, -7)
  const n = (d: readonly (boolean | null)[]) => d.filter((x) => x === true).length
  // a week with days that were never read is judged on the days that were
  const part = (d: readonly (boolean | null)[]): number | null => {
    const known = d.filter((x) => x !== null).length
    return known === 0 ? null : Math.min(1, n(d) / Math.max(1, Math.round((perWeek * known) / 7)))
  }
  const a = part(last), b = part(before), at = [...days].reverse().findIndex((x) => x === true), since = at < 0 ? null : at
  if (a === null && b === null) return { share: 0, word: 'No reading', week: 0, since: null }
  const share = 0.6 * (a ?? b!) + 0.4 * (b ?? a!)
  // back after a week or more away: said as a return, not as a hole
  const gap = since === null || since > 3 ? null : days.slice(0, days.length - since - 1).reverse().findIndex((x) => x === true)
  const away = since !== null && since <= 3 && gap !== null && gap >= 7
  const word: Rhythm = since === null || since > 7 ? 'Resting' : away ? 'Returning' : share >= 0.85 ? 'Steady' : since >= dueAfter ? 'Due' : 'Building'
  return { share, word, week: n(last), since }
}

export function rhythmOf(facts: readonly DayFacts[]): Rhythms {
  const recent = facts.slice(-28)
  const strength = paceOf(recent.map(lifted), STRENGTH_WEEK, 3)
  const endurance = paceOf(recent.map(ranOn), CARDIO_WEEK, 4)
  // a day with no reading is not a day of no steps; today counts only once it has passed the average
  const steps = (d: readonly DayFacts[]) => d.flatMap((f) => (typeof f.body?.steps === 'number' ? [f.body.steps] : []))
  const mean = (x: number[]) => (x.length ? x.reduce((s, y) => s + y, 0) / x.length : 0)
  const past = steps(facts.slice(-8, -1)), old = steps(facts.slice(-15, -8)), now = facts[facts.length - 1]?.body?.steps ?? 0
  const wk = Math.max(mean(past), past.length ? mean([...past.slice(1), now]) : now)
  const m = 0.6 * Math.min(1, wk / STEPS_GOAL) + 0.4 * Math.min(1, (old.length ? mean(old) : wk) / STEPS_GOAL)
  const movement: Pace = { share: past.length || now ? m : 0, week: Math.round(wk), word: !past.length && !now ? 'No reading' : m >= 0.85 ? 'Steady' : 'Building', since: null }
  return { strength, endurance, movement }
}
