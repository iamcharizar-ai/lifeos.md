// Cardio from Google Health, offline: every record here is made up.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { NAMED_TYPES, distinct, exerciseDays, sessionOf, sortOf, strongSpans, type Session } from './cardio.ts'
import { readHealth, requestFor, simplify, type FetchLike } from './health.ts'
import { exerciseBody } from './exercise.ts'
import { planWrites } from './plan.ts'
import { emptyVitals, foldVitals, type LedgerEvent } from './model.ts'

const IST = '19800s', D = '2026-12-20'
const civil = (iso: string) => ({ date: { year: +iso.slice(0, 4), month: +iso.slice(5, 7), day: +iso.slice(8, 10) }, time: { hours: +iso.slice(11, 13), minutes: +iso.slice(14, 16) } })
/** A record as the API sends it, begun at a wall-clock time in India. */
const rec = (type: string, at: string, minutes: number, o: { id?: string; active?: number; km?: number; notes?: string; method?: string; updated?: string; civil?: boolean; offset?: string } = {}) => {
  const off = o.offset ?? IST, start = Date.parse(at + ':00Z') - parseInt(off) * 1000, end = start + minutes * 60_000
  return {
    name: `users/me/dataTypes/exercise/dataPoints/${o.id ?? `${type}-${at}`}`,
    dataSource: { recordingMethod: o.method ?? 'ACTIVELY_MEASURED', platform: 'FITBIT' },
    exercise: {
      exerciseType: type, displayName: type, activeDuration: `${(o.active ?? minutes) * 60}s`, updateTime: o.updated ?? '2026-12-20T20:00:00Z', ...(o.notes ? { notes: o.notes } : {}),
      interval: { startTime: new Date(start).toISOString(), startUtcOffset: off, endTime: new Date(end).toISOString(), endUtcOffset: off, ...(o.civil === false ? {} : { civilStartTime: civil(at), civilEndTime: civil(at) }) },
      metricsSummary: { averageHeartRateBeatsPerMinute: '151', caloriesKcal: 300, ...(o.km ? { distanceMillimeters: o.km * 1e6 } : {}) },
    },
  }
}
const read = (...r: unknown[]) => simplify('exercise', { dataPoints: r })
const S = (...r: unknown[]): Session[] => read(...r)!.dataPoints as unknown as Session[]
const days = (...r: unknown[]) => exerciseDays(S(...r))
const plan = (r: unknown[], known: LedgerEvent[] = [], o: { from?: string; to?: string; steps?: Record<string, number>; strong?: { start: number; end: number }[]; at?: string } = {}) =>
  planWrites({ exercise: read(...r), ...(o.steps ? { steps: { dataPoints: Object.entries(o.steps).map(([date, countSum]) => ({ date, countSum })) } } : {}) }, known, o.at ?? '2026-12-20T21:00:00.000Z', { from: o.from ?? D, to: o.to ?? D, strong: o.strong })
const state = (...rows: LedgerEvent[][]) => foldVitals(emptyVitals(), rows.flat()).days

test('every type named here is one the API has, and one it does not know is never guessed at', () => {
  const api = new Set((JSON.parse(fs.readFileSync(new URL('./exercise-types.json', import.meta.url), 'utf8')) as { types: string[] }).types)
  assert.deepEqual(NAMED_TYPES.filter((t) => !api.has(t)), [])
  assert.equal(new Set(NAMED_TYPES).size, NAMED_TYPES.length, 'each belongs to one kind')
  for (const [t, s] of [['RUNNING', 'cardio'], ['STATIONARY_BIKE', 'cardio'], ['SWIMMING_POOL', 'cardio'], ['ROWING_MACHINE', 'cardio'], ['ELLIPTICAL', 'cardio'], ['WALKING', 'walk'], ['STRENGTH_TRAINING', 'strength'], ['CIRCUIT_TRAINING', 'mixed'], ['WORKOUT', 'unsorted'], ['OTHER', 'unsorted'], ['SOMETHING_NEW_IN_2027', 'unsorted'], ['SAUNA', 'none']]) assert.equal(sortOf(t), s, t)
})

test('the request: civil start time, closed-open, 25 to a page', () => {
  const q = new URL(requestFor('exercise', '2026-12-19', D, 'p2').url)
  assert.match(q.pathname, /dataTypes\/exercise\/dataPoints$/)
  assert.equal(q.searchParams.get('filter'), 'exercise.interval.civil_start_time >= "2026-12-19" AND exercise.interval.civil_start_time < "2026-12-21"')
  assert.equal(q.searchParams.get('pageSize'), '25')
  assert.equal(q.searchParams.get('pageToken'), 'p2')
})

