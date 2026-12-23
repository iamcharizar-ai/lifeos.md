// The rules of what is due (src/lib/routines). Every plan here is made up.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays } from '../src/game-core/facts.ts'
import type { Ticks } from '../src/lib/store.ts'
import { answered, countKey, countNow, isDue, itemKey, itemsToday, nextDue, putOff, questions, settled, stageOf, stepKey, stepsToday, type Plan, type Rule } from '../src/lib/routines/rules.ts'
import { readPlan } from '../src/lib/routines/check.ts'

const SUN = '2026-12-27', on = (n: number): string => addDays(SUN, n) // n days after a Sunday
const plan = (more: Partial<Plan> = {}): Plan => ({ v: 1, from: SUN, routines: {}, items: [], marks: {}, ...more })
const ticked = (key: string, ...days: string[]): Ticks => Object.fromEntries(days.map((d) => [d, { [key]: `${d}T10:00:00Z` }]))
const merge = (...all: Ticks[]): Ticks => { const out: Ticks = {}; for (const t of all) for (const [d, x] of Object.entries(t)) out[d] = { ...out[d], ...x }; return out }
const due = (rule: Rule, ticks: Ticks, n: number, p = plan()): boolean => isDue(rule, 'k', p, ticks, on(n))

test('a breathing pacer is read whole or not at all', () => {
  const read = (pace: unknown) => readPlan({ v: 1, from: SUN, routines: { b: { steps: [{ id: 'p', text: 'Breathe', pace }] } }, items: [], marks: {} })?.routines.b.steps?.[0].pace
  assert.deepEqual(read({ in: 5.5, out: 5.5, minutes: 5 }), { in: 5.5, out: 5.5, minutes: 5 })
  assert.equal(read({ in: 0, out: 5, minutes: 5 }), undefined)
})

test('on a day of the week: missed, it waits, once, and then keeps to its day again', () => {
  const sundays: Rule = { k: 'days', on: [0] }
  assert.equal(due(sundays, {}, 0), true); assert.equal(due(sundays, {}, 3), true, 'still waiting on Wednesday')
  const late = ticked('k', on(3)); assert.equal(due(sundays, late, 4), false); assert.equal(due(sundays, late, 7), true, 'the next Sunday, not a week after Wednesday')
  assert.equal(due(sundays, ticked('k', on(0)), 6), false)
  assert.equal(due({ k: 'days', on: [6], carry: false }, {}, 6), true); assert.equal(due({ k: 'days', on: [6], carry: false }, {}, 7), false, 'gone when its day is')
  assert.equal(isDue({ k: 'days', on: [6] }, 'k', plan({ from: on(1) }), {}, on(3)), false, 'a day before the plan began is not owed')
})

test('so many days after the tick, not after the date', () => {
  const r: Rule = { k: 'gap', days: 14 }
  assert.equal(due(r, {}, 0), true); assert.equal(due(r, {}, 40), true, 'it stays until it is done')
  const t = ticked('k', on(5)); assert.equal(due(r, t, 18), false); assert.equal(due(r, t, 19), true)
  assert.equal(due({ k: 'gap', days: 365, first: on(20) }, {}, 19), false); assert.equal(due({ k: 'gap', days: 365, first: on(20) }, {}, 20), true)
  assert.equal(nextDue(r, 'k', plan(), t, on(6)), on(19)); assert.equal(nextDue(r, 'k', plan(), ticked('k', on(6)), on(6)), on(20), 'done today: the one after')
})

test('put off, it is quiet until then and comes back', () => {
  const r: Rule = { k: 'gap', days: 365 }, p = putOff(plan(), 'k', 30, on(2))
  assert.equal(isDue(r, 'k', p, {}, on(31)), false); assert.equal(isDue(r, 'k', p, {}, on(32)), true)
})

test('a course ends when every time is ticked, however many days were skipped', () => {
  const r: Rule = { k: 'course', times: 3, gap: 1 }
  assert.equal(due(r, ticked('k', on(0), on(9)), 30), true); assert.equal(due(r, ticked('k', on(0), on(9), on(30)), 31), false)
})

