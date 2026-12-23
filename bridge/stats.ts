// Everything Google Health knows about a day, for the Stats screen. It is read when asked for and handed to whoever asked: nothing of it is written to
// the ledger, which every app's public key can read. Pure except for the fetcher it is given.
import { HEALTH_BASE, addDays, readHealth, type FetchLike } from './health.ts'
import { toVitals } from './map.ts'
import { emptyVitals, recovery, type VitalsDay } from './model.ts'

/** What the game's own rows do not hold. A field that was not measured is absent, never 0. */
export interface StatsDay extends Pick<VitalsDay, 'bed' | 'wake' | 'sleepMin' | 'awakeMin' | 'deepMin' | 'remMin' | 'lightMin' | 'steps' | 'distanceM' | 'kcal' | 'zoneMin' | 'restingHr' | 'hrv' | 'spo2' | 'respRate' | 'tempDev' | 'vo2max' | 'weightKg' | 'waterMl'> {
  recovery?: number; wakes?: number; bodyFat?: number; activeMin?: number; sitMin?: number; hrMin?: number; hrAvg?: number; hrMax?: number; hardMin?: number; floors?: number; eatKcal?: number; protein?: number; carbs?: number; fat?: number; fibre?: number
}
export interface Stats { from: string; to: string; days: Record<string, StatsDay>; /** kinds Google would not give this time */ failed: string[] }

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})
const num = (v: unknown): number | undefined => { const n = typeof v === 'string' && v.trim() ? Number(v.replace(/s$/, '')) : v; return typeof n === 'number' && Number.isFinite(n) ? n : undefined }
const r = (n: number | undefined, p = 0): number | undefined => (n === undefined ? undefined : Math.round(n * 10 ** p) / 10 ** p)
const mins = (v: unknown): number | undefined => { const s = num(v); return s === undefined ? undefined : Math.round(s / 60) }
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : [])

/** The day totals the bridge has no use for. `cap`: the longest range Google allows in one request (it says so itself, seen 23 Dec 2026). */
export const EXTRA: Record<string, { cap: number; read: (o: Obj) => Partial<StatsDay> }> = {
  'body-fat': { cap: 90, read: (o) => ({ bodyFat: r(num(obj(o.bodyFat).bodyFatPercentageAvg), 1) }) },
  'active-minutes': { cap: 14, read: (o) => { const l = list(obj(o.activeMinutes).activeMinutesRollupByActivityLevel); return l.length ? { activeMin: l.filter((x) => x.activityLevel !== 'LIGHT').reduce((n, x) => n + (num(x.activeMinutesSum) ?? 0), 0) } : {} } },
  'sedentary-period': { cap: 90, read: (o) => ({ sitMin: mins(obj(o.sedentaryPeriod).durationSum) }) },
  'heart-rate': { cap: 14, read: (o) => { const h = obj(o.heartRate); return { hrMin: r(num(h.beatsPerMinuteMin)), hrAvg: r(num(h.beatsPerMinuteAvg)), hrMax: r(num(h.beatsPerMinuteMax)) } } },
  'time-in-heart-rate-zone': { cap: 90, read: (o) => { const l = list(obj(o.timeInHeartRateZone).timeInHeartRateZones); return l.length ? { hardMin: Math.round(l.filter((x) => /VIGOROUS|PEAK/.test(String(x.heartRateZone))).reduce((n, x) => n + (num(x.duration) ?? 0), 0) / 60) } : {} } },
  floors: { cap: 90, read: (o) => ({ floors: r(num(obj(o.floors).countSum)) }) },
  'nutrition-log': {
    cap: 90, read: (o) => {
      const n = obj(o.nutritionLog), of = (k: string) => r(num(obj(list(n.nutrients).find((x) => x.nutrient === k)?.quantity).gramsSum)), kcal = r(num(obj(n.energy).kcalSum))
      return kcal ? { eatKcal: kcal, protein: of('PROTEIN'), carbs: r(num(obj(n.totalCarbohydrate).gramsSum)), fat: r(num(obj(n.totalFat).gramsSum)), fibre: of('DIETARY_FIBER') } : {}
    },
  },
}
const p2 = (n: unknown) => String(Number(n) || 0).padStart(2, '0')
const civil = (d: string) => ({ date: { year: Number(d.slice(0, 4)), month: Number(d.slice(5, 7)), day: Number(d.slice(8, 10)) }, time: { hours: 0, minutes: 0, seconds: 0, nanos: 0 } })
/** One rollup answer → day → what it said. */
export function extraDays(type: string, raw: unknown): Record<string, Partial<StatsDay>> {
  const out: Record<string, Partial<StatsDay>> = {}
  for (const row of list(obj(raw).rollupDataPoints)) {
    const d = obj(obj(row.civilStartTime).date), got = Object.fromEntries(Object.entries(EXTRA[type].read(row)).filter(([, v]) => v !== undefined))
    if (d.year && Object.keys(got).length) out[`${d.year}-${p2(d.month)}-${p2(d.day)}`] = got
  }
  return out
}
/** The range in pieces no longer than `cap` days. */
export function pieces(from: string, to: string, cap: number): [string, string][] {
  const out: [string, string][] = []
  for (let a = from; a <= to; a = addDays(a, cap)) { const b = addDays(a, cap - 1); out.push([a, b < to ? b : to]) }
  return out
}

