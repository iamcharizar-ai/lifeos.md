// What Life OS says above the day, on made-up lines.
import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILT_IN, headOf, lineAt, moodOf, poolOf, readLines } from '../src/lib/nudge.ts'
const b = (gym: boolean, arbor: boolean, cardio: boolean) => [{ name: 'Gym', done: gym }, { name: 'Arbor', done: arbor }, { name: 'Cardio', done: cardio }]

test('it pushes only while nothing for the body is done, and is warm once the gym and one more are', () => {
  assert.equal(moodOf(b(false, false, false)), 'push'); assert.equal(moodOf(b(true, false, false)), 'good'); assert.equal(moodOf(b(false, true, true)), 'good'); assert.equal(moodOf(b(true, false, true)), 'done'); assert.equal(moodOf(b(true, true, true)), 'done')
  assert.equal(headOf('push', 1, 9), 'The day is still blank.'); assert.equal(headOf('push', null, 14), 'Your body is still waiting.')
})
test('it turns harsh only on slacking: two days off the gym, or the evening gone with nothing done', () => {
  const none = b(false, false, false)
  assert.equal(moodOf(none, 1, 10), 'push'); assert.equal(moodOf(none, 2, 10), 'harsh'); assert.equal(moodOf(none, null, 19), 'harsh'); assert.equal(moodOf(none, null, 2), 'harsh'); assert.equal(moodOf(b(true, false, false), 5, 22), 'good')
  assert.match(headOf('harsh', 3, 20), /3 days.*Pathetic/); assert.equal(headOf('harsh', null, 20), 'Is that all you have?')
})
test('a line stands for three hours, a tap moves on, and your own come twice as often', () => {
  const pool = poolOf('push', readLines({ push: ['mine one', 'mine two', 7, '  '] })); assert.equal(pool.filter((x) => x === 'mine one').length, 2); assert.equal(pool.length, 4 + BUILT_IN.push.length)
  assert.equal(lineAt(pool, '2027-01-05', 9, 0), lineAt(pool, '2027-01-05', 11, 0)); assert.notEqual(lineAt(pool, '2027-01-05', 9, 0), lineAt(pool, '2027-01-05', 9, 1)); assert.equal(lineAt([], '2027-01-05', 9, 0), '')
  assert.equal(readLines({ push: [] }), null); assert.equal(readLines('x'), null)
})
