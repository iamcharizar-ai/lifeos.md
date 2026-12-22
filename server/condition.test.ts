import assert from 'node:assert/strict'
import { test } from 'node:test'
import { conditionOf } from '../src/lib/condition.ts'
import { addDays, type DayFacts } from '../src/game-core/facts.ts'
import { bodyOf, exerciseOf, type GameEvent } from '../src/game-core/events.ts'

const T = '2026-12-22'
const row = (back: number, payload: Record<string, unknown>, at = '1'): GameEvent => ({ type: 'vitals', day: addDays(T, -back), at, payload })
const facts = (events: GameEvent[], gym: number[] = []): DayFacts[] => { const b = bodyOf(events); return Array.from({ length: 28 }, (_, i) => { const day = addDays(T, i - 27); return { day, habits: [], body: b[day], marks: gym.includes(27 - i) ? { workouts: 1 } : {} } }) }
const see = (events: GameEvent[], gym: number[] = []) => conditionOf(facts(events, gym), exerciseOf(events), T)

test('one run says when, what, how long and how far, and is not strength or steps', () => {
  const c = see([row(1, { steps: 4000, cardioMin: 32, cardioN: 1, cardioM: 5230, cardioKinds: 'run' }), row(0, { steps: 6420, cardioMin: 0 })])
  assert.deepEqual(c.sessions, [{ day: '2026-12-21', what: 'Run', min: 32, km: 5.2 }])
  assert.deepEqual(c.lines.map((l) => l.say), ['No session in four weeks', 'Last yesterday', '6,420 steps today'])
  assert.equal(c.read, 2)
})
test('a corrected and then a deleted session leave the strip as they leave Google Health', () => {
  const first = row(1, { cardioMin: 32, cardioN: 1, cardioM: 5230, cardioKinds: 'run' })
  const fixed = row(1, { cardioMin: 25, cardioKinds: 'cycle', cardioM: null }, '2')
  assert.deepEqual(see([first, fixed]).sessions, [{ day: '2026-12-21', what: 'Ride', min: 25 }])
  const gone = see([first, fixed, row(1, { cardioMin: 0, cardioN: null, cardioKinds: null }, '3')])
  assert.deepEqual([gone.sessions, gone.lines[1].say], [[], 'No cardio in four weeks'])
})
test('nothing read is said as waiting, not as a miss; big step days stay movement', () => {
  const c = see(Array.from({ length: 14 }, (_, i) => row(i, { steps: 16000 })), [0, 2, 4])
  assert.equal(c.lines[1].say, 'Waiting for Google Health')
  assert.equal(c.lines[1].word, 'No reading')
  assert.equal(c.lines[0].say, 'Last today')
  assert.equal(c.lines[2].word, 'Steady')
  assert.equal(c.read, 0)
})
test('unnamed and mixed sessions are told apart from both', () => {
  const c = see([row(2, { cardioMin: 0, unsortedMin: 30, mixedMin: 20 })])
  assert.deepEqual([c.unsorted, c.mixed, c.sessions.length], [30, 20, 0])
})