/** Recovery compares a morning with the four weeks before it, so that much more is read and then left off. */
const BEFORE = 28, LANES = 8
export async function readStats(token: string, from: string, to: string, fetcher: FetchLike, base = HEALTH_BASE): Promise<Stats> {
  const start = addDays(from, -BEFORE), days: Record<string, StatsDay> = {}, failed = new Set<string>(), jobs: (() => Promise<void>)[] = []
  const put = (got: Record<string, object>) => { for (const [d, v] of Object.entries(got)) days[d] = { ...days[d], ...v } }
  const own = (kinds: Parameters<typeof readHealth>[5], a: string, b: string) => async () => {
    const got = await readHealth(token, a, b, fetcher, base, kinds); for (const k of Object.keys(got.failed)) failed.add(k)
    const v = toVitals(got.data); put(v)
    // how often the band saw you stir, for the night that was kept of those that ended that day
    for (const p of got.data.sleep?.dataPoints ?? []) { const d = String(p.end ?? '').slice(0, 10); if (typeof p.wakes === 'number' && v[d]?.wake === String(p.end).slice(0, 16)) put({ [d]: { wakes: p.wakes } }) }
  }
  for (const k of ['sleep', 'restingHr', 'hrv', 'spo2', 'respRate', 'tempDev', 'vo2max', 'weight'] as const) jobs.push(own([k], start, to))
  for (const k of ['steps', 'distance', 'zoneMinutes', 'hydration'] as const) for (const [a, b] of pieces(from, to, 90)) jobs.push(own([k], a, b))
  for (const [a, b] of pieces(from, to, 14)) jobs.push(own(['calories'], a, b))
  for (const type of Object.keys(EXTRA)) for (const [a, b] of pieces(from, to, EXTRA[type].cap)) jobs.push(async () => {
    try {
      const res = await fetcher(`${base}/users/me/dataTypes/${type}/dataPoints:dailyRollUp`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ range: { start: civil(a), end: civil(addDays(b, 1)) }, windowSizeDays: 1 }) })
      if (!res.ok) throw new Error(String(res.status)); put(extraDays(type, await res.json()))
    } catch { failed.add(type) }
  })
  let next = 0; await Promise.all(Array.from({ length: LANES }, async () => { while (next < jobs.length) await jobs[next++]() }))
  // a rollup answers 0 for a band that lay on the table: a day with no heart rate at all was not a day of sitting still
  for (const d of Object.values(days)) if (!failed.has('heart-rate') && d.hrAvg === undefined) { delete d.sitMin; delete d.hardMin }
  // and one that was worn, with no zone minutes in the answer, had none
  if (!failed.has('zoneMinutes')) for (const d of Object.values(days)) if (d.hrAvg !== undefined) d.zoneMin ??= 0
  const all = { ...emptyVitals(), days: days as Record<string, VitalsDay> }
  for (const d of Object.keys(days)) { if (d < from || d > to) continue; const x = recovery(all, d); if (x !== null) days[d].recovery = x }
  return { from, to, days: Object.fromEntries(Object.entries(days).filter(([d]) => d >= from && d <= to).sort(([a], [b]) => (a < b ? -1 : 1))), failed: [...failed] }
}