const stages: Rule = { k: 'stages', list: [{ name: 'two a week', gap: 3 }, { name: 'every other', gap: 2 }, { name: 'nightly', gap: 1 }], ask: { after: 28, text: 'More?', yes: 'Yes', no: 'Not yet', again: 7 }, back: 'Too much', slip: true }
const withStep = (marks: Plan['marks'] = {}): Plan => plan({ routines: { night: { steps: [{ id: 'gel', text: 'Gel', rule: stages }, { id: 'mask', text: 'Mask', unless: ['gel'] }, { id: 'cream', text: 'Cream' }] } }, marks })
const GEL = stepKey('night', 'gel'), named = (id: string) => (id === 'night' ? 'Night' : undefined)

test('a missed night moves to the next one and is never doubled', () => {
  const p = withStep(), t = ticked(GEL, on(0))
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => isDue(stages, GEL, p, t, on(n))), [false, false, true, true, true])
  assert.equal(isDue(stages, GEL, p, merge(t, ticked(GEL, on(5))), on(6)), false)
})

test('one takes the place of the other, and the row stays as it was once it is done', () => {
  const p = withStep(), ids = (t: Ticks, n: number) => stepsToday('night', p.routines.night.steps, p, t, on(n)).map((s) => s.id)
  assert.deepEqual(ids({}, 0), ['gel', 'cream']); assert.deepEqual(ids(ticked(GEL, on(0)), 0), ['gel', 'cream']); assert.deepEqual(ids(ticked(GEL, on(0)), 1), ['mask', 'cream'])
})

test('it asks before going on, only when it was really done, and a no asks again later', () => {
  const full = ticked(GEL, ...Array.from({ length: 10 }, (_, i) => on(i * 3))), p = withStep()
  assert.equal(questions(p, full, on(27), named).length, 0); const [q] = questions(p, full, on(28), named); assert.equal(q.to, 1)
  assert.equal(questions(p, ticked(GEL, on(0), on(27)), on(28), named).length, 0, 'four weeks of not doing it are not four weeks')
  assert.equal(questions(answered(p, q, false, on(28)), full, on(34), named).length, 0); assert.equal(questions(answered(p, q, false, on(28)), full, on(35), named).length, 1)
  const up = answered(p, q, true, on(28)); assert.equal(up.marks[GEL].stage, 1); assert.equal(questions(up, full, on(29), named).length, 0)
  assert.equal(questions(p, full, on(28), () => undefined).length, 0, 'nothing is asked about a habit that is gone')
})

test('a long break takes it back, and the next tick makes that stand', () => {
  const p = withStep({ [GEL]: { stage: 2, since: on(0) } }), r = stages as Extract<Rule, { k: 'stages' }>
  assert.deepEqual([13, 14, 28, 29].map((n) => stageOf(r, p.marks[GEL], on(0), on(n))), [2, 1, 1, 0])
  assert.deepEqual(settled(p, GEL, stages, ticked(GEL, on(0)), on(20)).marks[GEL], { stage: 1, since: on(20), askAt: undefined }); assert.equal(settled(p, GEL, stages, ticked(GEL, on(0)), on(5)), p)
})

