import test from 'node:test'
import assert from 'node:assert/strict'
import { EXTRA, extraDays, pieces, readStats } from './stats.ts'
import { METRICS, cardsOf, keyIn, write } from '../src/lib/stats.ts'
import type { FetchLike } from './health.ts'
process.env.AI_SNAPSHOT_TOKEN = 'made-up-key-made-up-key-0001'
const plus = (d: string, n: number) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const roll = (day: string, o: object) => ({ civilStartTime: { date: { year: +day.slice(0, 4), month: +day.slice(5, 7), day: +day.slice(8) }, time: {} }, ...o })
test('a long range is asked for in pieces Google allows, with no day missed or asked twice', () => {
  const p = pieces('2026-10-01', '2026-11-10', 14); assert.deepEqual(p, [['2026-10-01', '2026-10-14'], ['2026-10-15', '2026-10-28'], ['2026-10-29', '2026-11-10']]); assert.deepEqual(pieces('2026-10-01', '2026-10-01', 14), [['2026-10-01', '2026-10-01']])
})
test('each answer is read as it really comes, and what was not measured stays out', () => {
  const D = '2026-12-20', one = (t: string, o: object) => extraDays(t, { rollupDataPoints: [roll(D, o)] })[D]
  assert.deepEqual(one('body-fat', { bodyFat: { bodyFatPercentageAvg: 18.25 } }), { bodyFat: 18.3 }); assert.deepEqual(one('active-minutes', { activeMinutes: { activeMinutesRollupByActivityLevel: [{ activeMinutesSum: '90', activityLevel: 'LIGHT' }, { activeMinutesSum: '20', activityLevel: 'MODERATE' }, { activeMinutesSum: '5', activityLevel: 'VIGOROUS' }] } }), { activeMin: 25 })
  assert.deepEqual(one('time-in-heart-rate-zone', { timeInHeartRateZone: { timeInHeartRateZones: [{ duration: '36000s', heartRateZone: 'LIGHT' }, { duration: '300s', heartRateZone: 'VIGOROUS' }, { duration: '60s', heartRateZone: 'PEAK' }] } }), { hardMin: 6 }); assert.deepEqual(one('sedentary-period', { sedentaryPeriod: { durationSum: '28800s' } }), { sitMin: 480 })
  assert.deepEqual(one('nutrition-log', { nutritionLog: { energy: { kcalSum: 2100 }, nutrients: [{ nutrient: 'PROTEIN', quantity: { gramsSum: 131.4 } }] } }), { eatKcal: 2100, protein: 131 }); assert.equal(one('nutrition-log', { nutritionLog: {} }), undefined); for (const t of Object.keys(EXTRA)) assert.deepEqual(extraDays(t, {}), {})
})
test('one refusal is named and the rest still comes; a day the band was not worn is not a day of sitting', async () => {
  const D = '2026-12-20', f: FetchLike = async (url) => {
    const t = /dataTypes\/([^/]+)/.exec(url)![1], ok = (b: object) => ({ ok: true, status: 200, json: async () => b, text: async () => '' })
    if (t === 'floors') return { ok: false, status: 403, json: async () => ({}), text: async () => 'no' }
    if (t === 'sedentary-period') return ok({ rollupDataPoints: [roll(D, { sedentaryPeriod: { durationSum: '600s' } }), roll('2026-12-21', { sedentaryPeriod: { durationSum: '86400s' } })] })
    if (t === 'heart-rate') return ok({ rollupDataPoints: [roll(D, { heartRate: { beatsPerMinuteAvg: 70.2, beatsPerMinuteMax: 150, beatsPerMinuteMin: 50 } })] })
    return ok({})
  }
  const s = await readStats('t', '2026-12-01', '2026-12-22', f, 'https://x'); assert.deepEqual(s.failed, ['floors']); assert.deepEqual(s.days, { [D]: { sitMin: 10, hrMin: 50, hrAvg: 70, hrMax: 150, zoneMin: 0 }, '2026-12-21': {} })
})
test('the screen: empty readings are left out, the latest is held against your usual, and today is only so far', () => {
  const T = '2026-12-23', days = Object.fromEntries(Array.from({ length: 30 }, (_, i) => [plus(T, -i), { restingHr: i ? 60 : 55, steps: i ? 9000 : 1200, bed: i ? `${plus(T, -i - 1)}T23:30` : `${T}T01:10`, floors: 0, deepMin: 90, sleepMin: 450 }])), c = cardsOf({ from: '', to: '', days, failed: [] }, T, 30), by = (id: string) => c.find((x) => x.m.id === id)!
  assert.equal(by('floors'), undefined); assert.equal(by('spo2'), undefined); assert.deepEqual([by('restingHr').line, by('restingHr').tone], ['Below your usual 60 bpm', 'good']); assert.deepEqual([by('steps').line, by('steps').tone], ['So far today · usual 9,000', '']); assert.deepEqual([write(by('bed').m, by('bed').last.v), by('bed').line, by('bed').tone], ['01:10', 'Later than your usual 23:30', 'bad']); assert.equal(by('deep').line, 'About your usual')
  assert.equal(new Set(METRICS.map((m) => m.name)).size, METRICS.length); assert.ok(METRICS.every((m) => m.means.length > 10)); assert.match(cardsOf({ from: '', to: '', days: { '2026-12-10': { weightKg: 70 } }, failed: [] }, T, 30)[0].line, /^On 10 Dec$/)
})
test('the key: alone, or out of any private link', () => { for (const t of ['abc_-9', ' abc_-9\n', 'https://a.b/api/ai/abc_-9', 'https://a.b/api/mcp/abc_-9?redact=health', 'https://a.b/#key=abc_-9']) assert.equal(keyIn(t), 'abc_-9', t); assert.equal(keyIn(''), '') })
test('the route opens only to the key in the header, and says nothing without it', async () => {
  const { GET } = await import('../server/stats.ts'), was = globalThis.fetch; let asked = 0; globalThis.fetch = (async (u: string | URL) => { asked++; return new Response(String(u).includes('oauth2') ? '{"access_token":"t","expires_in":3600}' : '{}') }) as typeof fetch
  try {
    const go = (h: Record<string, string>, q = '') => GET(new Request('https://x/api/stats' + q, { headers: h })), key = process.env.AI_SNAPSHOT_TOKEN!
    for (const r of [await go({}), await go({ authorization: 'Bearer wrong' }), await go({ 'x-api-key': key }), await go({}, `?k=${key}`)]) { assert.equal(r.status, 401); assert.deepEqual(Object.keys(await r.json()), ['message']) } assert.equal(asked, 0, 'Google is not asked')
    const ok = await go({ authorization: `Bearer ${key}` }); assert.equal(ok.status, 200); assert.match(ok.headers.get('cache-control')!, /no-store/); assert.equal(ok.headers.get('access-control-allow-origin'), null); assert.deepEqual((await ok.json()).failed, []); const n = asked; await go({ authorization: `Bearer ${key}` }); assert.equal(asked, n, 'asked again within minutes: the same answer')
  } finally { globalThis.fetch = was }
})