test('a run is one cardio session: active minutes, distance and what it was, and nothing private', () => {
  const s = S(rec('RUNNING', `${D}T07:00`, 40, { active: 34, km: 5.2, notes: 'felt awful, knee' }))
  assert.doesNotMatch(JSON.stringify(s), /knee|151|300|notes/)
  assert.deepEqual(exerciseDays(s), { [D]: { cardioMin: 34, cardioN: 1, cardioM: 5200, cardioKinds: 'run' } })
})

test('kinds are kept apart: a walk, a circuit and an unnamed workout are not cardio, and a false start is nothing', () => {
  assert.deepEqual(days(rec('WALKING', `${D}T06:00`, 45), rec('HIIT', `${D}T09:00`, 20), rec('WORKOUT', `${D}T12:00`, 30), rec('BIKING', `${D}T18:00`, 25), rec('RUNNING', `${D}T20:00`, 3)),
    { [D]: { cardioMin: 25, cardioN: 1, cardioKinds: 'cycle', walkMin: 45, mixedMin: 20, unsortedMin: 30 } })
})

test('steps never become cardio, however many', () => {
  const [row] = plan([], [], { steps: { [D]: 41000 } })
  assert.deepEqual(row.payload, { steps: 41000, cardioMin: 0 })
})

test('the day is the one it began on where it began: past midnight, in another country, and without civil times', () => {
  assert.deepEqual(Object.keys(days(rec('RUNNING', `${D}T23:50`, 40))), [D])
  // 23:30 in New York is already the next day in UTC and in India
  assert.deepEqual(Object.keys(days(rec('RUNNING', `${D}T23:30`, 40, { offset: '-18000s' }))), [D])
  assert.deepEqual(Object.keys(days(rec('RUNNING', `${D}T00:20`, 40, { civil: false }))), [D], '00:20 in India is the day before in UTC')
  assert.deepEqual(Object.keys(days(rec('RUNNING', `${D}T23:30`, 40, { offset: '-18000s', civil: false }))), [D])
  const bare = rec('RUNNING', `${D}T10:00`, 40, { civil: false }) as { exercise: { interval: { startUtcOffset?: string } } }
  delete bare.exercise.interval.startUtcOffset
  assert.equal(sessionOf(bare), null, 'no way to know the local day: not guessed')
})

test('broken records are passed over', () => {
  for (const bad of [null, {}, { exercise: {} }, rec('RUNNING', `${D}T10:00`, -5), { exercise: { exerciseType: 'RUNNING', interval: {} } }]) assert.equal(sessionOf(bad), null)
})

test('one run seen by the band, the phone and by hand is one run, and the best witness is believed', () => {
  const band = rec('RUNNING', `${D}T07:00`, 40, { id: 'band', km: 5.2 }), phone = rec('RUNNING', `${D}T07:03`, 36, { id: 'phone', method: 'PASSIVELY_MEASURED', km: 4.9 })
  const hand = rec('CARDIO_WORKOUT', `${D}T07:00`, 60, { id: 'hand', method: 'MANUAL' }), walk = rec('WALKING', `${D}T07:01`, 38, { id: 'w', method: 'PASSIVELY_MEASURED' }), vague = rec('WORKOUT', `${D}T07:00`, 40, { id: 'v' })
  for (const order of [[band, phone, hand, walk, vague], [vague, walk, hand, phone, band]]) assert.deepEqual(days(...order), { [D]: { cardioMin: 40, cardioN: 1, cardioM: 5200, cardioKinds: 'run' } })
  // two real sessions back to back stay two
  assert.equal(days(band, rec('BIKING', `${D}T07:41`, 30))[D].cardioN, 2)
})

test('the same record twice (a page that shifted, an edit) is one, in its newest form', () => {
  const old = rec('WORKOUT', `${D}T07:00`, 40, { id: 'x', updated: '2026-12-20T08:00:00Z' }), named = rec('ROWING_MACHINE', `${D}T07:00`, 30, { id: 'x', updated: '2026-12-20T09:00:00Z' })
  for (const order of [[old, named], [named, old]]) assert.deepEqual(days(...order), { [D]: { cardioMin: 30, cardioN: 1, cardioKinds: 'row' } })
})

