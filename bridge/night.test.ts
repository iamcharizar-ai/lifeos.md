import test from 'node:test'
import assert from 'node:assert/strict'
import { NIGHT_FROM, NIGHT_POINTS, nightOf, type NightLike } from './night.ts'
import { rowsToWrite } from './map.ts'
import { emptyVitals, sleepScoreOn } from './model.ts'
const D = (n: number) => new Date(Date.parse('2026-12-28T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const N = (bed: string, wake: string, sleepMin: number, o: NightLike = {}): NightLike => ({ bed, wake, sleepMin, awakeMin: 25, deepMin: Math.round(sleepMin * 0.2), remMin: Math.round(sleepMin * 0.22), ...o })
const week = (bed: string, wake: string, min: number) => Object.fromEntries([1, 2, 3, 4, 5].map((i) => [D(-i), N(bed, wake, min)])), on = (w: object, n: NightLike) => nightOf({ ...w, [D(0)]: n }, D(0))!
const got = (r: ReturnType<typeof on>, id: string) => { const p = r.parts.find((x) => x.id === id)!; return +(p.got / p.of).toFixed(2) }
test('the points make a hundred, and a night at good, steady hours has them all', () => {
  assert.equal(Object.values(NIGHT_POINTS).reduce((a, b) => a + b), 100); const r = on(week('T22:40', 'T06:40', 460), N('T22:35', 'T06:35', 460)); assert.equal(r.score, 100); assert.equal(r.why, 'A good night all round.'); assert.equal(r.tonight, '22:30')
})
test('the same length costs more the further it drifts from your nights and from the night itself', () => {
  const late = week('T01:15', 'T09:00', 450), s = (b: string, w: string) => on(late, N(b, w, 450)).score
  assert.ok(s('T01:15', 'T09:00') >= 85); assert.ok(s('T03:10', 'T11:00') <= 65); assert.ok(s('T06:00', 'T13:50') < 60); const run = [s('T01:15', 'T09:00'), s('T02:15', 'T10:00'), s('T03:15', 'T11:00'), s('T04:15', 'T12:00')]; assert.deepEqual(run, [...run].sort((a, b) => b - a), String(run))
})
test('going to bed earlier is never held against you while your nights run late; getting up at four is', () => {
  const late = week('T01:15', 'T09:00', 450), early = on(late, N('T22:45', 'T07:00', 470)); assert.equal(got(early, 'bed'), 1); assert.equal(got(early, 'wake'), 1); assert.ok(early.score > on(late, N('T01:15', 'T09:00', 450)).score)
  assert.equal(got(on(late, N('T23:50', 'T04:00', 240)), 'wake'), 0)
  // and it is the drift later that counts, when the usual is a good one
  const good = week('T22:45', 'T06:45', 460); assert.equal(got(on(good, N('T01:00', 'T08:50', 460)), 'bed'), 0); assert.ok(got(on(good, N('T20:20', 'T04:20', 460)), 'bed') < 0.3)
})
test('the first nights have no usual, and a phone’s bare estimate has no stages: neither counts for or against', () => {
  const r = nightOf({ [D(0)]: { bed: 'T23:30', wake: 'T07:30', sleepMin: 450 } }, D(0))!; assert.deepEqual(r.parts.map((p) => p.id), ['length', 'hours']); assert.equal(r.score, 100); assert.equal(nightOf({}, D(0)), null); assert.equal(nightOf({ [D(0)]: { sleepMin: 315 } }, D(0))!.score, 50)
})
test('it says what the night was, and moves tonight half an hour at a time', () => {
  const r = on(week('T01:30', 'T09:15', 440), N('T03:07', 'T12:17', 534)); assert.equal(r.why.startsWith('Mostly'), true); assert.match(r.parts.find((p) => p.id === 'bed')!.say, /^03:07, 1 h 37 min later than usual$/); assert.match(r.parts.find((p) => p.id === 'hours')!.say, /07:42; best is 01:00 to 03:30/); assert.equal(r.tonight, '00:45')
  assert.match(on({}, N('T01:00', 'T06:00', 280)).parts[0].say, /^4 h 40 min of 7 h 30 min$/)
})
test('nights before it began keep the old score, and one already scored is not scored again', () => {
  const old = '2026-12-23', n = N(`${old}T03:07`, `${old}T12:17`, 534), S = (day: string) => ({ days: { [day]: n }, at: {} }); assert.equal(sleepScoreOn(S(old), old), 100); assert.ok(sleepScoreOn(S(NIGHT_FROM), NIGHT_FROM)! < 90)
  const known = { ...emptyVitals(), days: { [NIGHT_FROM]: n } }; assert.deepEqual(rowsToWrite({ [NIGHT_FROM]: { ...n } }, known, { [NIGHT_FROM]: { sleepScore: 91 } }), {})
  assert.equal(typeof rowsToWrite({ [NIGHT_FROM]: { ...n, sleepMin: 500 } }, known, { [NIGHT_FROM]: { sleepScore: 91 } })[NIGHT_FROM].sleepScore, 'number', 'unless the night itself changed')
})
