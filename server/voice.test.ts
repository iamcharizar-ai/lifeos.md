// What Life OS notices and says, on made-up lives.
import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILT_IN, KINDS, fill, readLines, say } from '../src/lib/voice/lines.ts'
import { dayBack, moodOf, nextUp, presence, react, reactWater, speak, thoughtsOf, undone, type One, type World } from '../src/lib/voice/mind.ts'
import { paceOf } from '../src/lib/waterPace.ts'
const T = '2027-02-14' // a Sunday
/** water: so much drunk by now, the last of it then; up at eight, finished by midnight */
const wet = (clock: string, now: number, last?: string) => { const m = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)); return { water: { ...paceOf({ now, goal: 4000, at: m(clock), wake: 480, finish: 1440, ...(last ? { last: m(last) } : {}) }), id: 'water' } } }
const one = (id: string, tag: One['tag'], xp: number, block: One['block'], x: Partial<One> = {}): One => ({ id, name: id[0].toUpperCase() + id.slice(1), xp, tag, pillar: xp === 100, block, from: '2026-10-01', done: false, ...x })
const LIST = (): One[] => [one('gym', 'fitness', 100, 'gym'), one('arbor', 'arbor', 100, 'day'), one('code', 'code', 100, 'day'), one('guitar', 'guitar', 100, 'evening'), one('heart', 'cardio', 30, 'gym'), one('read', 'routine', 30, 'evening'),
  one('brush', 'routine', 3, 'morning'), one('bed', 'routine', 1, 'waking'), one('water', 'routine', 30, undefined, { band: true }), one('skin', 'routine', 3, 'evening'), one('sleep', 'sleep', 100, undefined, { band: true })]
/** ticks: habit -> the days ago it was done */
const days = (o: Record<string, number[]>) => { const t: Record<string, Record<string, string>> = {}; for (const [id, l] of Object.entries(o)) for (const n of l) (t[dayBack(T, n)] ??= {})[id] = 'x'; return t }
const to = (a: number, b = 1) => Array.from({ length: a - b + 1 }, (_, i) => b + i)
const W = (ticks: World['ticks'], clock = '14:00', done: string[] = [], x: Partial<World> = {}): World => ({ today: T, clock, late: false, ticks, list: LIST().map((o) => (done.includes(o.id) ? { ...o, done: true, at: `${T}T03:00:00` } : o)), ...x })
const keys = (w: World) => thoughtsOf(w).map((t) => t.key), brush = { brush: to(20), bed: to(20) }