const gear = (id: string, at: string, minutes: number) => { const start = Date.parse(at + ':00Z') - 19800_000; return { id, name: 'Push', startedAt: new Date(start).toISOString(), finishedAt: new Date(start + minutes * 60_000).toISOString(), exercises: [{ exerciseId: 'bench', sets: [{ kg: 60, reps: 8 }] }] } }

test('a Strong workout that comes back from Google Health is not a second session, by its signature or by the clock', () => {
  const w = gear('w1', `${D}T18:00`, 60), strong = strongSpans([{ type: 'workout', payload: { gear: JSON.stringify(w) } }])
  // exactly what bridge/exercise.ts sends, read back
  const body = exerciseBody({ workout: w, lib: {}, day: D }, 'Asia/Kolkata') as Record<string, unknown>
  assert.deepEqual(exerciseDays(S({ name: 'a', ...body }), strong), {})
  assert.deepEqual(exerciseDays(S({ name: 'a', ...body }), []), {}, 'even when the ledger row is not at hand')
  const relabelled = { name: 'a', exercise: { ...(body.exercise as object), exerciseType: 'CARDIO_WORKOUT' } }
  assert.deepEqual(exerciseDays(S(relabelled), []), {}, 'its signature outlives a changed type')
  // the band calls the same hour "workout", "circuit" or "cardio": still that hour
  for (const t of ['WORKOUT', 'CIRCUIT_TRAINING', 'CARDIO_WORKOUT', 'STRENGTH_TRAINING']) assert.deepEqual(exerciseDays(S(rec(t, `${D}T18:02`, 55)), strong), {}, t)
  // but a treadmill run logged inside it is a run, and so is one after
  assert.equal(exerciseDays(S(rec('TREADMILL', `${D}T18:40`, 20)), strong)[D].cardioMin, 20)
  assert.equal(exerciseDays(S(rec('CARDIO_WORKOUT', `${D}T19:05`, 20)), strong)[D].cardioMin, 20)
})

test('cardio done in Strong is recognised whatever the band calls it, and is one session', () => {
  const g = gear('c1', `${D}T07:00`, 30), ev = (google: string, kind: string) => ({ type: 'cardio', payload: { id: 'c1', min: 30, google, kind, json: JSON.stringify(g) } }), hill = strongSpans([ev('INCLINE_WALK', 'run')])
  for (const t of ['INCLINE_WALK', 'WALKING', 'WORKOUT', 'HIIT', 'STRENGTH_TRAINING', 'CARDIO_WORKOUT', 'TREADMILL']) assert.deepEqual(exerciseDays(S(rec(t, `${D}T07:01`, 28)), hill), { [D]: { cardioMin: 28, cardioN: 1, cardioKinds: 'run' } }, t)
  assert.deepEqual(exerciseDays(S(rec('WORKOUT', `${D}T07:01`, 28, { id: 'a' }), rec('STATIONARY_BIKE', `${D}T07:00`, 30, { id: 'b' })), strongSpans([ev('STATIONARY_BIKE', 'cycle')])), { [D]: { cardioMin: 30, cardioN: 1, cardioKinds: 'cycle' } })
  // a walk at another time stays a walk, a workout in the gym stays the gym's, and a deleted session names nothing
  assert.deepEqual(exerciseDays(S(rec('WALKING', `${D}T09:00`, 30)), hill), { [D]: { walkMin: 30 } })
  assert.deepEqual(exerciseDays(S(rec('WORKOUT', `${D}T18:00`, 55)), strongSpans([ev('INCLINE_WALK', 'run'), { type: 'workout', payload: { gear: JSON.stringify(gear('w1', `${D}T18:00`, 60)) } }])), {})
  assert.deepEqual(exerciseDays(S(rec('WALKING', `${D}T07:00`, 30)), strongSpans([ev('INCLINE_WALK', 'run'), { type: 'cardio_delete', payload: { id: 'c1' } }])), { [D]: { walkMin: 30 } })
})

test('a workout deleted in Strong no longer hides anything', () => {
  const ev = { type: 'workout', payload: { gear: JSON.stringify(gear('w1', `${D}T18:00`, 60)) } }
  assert.equal(strongSpans([ev]).length, 1)
  assert.equal(strongSpans([ev, ev]).length, 1)
  assert.deepEqual(strongSpans([ev, { type: 'workout_delete', payload: { id: 'w1' } }]), [])
})

