// The whole way a reading takes, on made-up records only: Google's answers -> the server's own sync -> the ledger -> what Life OS and the Pokedex make of it.
// Google and the ledger are played by this file; any other address is refused.   node --test server/healthpath.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'

Object.assign(process.env, { SUPABASE_URL: 'https://ledger.test', SUPABASE_SERVICE_ROLE_KEY: 'made-up', GOOGLE_CLIENT_ID: 'x', GOOGLE_CLIENT_SECRET: 'x', GOOGLE_REFRESH_TOKEN: 'x', HEALTH_TZ: 'Asia/Kolkata' })
const store = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } })
type Row = { id: string; device: string; at: string; day: string; type: string; payload: Record<string, unknown>; inserted_at: string }
type Night = { bed: string; wake: string; asleep: number; awake?: number; stages?: [string, number][]; zone?: string | null }
type Run = { id: string; type: string; start: string; min: number; zone?: string; notes?: string; updated?: string }
interface World { steps: Record<string, number>; water: Record<string, number | null>; kcal: Record<string, number>; nights: Night[]; runs: Run[]; fail: Set<string>; odd: Record<string, unknown>; slow: Record<string, number>; calls: string[] }
const fresh = (): World => ({ steps: {}, water: {}, kcal: {}, nights: [], runs: [], fail: new Set(), odd: {}, slow: {}, calls: [] })
let world = fresh(), ledger: Row[] = [], clock = Date.parse('2027-01-10T06:00:00.000Z')
const T = '2027-01-10', day = (n: number) => new Date(Date.parse(T + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const RealDate = Date
/** The server's clock is this file's. */
globalThis.Date = class extends RealDate { constructor(...a: []) { super(...(a.length ? a : [clock]) as []) } static now() { return clock } } as never
const later = (min: number) => { clock += min * 60_000 }
const civil = (d: string) => ({ date: { year: Number(d.slice(0, 4)), month: Number(d.slice(5, 7)), day: Number(d.slice(8, 10)) } })
const utc = (local: string, zone = '19800s') => new RealDate(RealDate.parse(local + ':00Z') - parseInt(zone) * 1000).toISOString()
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const inRange = (d: string, init: RequestInit) => { const r = JSON.parse(String(init.body)).range, k = (x: { date: { year: number; month: number; day: number } }) => `${x.date.year}-${String(x.date.month).padStart(2, '0')}-${String(x.date.day).padStart(2, '0')}`; return d >= k(r.start) && d < k(r.end) }
globalThis.fetch = (async (input: string, init: RequestInit = {}) => {
  const url = new URL(String(input))
  if (url.host === 'oauth2.googleapis.com') return json({ access_token: 't', expires_in: 3600 })
  if (url.host === 'ledger.test') {
    if (url.pathname.endsWith('health_status')) return json([])
    if (init.method === 'POST') { for (const r of JSON.parse(String(init.body)) as Row[]) if (!ledger.some((x) => x.id === r.id)) ledger.push({ ...r, inserted_at: new RealDate(clock).toISOString() }); return new Response(null, { status: 201 }) }
    const q = url.searchParams, type = q.get('type')!, since = q.get('day')!.replace('gte.', ''), types = type.startsWith('in.') ? type.slice(4, -1).split(',') : [type.replace('eq.', '')]
    return json(ledger.filter((r) => types.includes(r.type) && r.day >= since).sort((a, b) => (a.at < b.at ? -1 : 1)))
  }
  if (url.host !== 'health.googleapis.com') throw new Error(`refused: ${url.host}`)
  const kind = /dataTypes\/([^/]+)\//.exec(url.pathname)![1]; world.calls.push(kind)
  // what Google answers is what it held when it was asked, however long the answer takes
  const w = structuredClone({ steps: world.steps, water: world.water, kcal: world.kcal, nights: world.nights, runs: world.runs }), wait = world.slow[kind]
  if (wait) { delete world.slow[kind]; await new Promise((r) => setTimeout(r, wait)) }
  if (world.fail.has(kind)) return json({ error: { message: 'unavailable' } }, 503)
  if (kind in world.odd) return json(world.odd[kind])
  const roll = (rows: Record<string, unknown>[]) => json(rows.length ? { rollupDataPoints: rows } : {})
  if (kind === 'steps') return roll(Object.entries(w.steps).filter(([d]) => inRange(d, init)).map(([d, n]) => ({ civilStartTime: civil(d), steps: { countSum: String(n) } })))
  if (kind === 'hydration-log') return roll(Object.entries(w.water).filter(([d]) => inRange(d, init)).map(([d, n]) => ({ civilStartTime: civil(d), hydrationLog: { amountConsumed: n === null ? {} : { millilitersSum: n } } })))
  if (kind === 'nutrition-log') return roll(Object.entries(w.kcal).filter(([d]) => inRange(d, init)).map(([d, n]) => ({ civilStartTime: civil(d), nutritionLog: { energy: { kcalSum: n } } })))
  const [, from, to] = />= "([^"]+)" AND [^ ]+ < "([^"]+)"/.exec(url.searchParams.get('filter')!)!
  if (kind === 'sleep') { const l = w.nights.filter((n) => n.wake.slice(0, 10) >= from && n.wake.slice(0, 10) < to); return json(l.length ? { dataPoints: l.map((n) => ({ sleep: { interval: { startTime: utc(n.bed, n.zone ?? undefined), endTime: utc(n.wake, n.zone ?? undefined), ...(n.zone === null ? {} : { startUtcOffset: n.zone ?? '19800s', endUtcOffset: n.zone ?? '19800s' }) }, summary: { minutesAsleep: String(n.asleep), ...(n.awake === undefined ? {} : { minutesAwake: String(n.awake) }), stagesSummary: (n.stages ?? []).map(([type, minutes]) => ({ type, minutes: String(minutes) })) } } })) } : {}) }
  if (kind === 'exercise') { const l = w.runs.filter((r) => r.start.slice(0, 10) >= from && r.start.slice(0, 10) < to); return json(l.length ? { dataPoints: l.map((r) => { const s = utc(r.start, r.zone); return { name: r.id, exercise: { exerciseType: r.type, notes: r.notes, updateTime: r.updated ?? s, activeDuration: `${r.min * 60}s`, interval: { startTime: s, endTime: new RealDate(RealDate.parse(s) + r.min * 60_000).toISOString(), startUtcOffset: r.zone ?? '19800s', civilStartTime: { ...civil(r.start.slice(0, 10)) } } } } }) } : {}) }
  return json({})
}) as typeof fetch

const { sync } = await import('./health-shared.ts')
const { applyGameEvents, getGameLink } = await import('../src/lib/gameLink.ts')
const { bodyOf, exerciseOf } = await import('../src/game-core/events.ts')
const { inOrder } = await import('../src/game-core/order.ts')
const VITALS = ['steps', 'hydration', 'nutrition', 'exercise'] as const
/** What the two kinds of sync are: the app's own refresh, and the morning's look for the night. */
const refresh = (from = day(-1)) => sync({ from, to: T, kinds: [...VITALS] }), night = () => sync({ from: day(-1), to: T, kinds: ['sleep'] })
/** What each app makes of the ledger: the Pokedex from every row, Life OS from the rows it keeps, taken one at a time as they came. */
const start = (setup: Partial<World> = {}) => { world = { ...fresh(), ...setup }; ledger = []; clock = Date.parse('2027-01-10T06:00:00.000Z') }
let offset = 0
const both = (d = T) => {
  // Life OS keeps what it was told for good, so each look goes to days of its own, years apart
  offset += 1; const shift = (x: string) => `${Number(x.slice(0, 4)) + offset}${x.slice(4)}`
  const rows = ledger.map((r) => ({ ...r, id: `${offset}-${r.id}`, device: `look-${offset}`, day: shift(r.day) })); for (const r of rows) applyGameEvents([r] as never)
  const link = getGameLink(), dex = bodyOf(inOrder(ledger) as never)[d], os = link.body[shift(d)]
  assert.deepEqual(os ?? {}, dex ?? {}, 'both apps read the same'); assert.deepEqual(link.exercise[shift(d)] ?? {}, exerciseOf(inOrder(ledger) as never)[d] ?? {}, 'and the same exercise'); assert.equal(link.water[shift(d)], dex?.waterMl)
  return (dex ?? {}) as Record<string, number | undefined>
}

test('a whole day arrives, once, however often it is asked for', async () => {
  start({ steps: { [T]: 6200 }, water: { [T]: 750 }, kcal: { [T]: 640 }, nights: [{ bed: '2027-01-09T23:10', wake: '2027-01-10T06:50', asleep: 430, awake: 30, stages: [['DEEP', 80], ['REM', 95], ['LIGHT', 255]] }], runs: [{ id: 'r1', type: 'RUNNING', start: '2027-01-10T07:30', min: 32 }] })
  await refresh(); await night(); const n = ledger.length, b = both(); assert.equal(b.steps, 6200); assert.equal(b.waterMl, 750); assert.equal(b.foodLogged, 1); assert.equal(b.cardioMin, 32); assert.ok(b.sleepScore! > 60)
  later(5); await refresh(); await night(); await Promise.all([refresh(), refresh()]); assert.equal(ledger.length, n, 'and nothing is written twice')
  assert.ok(ledger.every((r) => !/kcal|notes|name/i.test(JSON.stringify(r.payload))), 'what was eaten, and by what name, stays in Google Health')
})
test('two days that say the same thing in one sync are two days, in Life OS as well', async () => {
  start({ kcal: { [T]: 500, [day(-1)]: 700 }, water: { [T]: 250, [day(-1)]: 250 } }); await refresh(); assert.deepEqual([both(T).foodLogged, both(day(-1)).foodLogged, both(day(-1)).waterMl], [1, 1, 250])
})
test('missing, refused or late: nothing is guessed, nothing is lost', async () => {
  start({ steps: { [T]: 3000 }, water: { [T]: 500 }, kcal: { [T]: 300 }, runs: [{ id: 'r1', type: 'BIKING', start: '2027-01-10T07:30', min: 20 }] })
  await refresh(); world.fail = new Set(['steps', 'hydration-log', 'nutrition-log', 'exercise']); later(600); await refresh(); later(600); await refresh()
  assert.deepEqual([both().steps, both().waterMl, both().foodLogged, both().cardioMin], [3000, 500, 1, 20])
  start(); await refresh(); assert.deepEqual(both(), {}, 'no reading is no reading, not nought')
  // three days late
  world.steps[day(-3)] = 9000; world.runs.push({ id: 'r2', type: 'RUNNING', start: `${day(-3)}T18:00`, min: 25 }); await refresh(day(-3)); assert.deepEqual([both(day(-3)).steps, both(day(-3)).cardioMin], [9000, 25])
})
test('a walk, or a session renamed, reaches both apps though it is the only thing that changed', async () => {
  start({ steps: { [T]: 4000 } }); await refresh(); assert.equal(both().cardioMin, 0)
  world.runs = [{ id: 'w', type: 'WALKING', start: '2027-01-10T08:00', min: 30 }]; later(10); await refresh(); both()
  world.runs = [{ id: 'w', type: 'WALKING', start: '2027-01-10T08:00', min: 30 }, { id: 'c', type: 'RUNNING', start: '2027-01-10T18:00', min: 20 }]; later(10); await refresh(); world.runs[1] = { ...world.runs[1], type: 'BIKING', updated: '2027-01-11T00:00:00Z' }; later(10); await refresh(); assert.equal(both().cardioMin, 20)
})
test('water and food taken back: gone after two looks hours apart, never after one, and a refusal says nothing', async () => {
  start({ steps: { [T]: 4000 }, water: { [T]: 500 }, kcal: { [T]: 200 } }); await refresh(); assert.equal(both().waterMl, 500)
  world.water[T] = 250; later(5); await refresh(); assert.equal(both().waterMl, 250, 'less is simply less')
  world.water = {}; world.kcal = {}; later(5); await refresh(); assert.deepEqual([both().waterMl, both().foodLogged], [250, 1], 'one empty answer is not yet a deletion')
  later(60); world.fail = new Set(['hydration-log', 'nutrition-log']); await refresh(); later(400); await refresh(); assert.equal(both().waterMl, 250)
  world.fail = new Set(); later(5); await refresh(); assert.deepEqual([both().waterMl, both().foodLogged], [0, 0], 'taken back')
  world.water[T] = 300; later(5); await refresh(); assert.equal(both().waterMl, 300, 'and logged again')
})
test('an answer that is not a list, sent as if all were well, is no answer', async () => {
  for (const odd of [{ error: { code: 503 } }, { message: 'try later' }, null, [], { rollupDataPoints: null }]) {
    start({ steps: { [T]: 4000 }, water: { [T]: 500 }, kcal: { [T]: 200 }, runs: [{ id: 'r', type: 'RUNNING', start: '2027-01-10T07:30', min: 20 }] }); await refresh()
    world.odd = Object.fromEntries(['steps', 'hydration-log', 'nutrition-log', 'exercise'].map((k) => [k, odd])); for (let i = 0; i < 3; i++) { later(400); const r = await refresh(); assert.equal(r.failed.length, 4) }
    assert.deepEqual([both().steps, both().waterMl, both().foodLogged, both().cardioMin], [4000, 500, 1, 20], JSON.stringify(odd))
  }
})
test('of two syncs at once, the one that asked Google later is believed, whichever is written last', async () => {
  start({ steps: { [T]: 4000 }, water: { [T]: 250 } }); await refresh(); later(1)
  world.steps[T] = 5000; world.slow = { steps: 60 }; const slow = refresh(); await new Promise((r) => setTimeout(r, 15)); later(0.1)
  world.steps[T] = 6000; world.water[T] = 500; await refresh(); assert.equal(both().steps, 6000); later(0.1); await slow
  assert.deepEqual([both().steps, both().waterMl], [6000, 500], 'an answer from before does not undo it')
})
test('a night corrected is the new night whole, and never a bedtime typed by hand', async () => {
  start({ nights: [{ bed: '2027-01-09T22:40', wake: '2027-01-10T06:50', asleep: 450, awake: 25, stages: [['DEEP', 90], ['REM', 100], ['LIGHT', 260]] }] }); await night(); const first = both().sleepScore!
  world.nights = [{ bed: '2027-01-09T22:20', wake: '2027-01-10T06:50', asleep: 450, awake: 25, stages: [['DEEP', 90], ['REM', 100], ['LIGHT', 260]] }]; later(5); await night(); assert.equal(both().sleepScore, first)
  for (const r of ledger) if ('bed' in r.payload) assert.equal(typeof r.payload.sleepScore, 'number', 'a bedtime from the band always comes with its score: without one the apps take it for a hand entry and tick the evening')
  world.nights = [{ bed: '2027-01-09T22:20', wake: '2027-01-10T04:00', asleep: 300, awake: 20, stages: [['DEEP', 60], ['LIGHT', 240]] }]; later(5); await night(); const s = getGameLink(); both(); const link = getGameLink().nights, last = Object.keys(link).sort().at(-1)!
  assert.equal(link[last].remMin, undefined, 'a stage the new reading does not have goes'); void s
})
test('a night belongs to the morning it ended on, where it ended', async () => {
  start({ nights: [{ bed: '2027-01-09T23:50', wake: '2027-01-10T03:40', asleep: 210 }] }); await night(); assert.ok(both(T).sleepScore! > 0, 'awake before the day turns in London'); assert.deepEqual(both(day(-1)), {})
  // asleep in Tokyo, read from India: the wall clock there
  start({ nights: [{ bed: '2027-01-09T23:30', wake: '2027-01-10T06:30', asleep: 400, zone: '32400s' }], runs: [{ id: 'x', type: 'RUNNING', start: '2027-01-10T00:20', min: 20, zone: '32400s' }] }); await night(); await refresh(); assert.ok(both(T).sleepScore! > 0); assert.equal(both(T).cardioMin, 20)
})
test('one session seen three times, and Strong’s own workout come back, are each one', async () => {
  start({ steps: { [T]: 5000 }, runs: [{ id: 'band', type: 'RUNNING', start: '2027-01-10T07:30', min: 30 }, { id: 'phone', type: 'RUNNING', start: '2027-01-10T07:32', min: 29 }, { id: 'gym', type: 'STRENGTH_TRAINING', start: '2027-01-10T18:00', min: 50, notes: 'Legs\nLogged in Strong' }, { id: 'gymband', type: 'CARDIO_WORKOUT', start: '2027-01-10T18:02', min: 48 }] })
  ledger.push({ id: 'w', device: 'strong', at: '2027-01-10T05:00:00.000Z', inserted_at: '2027-01-10T05:00:00.000Z', day: T, type: 'workout', payload: { gear: JSON.stringify({ id: 'g1', startedAt: utc('2027-01-10T18:00'), finishedAt: utc('2027-01-10T18:50') }) } })
  await refresh(); assert.equal(both().cardioMin, 30)
})
