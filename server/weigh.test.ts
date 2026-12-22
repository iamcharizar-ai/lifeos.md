import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lastWeigh, parseKg, weighAnchor, weighDue } from '../src/lib/weighDay.ts'
import { POST } from './weigh.ts'
import { POST as water } from './water.ts'
import { utcOffset } from './google-log.ts'

const row = (day: string, weightKg: number) => ({ type: 'vitals', day, payload: { weightKg } })

test('the card is due from Wednesday until a weight is in', () => {
  assert.equal(weighAnchor('2026-12-23'), '2026-12-23') // a Wednesday
  assert.equal(weighAnchor('2026-12-29'), '2026-12-23')
  assert.equal(weighDue('2026-12-23', { day: '2026-12-22', kg: 74 }), true)
  assert.equal(weighDue('2026-12-28', { day: '2026-12-23', kg: 74 }), false)
  assert.equal(weighDue('2026-12-30', { day: '2026-12-23', kg: 74 }), true)
  assert.equal(weighDue('2026-12-23', null), true)
})

test('a weight read while stepping off does not count', () => {
  assert.deepEqual(lastWeigh([row('2026-12-20', 74.4), row('2026-12-23', 2.95)]), { day: '2026-12-20', kg: 74.4 })
})

test('typed numbers', () => {
  assert.equal(parseKg(' 74,4 '), 74.4)
  for (const bad of ['', '7', '744', '74.4.1', 'abc', '-70']) assert.equal(parseKg(bad), null, bad)
})

const post = (kg: unknown, origin = 'https://life.example') => new Request('https://life.example/api/weigh', { method: 'POST', headers: { origin, host: 'life.example' }, body: JSON.stringify({ kg }) })

test('refuses other sites and numbers that are not weights, before touching Google', async (t) => {
  const net = t.mock.method(globalThis, 'fetch', () => { throw new Error('no network expected') })
  assert.equal((await POST(post(74, 'https://evil.example'))).status, 403)
  assert.equal((await POST(post(3))).status, 400)
  assert.equal((await POST(post('74'))).status, 400)
  assert.equal(net.mock.callCount(), 0)
})

test('the ledger is written only after Google takes the weight', async (t) => {
  let google = 403
  const calls: { url: string; body: string }[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    calls.push({ url: String(url), body: String(init?.body) })
    if (String(url).includes('oauth2')) return Response.json({ access_token: 'x', expires_in: 3600 })
    if (String(url).includes('dataTypes/weight')) return Response.json(google === 200 ? { done: true } : { error: { message: 'scope' } }, { status: google })
    return new Response(null, { status: 201 })
  })
  assert.equal((await POST(post(74.4))).status, 502)
  assert.equal(calls.some((c) => c.url.includes('/rest/v1/')), false)
  google = 200
  assert.equal((await POST(post(74.4))).status, 200)
  assert.match(calls.find((c) => c.url.includes('dataTypes/weight') && c.body.includes('74400'))!.body, /"weightGrams":74400/)
  assert.match(calls.at(-1)!.body, /"weightKg":74.4/)
})

test('India is 19800 s ahead', () => assert.equal(utcOffset(new Date('2026-12-23T00:00:00Z'), 'Asia/Kolkata'), '19800s'))

test('a bottle adds 500 ml to what was already drunk', async (t) => {
  const sent: { url: string; body: string }[] = []
  t.mock.method(globalThis, 'fetch', async (url: string, init?: RequestInit) => {
    const u = String(url)
    sent.push({ url: u, body: String(init?.body) })
    if (u.includes('oauth2')) return Response.json({ access_token: 'x', expires_in: 3600 })
    if (u.includes('hydration-log/dataPoints') && !u.includes('dailyRollUp') && init?.method === 'POST') return Response.json({ done: true })
    if (u.includes('/rest/v1/events?select')) return Response.json([{ day: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()), type: 'vitals', device: 'health-sync', at: '2026-01-01T00:00:00Z', payload: { waterMl: 1000 } }])
    if (u.includes('/rest/v1/')) return new Response(null, { status: 201 })
    return Response.json({})
  })
  const res = await water(new Request('https://life.example/api/water', { method: 'POST', headers: { origin: 'https://life.example', host: 'life.example' } }))
  assert.deepEqual(await res.json(), { ok: true, waterMl: 1500 })
  assert.ok(sent.some((c) => c.body.includes('"amountConsumed":{"milliliters":500}')))
})