test('reading it again writes nothing; two syncs at once make one row', () => {
  const r = [rec('RUNNING', `${D}T07:00`, 40, { km: 5 })], first = plan(r)
  assert.deepEqual(first.map((e) => e.payload), [{ cardioMin: 40, cardioN: 1, cardioM: 5000, cardioKinds: 'run' }])
  assert.deepEqual(plan(r, first, { at: '2026-12-20T22:00:00.000Z' }), [])
  assert.equal(plan(r, [], { at: '2026-12-20T21:00:03.000Z' })[0].id, first[0].id)
})

test('a corrected session replaces the old numbers, field by field', () => {
  const first = plan([rec('RUNNING', `${D}T07:00`, 40, { id: 'x', km: 5 })])
  const then = plan([rec('STATIONARY_BIKE', `${D}T07:00`, 25, { id: 'x' })], first, { at: '2026-12-20T22:00:00.000Z' })
  assert.deepEqual(then[0].payload, { cardioMin: 25, cardioKinds: 'cycle', cardioM: null })
  assert.deepEqual(state(first, then)[D], { cardioMin: 25, cardioN: 1, cardioKinds: 'cycle' })
  assert.deepEqual(plan([rec('STATIONARY_BIKE', `${D}T07:00`, 25, { id: 'x' })], [...first, ...then], { at: '2026-12-20T23:00:00.000Z' }), [], 'and it settles')
})

test('a deleted session takes its minutes with it, once', () => {
  const first = plan([rec('RUNNING', `${D}T07:00`, 40, { km: 5 })]), missing = plan([], first, { at: '2026-12-20T22:00:00.000Z' })
  assert.deepEqual(missing.map((e) => e.payload), [{ exerciseGone: '2026-12-20T22:00:00.000Z' }], 'one empty answer only marks it')
  assert.equal(state(first, missing)[D].cardioMin, 40)
  assert.deepEqual(plan([], [...first, ...missing], { at: '2026-12-21T03:00:00.000Z' }), [], 'nor does another soon after')
  const gone = plan([], [...first, ...missing], { at: '2026-12-21T04:00:00.000Z' })
  assert.deepEqual(state(first, missing, gone)[D], { cardioMin: 0 })
  assert.deepEqual(plan([], [...first, ...missing, ...gone], { at: '2026-12-21T12:00:00.000Z' }), [])
})

test('a session missing from one read and back in the next was never gone', () => {
  const run = rec('RUNNING', `${D}T07:00`, 40), first = plan([run]), missing = plan([], first, { at: '2026-12-20T22:00:00.000Z' })
  const back = plan([run], [...first, ...missing], { at: '2026-12-21T09:00:00.000Z' })
  assert.deepEqual(back.map((e) => e.payload), [{ exerciseGone: null }])
  // and if it goes missing again later, the wait begins again
  assert.equal(state(first, missing, back, plan([], [...first, ...missing, ...back], { at: '2026-12-21T10:00:00.000Z' }))[D].cardioMin, 40)
})

test('one of two missing waits as well, and a new one that day is not lost by it', () => {
  const run = rec('RUNNING', `${D}T07:00`, 40, { id: 'a' }), ride = rec('BIKING', `${D}T18:00`, 30, { id: 'b' }), first = plan([run, ride])
  const less = plan([run], first, { at: '2026-12-20T22:00:00.000Z' })
  assert.equal(state(first, less)[D].cardioMin, 70)
  assert.equal(state(first, less, plan([run], [...first, ...less], { at: '2026-12-21T06:00:00.000Z' }))[D].cardioMin, 40)
  const walk = plan([rec('WALKING', `${D}T07:00`, 40)]), none = plan([], walk, { at: '2026-12-20T22:00:00.000Z' })
  assert.equal(state(walk, none)[D].walkMin, 40)
})

test('steps that arrive while a run is missing are written, and the run is kept', () => {
  const first = plan([rec('RUNNING', `${D}T07:00`, 40)]), then = plan([], first, { at: '2026-12-20T22:00:00.000Z', steps: { [D]: 9000 } })
  assert.deepEqual([state(first, then)[D].steps, state(first, then)[D].cardioMin], [9000, 40])
})

