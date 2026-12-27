// Is the day's water on time, on made-up days.
import test from 'node:test'
import assert from 'node:assert/strict'
import { BOTTLE_ML } from '../src/lib/vitalHabits.ts'
import { HOURLY_MAX, amount, gap, hhmm, hoursOf, paceNote, paceOf, type PaceIn } from '../src/lib/waterPace.ts'
const M = (s: string): number => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)), T = '2027-02-14', back = (n: number) => new Date(Date.parse(`${T}T12:00:00Z`) - n * 864e5).toISOString().slice(0, 10)
// awake at 8, done by 24:00: eight bottles, one every two hours
const P = (at: string, now: number, last?: string, x: Partial<PaceIn> = {}) => paceOf({ now, goal: 4000, at: M(at), wake: 480, finish: 1440, ...(last ? { last: M(last) } : {}), ...x })

test('the finish is an hour before the bedtime of the last few nights, and never past midnight', () => {
  const nights = (bed: (n: number) => string, wake = '07:00') => Object.fromEntries([0, 1, 2, 3, 4].map((n) => [back(n), { bed: `x T${bed(n)}`, wake: `x T${wake}` }]))
  assert.deepEqual(hoursOf(nights(() => '22:30'), T), { bed: 1350, finish: 1290, wake: 420 }); assert.equal(hoursOf(nights(() => '00:30'), T).finish, 1410)
  assert.equal(hoursOf(nights(() => '03:10'), T).finish, 1440, 'a drink after midnight is the next day’s'); assert.equal(hoursOf(nights((n) => (n === 2 ? '05:15' : '23:00')), T).bed, 1380, 'one odd night changes nothing')
  assert.deepEqual(hoursOf({}, T), { bed: 1410, finish: 1350, wake: 450 }); assert.equal(hoursOf({ ...nights(() => '23:00'), [T]: { wake: 'x T09:20' } }, T).wake, 560, 'today’s own waking, once it is known')
  assert.equal(hoursOf({ [back(9)]: { bed: 'x T20:00' } }, T).bed, 1410, 'an old night is not a recent one')
})
test('ahead, on pace, behind', () => {
  assert.equal(P('08:00', 0).state, 'on'); assert.equal(P('09:59', 0).state, 'on'); assert.equal(hhmm(P('08:30', 0).next), '10:00')
  assert.equal(P('14:30', 1500, '13:50').state, 'on'); const b = P('14:30', 500, '09:00'); assert.equal(b.state, 'behind'); assert.equal(b.by, 1000)
  const a = P('10:30', 2000, '10:20'); assert.equal(a.state, 'ahead'); assert.equal(a.by, 1000); assert.equal(P('18:00', 4000, '17:00').state, 'done'); assert.equal(P('18:00', 4500, '17:00').state, 'done')
})
test('every drink moves the plan: early gives longer, late gives shorter', () => {
  assert.equal(hhmm(P('10:00', 500, '10:00').next), '12:00'); assert.equal(hhmm(P('08:10', 500, '08:10').next), '10:25', 'early'); assert.equal(hhmm(P('13:00', 500, '13:00').next), '14:30', 'late')
  const late = P('16:00', 1000, '11:00'); assert.equal(hhmm(late.next), '13:10'); assert.equal(late.late, 170); assert.equal(late.every, 95); assert.equal(paceNote(late), '1 L behind. One now, then one every 1 h 35 min, to finish by 00:00.')
  assert.equal(P('16:00', 1500, '16:00').late, 0, 'and once it is drunk nothing is late')
})
test('a drink in the small hours is not the start of the day; one before the usual waking is', () => {
  assert.equal(hhmm(P('08:30', 500, '00:40').next), '10:15'); assert.equal(P('08:30', 500, '00:40').state, 'on'); assert.equal(hhmm(P('07:00', 500, '07:00').next), '09:25')
})
test('what no longer fits is let go, and never is more than a safe hour asked for', () => {
  const p = P('22:00', 500, '12:00'); assert.equal(p.state, 'over'); assert.equal(p.late, 0); assert.match(paceNote(p), /^3\.5 L no longer fits safely/); assert.equal(P('23:50', 3500, '20:00').state, 'on', 'one last bottle is still one bottle')
  for (let at = 0; at < 1440; at += 5) for (let now = 0; now <= 4000; now += 250) for (const last of [undefined, 0, at, Math.floor(at / 2)]) for (const finish of [1200, 1330, 1440]) {
    const x = paceOf({ now, goal: 4000, at, wake: 480, finish, ...(last === undefined ? {} : { last }) })
    assert.ok([x.by, x.left, x.next, x.late, x.every].every((n) => Number.isFinite(n) && n >= 0)); assert.ok(x.next <= 1440 || last !== undefined && last > finish)
    if (!['over', 'done'].includes(x.state) && x.left > BOTTLE_ML) assert.ok(x.left / ((finish - at) / 60) <= HOURLY_MAX)
    if (x.state !== 'done') assert.ok(!/NaN|undefined|-\d/.test(paceNote(x)))
  }
})
test('in words', () => { assert.deepEqual([amount(500), amount(1000), amount(1250), gap(45), gap(60), gap(95), hhmm(1440)], ['500 ml', '1 L', '1.25 L', '45 min', '1 h', '1 h 35 min', '00:00']) })