test('a pillar let slide outweighs any number of chores, and the gym comes first among them', () => {
  const w = W(days({ ...brush, arbor: to(20, 4), gym: to(20, 4), code: to(20, 4), skin: to(20, 9) })), k = keys(w)
  assert.equal(k.filter((x) => x.startsWith('slip:'))[0], 'slip:gym'); assert.ok(k.indexOf('slip:code') < k.indexOf('slip:skin')); assert.equal(moodOf(w), 'harsh'); assert.equal(nextUp(w)!.id, 'gym')
  const t = thoughtsOf(w).find((x) => x.key === 'slip:gym')!; assert.equal(t.head, '3 days without Gym.'); assert.equal(t.target, 'gym')
})
test('fair: what the band fills in is never skipped, a day off is a day off, a new habit has no past, and a comeback begins a new count', () => {
  const w = W(days({ ...brush, gym: to(20, 2) })); assert.ok(!keys(w).some((k) => /water|sleep/.test(k))); assert.ok(!keys(w).includes('slip:gym'), 'one day off')
  const young = W(days(brush)); young.list = young.list.map((o) => (o.id === 'code' ? { ...o, from: dayBack(T, 1) } : o)); assert.ok(!keys(young).includes('slip:code'))
  // away for ten days, back for three: only the three count
  const back = W(days({ brush: [1, 2, 3, ...to(40, 14)], gym: to(40, 14) })); assert.deepEqual(presence(back), { gone: 0, since: dayBack(T, 3) }); assert.equal(thoughtsOf(back).find((t) => t.key === 'slip:gym')!.head, '3 days without Gym.')
  // the day somebody comes back
  const home = W(days({ brush: to(40, 7), gym: to(40, 7) }), '19:00'); assert.equal(thoughtsOf(home)[0].key, 'back'); assert.equal(moodOf(home), 'push'); assert.ok(!keys(home).some((k) => k.startsWith('slip')))
  assert.equal(presence(W({})).gone, 120); assert.ok(!keys(W({})).includes('back'), 'the very first day is not a return')
})
test('cardio is only missed on the days it is asked for', () => {
  const w = W(days({ ...brush, heart: [14] })); w.list = w.list.map((o) => (o.id === 'heart' ? { ...o, on: [1, 3, 5] } : o)); assert.equal(thoughtsOf(w).find((t) => t.key === 'slip:heart')!.head, 'Heart: missed 6 times running.')
  const kept = W(days({ ...brush, heart: [2] })); kept.list = kept.list.map((o) => (o.id === 'heart' ? { ...o, on: [1, 3, 5] } : o)); assert.ok(!keys(kept).includes('slip:heart'))
})
test('the tone follows the day: morning, a push, contempt, warmth, and bed after midnight whatever is undone', () => {
  const t = days({ ...brush, gym: to(20), arbor: to(20), code: to(20), guitar: to(20), heart: to(20), read: to(20) })
  assert.deepEqual(['07:30', '13:00', '19:00'].map((c) => moodOf(W(t, c))), ['morning', 'push', 'harsh']); assert.equal(moodOf(W(t, '19:00', ['arbor'])), 'good'); assert.equal(moodOf(W(t, '19:00', ['gym', 'heart'])), 'done'); assert.equal(moodOf(W(t, '19:00', ['gym', 'arbor', 'heart'])), 'done')
  assert.equal(moodOf(W(t, '04:10')), 'morning', 'up early, with the day begun'); for (const w of [W(t, '00:40', [], { late: true })]) { assert.equal(moodOf(w), 'night'); for (let i = 0; i < 12; i++) { const s = speak(w, null, i); assert.equal(s.target, undefined); assert.ok(BUILT_IN.night.includes(s.line)) } }
  assert.match(speak(W(t, '08:00'), null, 0).head, /^Morning\. 4 of 4 pillars/); assert.match(speak(W(t, '08:00'), { name: 'Kim' }, 0).head, /^Morning, Kim/)
  assert.equal(moodOf(W(days({ ...brush, gym: to(20, 5) }), '14:00', [], { night: { min: 250 } })), 'push', 'a short night takes the edge off')
})
test('done is calm: nothing pushes, and what is open is only mentioned', () => {
  const w = W(days({ ...brush, code: to(30, 6), read: to(30, 6) }), '20:00', ['gym', 'arbor']); assert.equal(moodOf(w), 'done'); assert.ok(keys(w).includes('open:code')); assert.ok(!keys(w).some((k) => /^(slip|left|evenings|worse|aim)/.test(k)))
  assert.ok(BUILT_IN.done.includes(speak(w, null, 0).line), 'praise first'); for (let i = 0; i < 30; i++) assert.equal(speak(w, null, i).mood, 'done')
})
test('it sees a chain worth keeping, a weekday that is always skipped, evenings that fall apart, and a better week', () => {
  assert.ok(keys(W(days({ ...brush, code: to(6) }))).includes('streak:code')); assert.match(thoughtsOf(W(days({ ...brush, code: to(6) }), '20:00')).find((t) => t.key === 'streak:code')!.head, /6 days, ending tonight/)
  const sundays = to(60).filter((n) => n % 7 !== 0); assert.equal(thoughtsOf(W(days({ ...brush, gym: sundays }))).find((t) => t.key === 'weekday:gym')!.head, 'You skip Gym on Sundays.')
  const eve = thoughtsOf(W(days(brush), '18:00')).find((t) => t.key === 'evenings')!; assert.equal(eve.head, 'Mornings 100%. Evenings 0%.'); assert.equal(eve.target, 'guitar')
  assert.ok(keys(W(days({ ...brush, gym: [1, 2, 3, 4, 5], code: [2, 4] }))).includes('better'))
})
test('water: silent over a pillar while on time, first when a bottle comes due, then back in line, and it never asks for what no longer fits', () => {
  const t = days({ ...brush, gym: to(20, 5), arbor: to(20), code: to(20), guitar: to(20) }), at = (c: string, now: number, last?: string, done: string[] = []) => W(t, c, done, wet(c, now, last)), th = (w: World) => thoughtsOf(w).find((x) => x.key.startsWith('water'))!
  const on = at('14:30', 1500, '13:50'); assert.notEqual(speak(on, null, 0).key, 'water'); assert.equal(th(on).head, 'Water: on pace. Next by 15:50.')
  const due = at('14:20', 1000, '11:50'); assert.equal(speak(due, null, 0).key, 'water:now'); assert.equal(speak(due, null, 0).target, 'water'); assert.match(speak(due, null, 0).head, /Drink one now/)
  const long = at('16:00', 1000, '11:00'); assert.equal(th(long).key, 'water'); assert.ok(th(long).weight >= 200); assert.equal(th(long).head, 'Water: 1 L behind. Drink one now.')
  assert.equal(th(at('22:30', 500, '12:00')).head, 'Water: 3.5 L left, 1 h 30 min to go.'); assert.ok(!thoughtsOf(at('20:00', 4000, '19:00')).some((x) => x.key.startsWith('water'))); assert.deepEqual(thoughtsOf(W(t, '00:40', [], { late: true, ...wet('14:00', 500) })).map((x) => x.key), ['night'])
  assert.ok(BUILT_IN.done.includes(speak(at('19:00', 500, '10:00', ['gym', 'arbor']), null, 0).line), 'praise still comes first')
  assert.match(reactWater(at('15:00', 1500, '15:00'), null)!.line, /^Next by 16:45\. /); assert.equal(reactWater(at('15:00', 1500, '15:00'), null)!.head, '1.5 L: on pace.'); assert.equal(reactWater(at('20:00', 4000, '20:00'), null)!.big, true); assert.equal(reactWater(W(t), null), null)
})
test('small things have their time: water, a task left lying, bed and tomorrow', () => {
  const x = { tasks: [{ id: 't:a', text: 'Post the form', days: 4 }], night: { tonight: '23:30' }, planned: false }
  const k = keys(W(days(brush), '21:30', [], { ...x, ...wet('21:30', 2000, '15:00') })); for (const y of ['water', 'task', 'bed', 'plan']) assert.ok(k.includes(y), y)
  assert.ok(keys(W(days(brush), '14:00', [], { aim: { name: 'Gym', have: 1, days: 3, left: 2 } })).includes('aim')); assert.ok(!keys(W(days(brush), '14:00', [], { aim: { name: 'Gym', have: 0, days: 5, left: 2 } })).includes('aim'), 'an aim that cannot be met any more is left alone')
})
test('it answers what is ticked: a comeback, a chain, a part of the day, the body, all pillars, a perfect day, and one taken back', () => {
  const t = days({ ...brush, gym: to(30, 6), code: to(4), arbor: to(2), guitar: to(2) }), r = (id: string, done: string[]) => react(W(t, '14:00', done), null, id)!
  assert.equal(r('gym', ['gym']).head, 'Gym. After 5 days.'); assert.equal(r('code', ['code']).head, 'Code: 5 days in a row.'); assert.equal(r('skin', ['skin', 'guitar', 'read']).head, 'Evening: all done.'); assert.equal(r('heart', ['gym', 'arbor', 'heart']).head, 'The body is done.')
  assert.equal(r('guitar', ['gym', 'arbor', 'code', 'guitar']).head, 'Every pillar.'); assert.equal(r('bed', LIST().map((o) => o.id)).head, 'Perfect day.'); assert.equal(r('brush', ['brush']).big, true, 'twenty-one days'); assert.equal(react(W(t), null, 'gym'), null); assert.ok(BUILT_IN.undo.includes(undone(W(t), null, 'gym')!.line))
})
test('whatever the life, there is something to say, whole, and a tap always moves on; the same moment says the same', () => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ids = LIST().map((o) => o.id)
  for (let i = 0; i < 400; i++) {
    const p = rnd(), t = days(Object.fromEntries(ids.map((id) => [id, to(60).filter(() => rnd() < p * rnd())]))), w = W(t, `${String(Math.floor(rnd() * 24)).padStart(2, '0')}:15`, ids.filter(() => rnd() < 0.3), { night: rnd() < 0.5 ? { min: Math.floor(rnd() * 500), score: Math.floor(rnd() * 100), tonight: '23:40' } : null, planned: rnd() < 0.5, ...wet(`${String(Math.floor(rnd() * 24)).padStart(2, '0')}:15`, Math.floor(rnd() * 4000)) })
    let was = ''
    for (let n = 0; n < 14; n++) { const x = speak(w, null, n), y = `${x.head}|${x.line}`; assert.ok(x.head && x.line && !/[{}]|undefined|NaN/.test(y), `${x.key} ${n} ${w.clock} ${y}`); assert.notEqual(y, was); assert.deepEqual(speak(w, null, n), x); was = y }
    for (const o of w.list.filter((q) => q.done)) { const r = react(w, null, o.id)!; assert.ok(r.head && r.line && !/[{}]|undefined|NaN/.test(r.head + r.line), r.head) }
  }
})
test('your own lines: any kind, filled with the day’s numbers, twice as likely; one that asks for what is not there is not said', () => {
  const own = readLines({ name: ' Kim ', slip: ['{habit}? {n} days, {name}.', 7], nonsense: ['x'], push: [] })!; assert.deepEqual(own, { name: 'Kim', slip: ['{habit}? {n} days, {name}.'] }); assert.equal(readLines({ nonsense: ['x'] }), null); assert.equal(readLines('x'), null)
  assert.equal(fill('{a} {b}', { a: 1 }), null); assert.ok(Array.from({ length: 60 }, (_, i) => say(own, ['slip'], { habit: 'Gym', n: 4 }, String(i))).includes('Gym? 4 days, Kim.')); assert.ok(!say(null, ['slip'], { habit: 'Brush', n: 4 }, 'q').includes('XP'))
  for (const k of KINDS) { assert.ok(BUILT_IN[k].length >= 3, k); assert.equal(new Set(BUILT_IN[k]).size, BUILT_IN[k].length, k) }
})