test('one moved to another day leaves the old day', () => {
  const o = { from: '2026-12-19', to: D }
  const moved = [rec('RUNNING', `${D}T07:00`, 40, { id: 'x' })]
  const first = plan([rec('RUNNING', '2026-12-19T07:00', 40, { id: 'x' })], [], o), then = plan(moved, first, { ...o, at: '2026-12-20T22:00:00.000Z' })
  assert.equal(state(first, then)[D].cardioMin, 40)
  const later = plan(moved, [...first, ...then], { ...o, at: '2026-12-21T07:00:00.000Z' })
  assert.equal(state(first, then, later)['2026-12-19'].cardioMin, 0)
  assert.equal(state(first, then, later)[D].cardioMin, 40)
})

test('no reading is not a zero: a day the band was not heard from says nothing', () => {
  assert.deepEqual(plan([]), [])
  assert.deepEqual(plan([], [], { from: '2026-12-18', steps: { '2026-12-19': 6000 } }).map((e) => [e.day, e.payload.cardioMin]), [['2026-12-19', 0]])
})

test('pages are followed; a refused or endless list changes no day', async () => {
  const known = plan([rec('RUNNING', `${D}T07:00`, 40)])
  const pages: Record<string, unknown> = { '': { dataPoints: [rec('RUNNING', `${D}T18:00`, 30, { id: 'b' })], nextPageToken: 'p2' }, p2: { dataPoints: [rec('RUNNING', `${D}T07:00`, 40)] } }
  const serve = (f: (token: string) => { ok: boolean; body: unknown }): FetchLike => async (url) => { const a = f(new URL(url).searchParams.get('pageToken') ?? ''); return { ok: a.ok, status: a.ok ? 200 : 403, json: async () => a.body, text: async () => 'PERMISSION_DENIED' } }
  const got = async (f: FetchLike) => readHealth('t', D, D, f, undefined, ['exercise'])
  const both = await got(serve((t) => ({ ok: true, body: pages[t] })))
  assert.equal(planWrites(both.data, [], '2026-12-20T21:00:00.000Z', { from: D, to: D })[0].payload.cardioMin, 70)
  for (const f of [serve(() => ({ ok: false, body: {} })), serve((t) => (t ? { ok: false, body: {} } : { ok: true, body: pages[''] })), serve(() => ({ ok: true, body: pages[''] }))]) {
    const r = await got(f)
    assert.ok(r.failed.exercise)
    assert.deepEqual(planWrites(r.data, known, '2026-12-20T22:00:00.000Z', { from: D, to: D }), [])
  }
})

test('an answer that is not a list, or holds a session nobody can read, takes nothing away', async () => {
  const known = plan([rec('RUNNING', `${D}T07:00`, 40)]), late = '2026-12-22T22:00:00.000Z', ctx = { from: D, to: D }
  const marked = [...known, ...plan([], known, { at: '2026-12-20T22:00:00.000Z' })]
  const serve = (body: unknown): FetchLike => async () => ({ ok: true, status: 200, json: async () => body, text: async () => '' })
  for (const body of [{ error: { code: 503 } }, { dataPoints: null }, { dataPoints: 'x' }, { message: 'try later' }]) {
    const r = await readHealth('t', D, D, serve(body), undefined, ['exercise'])
    assert.ok(r.failed.exercise, JSON.stringify(body))
    assert.deepEqual(planWrites(r.data, marked, late, ctx), [])
  }
  // a session still going has no end yet
  const going = rec('BIKING', `${D}T18:00`, 30, { id: 'g' }) as { exercise: { interval: { endTime?: string } } }
  delete going.exercise.interval.endTime
  const r = await readHealth('t', D, D, serve({ dataPoints: [going] }), undefined, ['exercise'])
  assert.equal(r.data.exercise?.unread, 1)
  assert.deepEqual(planWrites(r.data, marked, late, ctx), [])
  // an empty list, which Google sends as nothing at all, is an answer
  assert.deepEqual((await readHealth('t', D, D, serve({}), undefined, ['exercise'])).failed, {})
})

test('distinct does not depend on the order records arrive in', () => {
  const r = S(rec('RUNNING', `${D}T07:00`, 40), rec('WALKING', `${D}T07:10`, 50), rec('BIKING', `${D}T08:10`, 30), rec('WORKOUT', `${D}T08:00`, 45))
  const ids = (x: Session[]) => distinct(x, []).map((s) => s.id).sort()
  assert.deepEqual(ids(r), ids([...r].reverse()))
})
