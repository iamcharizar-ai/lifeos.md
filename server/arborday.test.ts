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
