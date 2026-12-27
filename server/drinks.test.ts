// A drink counts at once and is never counted twice, on made-up numbers.
import test from 'node:test'
import assert from 'node:assert/strict'
import { UNSURE, fail, settle, shown, type Drink } from '../src/lib/drinks.ts'
import { POST } from './water.ts'
const X = '2027-02-14T06:00:00.000Z', D = '2027-02-14', t0 = Date.parse(`${D}T09:00:00Z`)
const d = (id: string, ml: number, want: number, x: Partial<Drink> = {}): Drink => ({ id, ml, want, at: `${D}T09:00:00.000Z`, day: D, state: 'sending', since: t0, ...x })

test('shown from the tap, and once only when the ledger has it', () => {
  assert.equal(shown(500, X, [d('a', 500, 1000)], D).ml, 1000); assert.equal(shown(500, X, [d('a', 500, 1000)], D).at, `${D}T09:00:00.000Z`); assert.equal(shown(undefined, undefined, [d('a', 500, 500)], D).ml, 500)
  assert.deepEqual(shown(1000, X, [d('a', 500, 1000)], D), { ml: 1000, at: X }, 'the row is in: not 1500'); assert.equal(shown(1500, X, [d('a', 500, 1000)], D).ml, 1500, 'one logged elsewhere as well')
  assert.equal(shown(500, X, [d('a', 500, 1000, { day: '2027-02-15' })], D).ml, 500, 'another date'); assert.equal(shown(undefined, undefined, [], D).ml, undefined)
})
test('one that failed comes off, and off what came after it', () => {
  const l = fail([d('a', 500, 1000), d('b', 250, 1250, { state: 'waiting' })], 'a', 'no', t0); assert.equal(shown(500, X, l, D).ml, 750); assert.equal(l[0].why, 'no'); assert.equal(shown(500, X, fail(l, 'b', 'no', t0), D).ml, 500)
})
test('kept until the ledger says the same, and never for ever', () => {
  const s = [d('a', 500, 1000, { state: 'saved' })]; assert.equal(settle(s, { [D]: 500 }, t0 + 5000, null), s, 'nothing new, the very same list'); assert.deepEqual(settle(s, { [D]: 1000 }, t0 + 5000, null), []); assert.deepEqual(settle(s, { [D]: 500 }, t0 + 121_000, null), [])
  // the app was closed while it was on its way
  const o = [d('a', 500, 1000)]; assert.equal(settle(o, {}, t0 + 5000, null), o); assert.deepEqual(settle(o, { [D]: 1000 }, t0 + 5000, null), []); const f = settle(o, { [D]: 500 }, t0 + 121_000, null); assert.equal(f[0].state, 'failed'); assert.equal(f[0].why, UNSURE)
  assert.equal(settle(o, {}, t0 + 121_000, 'a'), o, 'still being sent'); const w = [d('a', 500, 1000, { state: 'waiting' })]; assert.equal(settle(w, {}, t0 + 3_600_000, null), w, 'no connection for an hour'); assert.deepEqual(settle(w, {}, t0 + 3 * 864e5, null), [])
})
test('one sent later keeps its own hour and date', async (t) => {
  const sent: { url: string; body: string }[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    const u = String(url); sent.push({ url: u, body: String(init?.body) })
    if (u.includes('oauth2')) return Response.json({ access_token: 'x', expires_in: 3600 }); if (u.includes('/rest/v1/events?select')) return Response.json([]); if (u.includes('/rest/v1/')) return new Response(null, { status: 201 }); return Response.json({ done: true })
  })
  const ask = (body: object) => POST(new Request('https://life.example/api/water', { method: 'POST', headers: { origin: 'https://life.example', host: 'life.example' }, body: JSON.stringify(body) }))
  const at = new Date(Date.now() - 864e5), day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(at)
  assert.equal((await ask({ ml: 500, at: at.toISOString() })).status, 200); assert.ok(sent.some((c) => c.url.includes('hydration-log/dataPoints') && c.body.includes(`"endTime":"${at.toISOString()}"`))); assert.ok(sent.some((c) => c.body.includes('"waterMl":500') && c.body.includes(`"day":"${day}"`)))
  const n = sent.length; for (const bad of ['nonsense', 5, new Date(Date.now() - 3 * 864e5).toISOString(), new Date(Date.now() + 36e5).toISOString()]) assert.equal((await ask({ ml: 500, at: bad })).status, 400); assert.equal(sent.length, n)
})
