// The week looked back on, and the aim for the next, on made-up days.
import test from 'node:test'
import assert from 'node:assert/strict'
import { aimNow, aimText, readAim, reviewWeek, weekOf } from '../src/lib/weekReview.ts'
import { guitarCard } from '../src/lib/guitarDay.ts'
import { ITEMS } from '../src/woodshed-core/course.ts'
import { emptyShed, foldShed } from '../src/woodshed-core/model.ts'
import { addDays, type DayFacts } from '../src/game-core/facts.ts'
const M = '2026-12-14'
const day = (d: string, tags: string[], body?: DayFacts['body']): DayFacts => ({ day: d, habits: ['code', 'fitness', 'arbor'].map((t) => ({ id: t, name: t, tag: t as never, worth: 100, pillar: true, frac: tags.includes(t) ? 1 : 0, done: tags.includes(t) })), ...(body ? { body } : {}) })
test('the week looked back on is the one that ended, and on a Sunday the one ending', () => { assert.equal(reviewWeek('2026-12-20'), M); assert.equal(reviewWeek('2026-12-21'), M); assert.equal(reviewWeek('2026-12-26'), M); assert.equal(reviewWeek('2026-12-27'), '2026-12-21') })
test('days are counted as they were, and what was not read is said, not counted as nought', () => {
  const facts = Array.from({ length: 14 }, (_, i) => day(addDays(M, i - 7), i < 7 ? ['code', 'arbor'] : i < 9 ? ['code', 'arbor', 'fitness'] : ['code'], i === 8 ? { sleepScore: 80, steps: 6000 } : i === 9 ? { sleepScore: 70 } : undefined))
  const w = weekOf(facts, { [addDays(M, 1)]: { cardioMin: 30 } as never, [addDays(M, 2)]: { cardioMin: 0 } as never }, [{ day: addDays(M, 3), text: 'x', from: 'Arbor' }, { day: addDays(M, 9), text: 'later', from: 'Arbor' }], M, addDays(M, 8))
  assert.deepEqual(w.areas.map((a) => [a.area, a.days, a.before]), [['code', 7, 7], ['fitness', 2, 0], ['arbor', 2, 7], ['cardio', 1, 0]]); assert.equal(w.areas[3].read, 2)
  assert.deepEqual(w.sleep, { nights: 2, score: 75 }); assert.deepEqual(w.steps, { days: 1, mean: 6000 }); assert.deepEqual(w.gains.map((g) => g.text), ['x'])
  assert.deepEqual(w.suggest && [w.suggest.area, w.suggest.days], ['arbor', 3], 'one more day than last week, not back to the old number')
})
test('a week with nothing slipped suggests nothing', () => { const f = Array.from({ length: 14 }, (_, i) => day(addDays(M, i - 7), ['code'])); assert.equal(weekOf(f, {}, [], M, addDays(M, 7)).suggest, null) })
test('an aim survives the ledger, and anything else is no aim', () => { assert.deepEqual(readAim(aimText({ area: 'arbor', days: 3 })), { area: 'arbor', days: 3 }); for (const x of [undefined, '', 'arbor:9', 'nap:3', 'arbor']) assert.equal(readAim(x), null); assert.equal(aimNow({ area: 'code', days: 3 }, [day('2026-12-21', ['code']), day('2026-12-22', ['code']), day('2026-12-20', ['code'])], {}, '2026-12-22'), 2) })
test('guitar: what is next and where you stopped', () => {
  const [a, b] = ITEMS, log = { device: 't', at: '2026-12-21T10:00:00.000Z', day: '2026-12-21', type: 'guitar', payload: { itemId: a.id, done: true, feel: 1, bpm: 72 } }, s = foldShed(emptyShed(), [log])
  const c = guitarCard(s, [a.id, b.id], '2026-12-22'); assert.equal(c.title, a.name); assert.match(c.stopped!, /72 bpm, getting there, yesterday/); assert.equal(`${c.done}/${c.of}`, '0/2')
  assert.equal(guitarCard(foldShed(s, [{ ...log, day: '2026-12-22', at: '2026-12-22T10:00:00.000Z' }]), [a.id, b.id], '2026-12-22').title, b.name); assert.equal(guitarCard(emptyShed(), [], '2026-12-22').stopped, undefined)
})
