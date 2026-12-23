// Today's Arbor card and tick in Life OS, on made-up practice.
import test from 'node:test'
import assert from 'node:assert/strict'
import { arborCard, arborDone } from '../src/lib/arborDay.ts'
import { planFor } from '../src/arbor-core/coach.ts'
import { buildLesson } from '../src/arbor-core/lesson.ts'
import { emptyArbor, foldArbor, type LedgerEvent } from '../src/arbor-core/model.ts'
import { SKILLS } from '../src/arbor-core/skills.ts'
const D = '2026-12-22'
const ev = (type: string, day: string, payload: LedgerEvent['payload'], h = '09'): LedgerEvent => ({ device: 't', at: `${day}T${h}:00:00.000Z`, day, type, payload })
const goals = ev('arbor_goals', '2026-12-01', { ids: '["lsit","handstand"]', minutes: 20, place: 'home' })
const fold = (...l: LedgerEvent[]) => foldArbor(emptyArbor(), l)
test('the card names the lesson Arbor would open, and how far the goal is', () => {
  const s = fold(goals), { plan } = planFor(SKILLS, s, D), c = arborCard(s, plan, D), l = buildLesson(SKILLS, s, { day: D })!
  assert.equal(c.state, 'ready'); assert.equal(c.skill, l.focus); assert.match(c.line, new RegExp(`${l.minutes} min`)); assert.ok(c.steps && c.steps.met < c.steps.of); assert.deepEqual(plan.morning, [...new Set(l.parts.map((p) => p.skill).filter(Boolean))])
})
test('one finished lesson is the day, whatever was on the published list; taking it back is not', () => {
  const plan = { morning: ['pushup', 'situp', 'lsit', 'pancake'], gym: [] }, lesson = (done: boolean, h: string) => ev('lesson', D, { id: 'L', goal: 'lsit', focus: 'situp', minutes: 10, skills: '["situp"]', done }, h)
  assert.equal(arborDone(fold(goals, ev('skill', D, { skillId: 'situp', done: true })), plan, D), false)
  const s = fold(goals, lesson(true, '10')); assert.equal(arborDone(s, plan, D), true); assert.equal(arborCard(s, plan, D).state, 'done')
  assert.equal(arborDone(fold(goals, lesson(true, '10'), lesson(false, '11')), plan, D), false)
  assert.equal(arborDone(fold(...plan.morning.map((skillId) => ev('skill', D, { skillId, done: true }))), plan, D), true, 'the old way still counts')
})
test('no goals: it asks, and a day with nothing planned is not done', () => { const s = fold(); assert.equal(arborCard(s, { morning: [], gym: [] }, D).state, 'choose'); assert.equal(arborDone(s, { morning: [], gym: [] }, D), false) })
test('what last got better is said, and coming back is said instead', () => {
  const s = fold(goals, ev('skill', '2026-12-10', { skillId: 'situp', value: 20, kind: 'cur' }), ev('skill', '2026-12-19', { skillId: 'situp', value: 26, kind: 'cur' })); assert.match(arborCard(s, { morning: [], gym: [] }, D).gain!, /Sit-Up: 26 reps, 3 days ago/)
  assert.match(arborCard(fold(goals, ev('skill', '2026-10-10', { skillId: 'situp', value: 20, kind: 'cur' })), { morning: [], gym: [] }, D).gain!, /73 days away/)
})

import { foldTraining } from '../src/arbor-core/flex.ts'
import { guitarCard } from '../src/lib/guitarDay.ts'
import { planFor as sessionFor } from '../src/woodshed-core/coach.ts'
import { ITEMS } from '../src/woodshed-core/course.ts'
import { emptyShed } from '../src/woodshed-core/model.ts'
import { foldSeason, shortOf, todayIs } from '../src/woodshed-core/season.ts'
test('a flexibility day is named for what it is, by the tape and not in steps, and one lesson of it is the day', () => {
  const S = (...l: LedgerEvent[]) => foldTraining(emptyArbor(), l), g = ev('arbor_goals', '2026-12-01', { ids: '["lsit"]', flex: '["pancake"]', flexDays: 2, minutes: 20, place: 'home' }), pump = ev('workout', '2026-12-20', { type: 'Side Delts + Triceps', gear: '{"id":"w","exercises":[]}' }), cm = ev('range', '2026-12-10', { m: 'pancake-chest', side: '', cm: 31 })
  const s = S(g, pump, cm), { plan } = planFor(SKILLS, s, D), c = arborCard(s, plan, D); assert.equal(c.title, 'Pancake and pike'); assert.match(c.line, /^Flexibility · \d+ min · Breastbone 31 cm/); assert.equal(c.steps, undefined); assert.equal(buildLesson(SKILLS, s, { day: D })!.track, 'flex')
  const done = S(g, pump, cm, ev('lesson', D, { id: 'F', goal: 'pancake', focus: 'pancake', minutes: 14, skills: '["pancake"]' })); assert.equal(arborDone(done, plan, D), true); assert.match(arborCard(done, plan, D).line, /Measure again in/)
})
test('a short day of guitar is the day when its short list is played, and the whole session is when that was', () => {
  const s0 = foldSeason(emptyShed(), []), { plan } = sessionFor(ITEMS, s0, D), first = plan.slice(0, 1), rows = [ev('guitar_plan', D, { items: JSON.stringify(plan) }), ev('guitar_short', D, { items: JSON.stringify(first) }, '10'), ev('guitar', D, { itemId: first[0], done: true, feel: 2 }, '11')]
  const s = foldSeason(emptyShed(), rows), l = todayIs(s, plan, D), c = guitarCard(s, l, D); assert.deepEqual([c.done, c.of], [1, 1]); assert.equal(c.title, 'Session done'); assert.ok(shortOf(plan, s0).length >= 1); assert.equal(guitarCard(s, todayIs(foldSeason(emptyShed(), [rows[0], rows[2]]), plan, D), D).of, plan.length)
})