test('wash days: the medicated one and the mask move to the next wash and stand in for the everyday ones', () => {
  const wash = [0, 3, 5] as const, p = plan({ routines: { bath: { steps: [
    { id: 'soap', text: 'Soap' }, { id: 'strong', text: 'Strong', on: [...wash], rule: { k: 'days', on: [0, 3] }, instead: 'mild' }, { id: 'mild', text: 'Mild', on: [...wash] }, { id: 'mask', text: 'Mask', on: [...wash], rule: { k: 'days', on: [0] }, instead: 'soft' }, { id: 'soft', text: 'Soft', on: [...wash] }] } } })
  const ids = (t: Ticks, n: number) => stepsToday('bath', p.routines.bath.steps, p, t, on(n)).map((s) => s.id).join(), k = (s: string) => stepKey('bath', s)
  assert.equal(ids({}, 0), 'soap,strong,mask'); assert.equal(ids({}, 1), 'soap', 'not a wash day')
  assert.equal(ids(merge(ticked(k('strong'), on(0)), ticked(k('mask'), on(0))), 3), 'soap,strong,soft')
  assert.equal(ids(ticked(k('strong'), on(0)), 3), 'soap,strong,mask', 'the mask missed on Sunday'); assert.equal(ids(merge(ticked(k('strong'), on(0), on(3)), ticked(k('mask'), on(0))), 5), 'soap,mild,soft')
  assert.equal(ids(merge(ticked(k('strong'), on(0)), ticked(k('mask'), on(0))), 5), 'soap,strong,soft', 'Wednesday missed: it is Friday’s')
})

test('items: how long one has waited, what turn it is, and what is not done after it', () => {
  const p = plan({ items: [{ id: 'shave', name: 'Shave', emoji: '🪒', tier: 'basic', rule: { k: 'days', on: [0] }, cycle: ['new blade', 'other side'] }], routines: { bath: { steps: [{ id: 'acid', text: 'Acid', notAfter: ['shave'] }, { id: 'rinse', text: 'Rinse' }] } } }), k = itemKey('shave')
  assert.equal(itemsToday(p, {}, on(0))[0].since, null); assert.equal(itemsToday(p, {}, on(2))[0].since, on(0)); assert.equal(itemsToday(p, ticked(k, on(0)), on(1)).length, 0)
  const now = itemsToday(p, ticked(k, on(0), on(7)), on(7))[0]; assert.equal(now.done, true); assert.equal(now.turn, 'other side'); assert.equal(itemsToday(p, ticked(k, on(0), on(7)), on(14))[0].turn, 'new blade')
  assert.deepEqual(stepsToday('bath', p.routines.bath.steps, p, ticked(k, on(0)), on(0)).map((s) => s.id), ['rinse'])
})

test('a number a week: two weeks kept bring it down, two over take it back, one changes nothing', () => {
  const c = { id: 'x', name: 'Count', steps: [4, 3, 2] }, p = plan({ counts: [c], from: '2026-12-28' }), M = '2026-12-28'
  const week = (w: number, n: number): Ticks => Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(M, w * 7 + (i % 7)), { [countKey('x', i)]: 'x' }])), at = (w: number, ...n: number[]) => countNow(c, p, merge(...n.map((k, i) => week(i, k))), addDays(M, w * 7)).most
  assert.equal(at(1, 9), 4, 'the week it began in is not judged'); assert.equal(at(3, 0, 4, 3), 3); assert.equal(at(4, 0, 4, 3, 7), 3); assert.equal(at(5, 0, 4, 3, 7, 7), 4); assert.equal(at(4, 0, 4, 7, 3), 4)
})

test('a plan is read, not trusted', () => {
  assert.equal(readPlan(null), null); assert.equal(readPlan({ v: 2, from: SUN }), null)
  const p = readPlan({ v: 1, from: SUN, routines: { a: { block: 'noon', steps: [{ id: 'ok', text: 'Ok' }, { id: 'ok', text: 'Twice' }, { id: 'bad', text: 'Bad', rule: { k: 'moon' } }, { text: 'no id' }] }, b: 4 }, items: [{ id: 'i', name: 'I', rule: { k: 'gap', days: 0 } }, { id: 'j', name: 'J', rule: { k: 'gap', days: 3, first: 'soon' } }], marks: { k: { stage: 1, since: 'x' } } })!
  assert.deepEqual(p, { v: 1, from: SUN, routines: { a: { steps: [{ id: 'ok', text: 'Ok' }] } }, items: [{ id: 'j', name: 'J', emoji: '⭐', tier: 'basic', rule: { k: 'gap', days: 3 } }], marks: { k: { stage: 1 } } })
  assert.deepEqual(readPlan(JSON.parse(JSON.stringify(withStep()))), withStep(), 'what is sound comes through whole')
})
