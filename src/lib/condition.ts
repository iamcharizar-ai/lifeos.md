// The physical condition strip, as plain data: three separate things (strength from Strong, endurance from cardio recorded in Google Health,
// movement from steps), how steady each has been, and when it last happened. The sums are the shared core's (game-core/fitness.ts), so the
// Pokedex's dials and these cannot disagree. It describes a rhythm; it is not a score of a body, and it never tells you to train.
import { addDays, type DayFacts } from '../game-core/facts.ts'
import type { ExerciseDay } from '../game-core/events.ts'
import { rhythmOf, type Pace } from '../game-core/fitness.ts'

export const KIND_NAME: Record<string, string> = { run: 'Run', cycle: 'Ride', swim: 'Swim', row: 'Row', machine: 'Cardio machine', ski: 'Ski', skip: 'Skipping', aerobic: 'Cardio', multi: 'Multisport', sport: 'Sport' }
export const kindsLine = (d: ExerciseDay): string => (d.cardioKinds ?? '').split(' ').filter(Boolean).map((k) => KIND_NAME[k] ?? 'Cardio').join(', ') || 'Cardio'

export interface Line { id: 'strength' | 'endurance' | 'movement'; name: string; word: string; /** the one fact worth saying */ say: string; /** the same, short enough for one line */ short: string; share: number }
export interface Condition {
  lines: Line[]
  /** recorded sessions of the last four weeks, newest first */
  sessions: { day: string; what: string; min: number; km?: number }[]
  /** what the exercise reading covers: days read of the last fourteen */
  read: number
  /** recorded under a name that says nothing, in the last week: minutes */
  unsorted: number
  mixed: number
}

const ago = (n: number | null): string => (n === null ? '' : n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`)
const short = (p: Pace): string => (p.word === 'No reading' ? 'no reading yet' : p.since === null ? 'resting' : `${p.word.toLowerCase()} · ${p.since > 1 ? `${p.since} days` : ago(p.since)}`)
const sessionsLine = (p: Pace, none: string): string => (p.word === 'No reading' ? 'Waiting for Google Health' : p.since === null ? none : `Last ${ago(p.since)}`)

export function conditionOf(facts: readonly DayFacts[], exercise: Record<string, ExerciseDay>, today: string): Condition {
  const r = rhythmOf(facts), steps = facts[facts.length - 1]?.body?.steps
  const days = (n: number) => Array.from({ length: n }, (_, i) => addDays(today, -i))
  const week = days(7).map((d) => exercise[d])
  return {
    lines: [
      { id: 'strength', name: 'Strength', word: r.strength.word, say: sessionsLine(r.strength, 'No session in four weeks'), short: short(r.strength), share: r.strength.share },
      { id: 'endurance', name: 'Endurance', word: r.endurance.word, say: sessionsLine(r.endurance, 'No cardio in four weeks'), short: short(r.endurance), share: r.endurance.share },
      { id: 'movement', name: 'Movement', word: r.movement.word, say: typeof steps === 'number' ? `${steps.toLocaleString('en-IN')} steps today` : 'Waiting for Google Health', short: typeof steps === 'number' ? `${steps.toLocaleString('en-IN')} steps` : 'no reading yet', share: r.movement.share },
    ],
    sessions: days(28).flatMap((d) => { const e = exercise[d]; return e?.cardioMin ? [{ day: d, what: kindsLine(e), min: e.cardioMin, ...(e.cardioM ? { km: Math.round(e.cardioM / 100) / 10 } : {}) }] : [] }),
    read: days(14).filter((d) => typeof exercise[d]?.cardioMin === 'number').length,
    unsorted: week.reduce((n, e) => n + (e?.unsortedMin ?? 0), 0),
    mixed: week.reduce((n, e) => n + (e?.mixedMin ?? 0), 0),
  }
}
