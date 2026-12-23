// The sleep score, from NIGHT_FROM on: how long, the same hours as your other nights, at an hour the body expects, without gaps, and (lightly, because a
// wrist band only estimates them) deep and REM. It says in words what each part got and one thing to do tonight. Pure: the server scores a night with
// it (map.ts) and Life OS explains the same night with it, so the two cannot disagree. Tried on a month of real nights before the weights were set:
// ordinary nights 80-90, a night from 03:00 to noon under 60, five hours at dawn under 50. Regular hours: the National Sleep Foundation's panel, Sleep Health 2023.
export interface NightLike { bed?: string; wake?: string; sleepMin?: number; awakeMin?: number; deepMin?: number; remMin?: number }
export type PartId = 'length' | 'bed' | 'wake' | 'hours' | 'gaps' | 'stages'
/** `got` of `of` points; `say` is the reading itself */
export interface NightPart { id: PartId; name: string; got: number; of: number; say: string }
export interface Night { score: number; parts: NightPart[]; /** in bed by, tonight ("HH:MM") */ tonight: string | null; why: string }

/** Nights that end on this day or later are scored here; the earlier ones keep the score they were given (model.ts). */
export const NIGHT_FROM = '2026-12-24'
export const NIGHT_POINTS: Record<PartId, number> = { length: 30, bed: 14, wake: 13, hours: 18, gaps: 15, stages: 10 }
const NAME: Record<PartId, string> = { length: 'Time asleep', bed: 'Same bedtime', wake: 'Same wake time', hours: 'At night', gaps: 'Unbroken', stages: 'Deep and REM' }
/** enough sleep, and what counts for nothing (minutes) */
export const ENOUGH = 450, NONE = 180
/** where the hours should drift to: an evening's 22:30 and a morning's 06:30 */
const BED_AIM = 270, WAKE_AIM = 750
/** the middle of the night: full from 01:00 to 03:30, nothing three hours outside it */
const MID = [420, 570] as const, MID_FADE = 180
const FULL = 30, ZERO = 120, LAST = 7, FEW = 3

const clamp = (x: number) => Math.max(0, Math.min(1, x))
/** Minutes after 18:00, so an evening and the morning after it are on one line. */
const line = (stamp: string | undefined): number | null => { const m = /(\d{2}):(\d{2})$/.exec(stamp ?? ''); return m ? (Number(m[1]) * 60 + Number(m[2]) - 1080 + 1440) % 1440 : null }
const clock = (n: number): string => { const t = ((Math.round(n) + 1080) % 1440 + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }
const long = (m: number): string => { const h = Math.floor(m / 60), r = Math.round(m % 60); return [h ? `${h} h` : '', r || !h ? `${r} min` : ''].filter(Boolean).join(' ') }
const median = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2 }
const back = (day: string, n: number): string => new Date(Date.parse(day + 'T12:00:00Z') - n * 86_400_000).toISOString().slice(0, 10)

/** Minutes off your usual. Moving toward the hours to aim for is never held against you: only the other way is. */
const off = (mine: number, usual: number, aim: number): number => Math.max(0, Math.min(usual, aim) - mine, mine - Math.max(usual, aim))

export function nightOf(nights: Readonly<Record<string, NightLike | undefined>>, day: string): Night | null {
  const n = nights[day]; if (n?.sleepMin === undefined) return null
  const bed = line(n.bed), wake = line(n.wake), slept = n.sleepMin, before = Array.from({ length: LAST }, (_, i) => nights[back(day, i + 1)])
  const times = (k: 'bed' | 'wake') => before.flatMap((x) => { const t = line(x?.[k]); return t === null ? [] : [t] })
  const usual = (k: 'bed' | 'wake') => { const t = times(k); return t.length < FEW ? null : median(t) }
  const parts: NightPart[] = [], add = (id: PartId, share: number | null, say: string) => { if (share !== null) parts.push({ id, name: NAME[id], got: clamp(share) * NIGHT_POINTS[id], of: NIGHT_POINTS[id], say }) }
  add('length', (slept - NONE) / (ENOUGH - NONE), slept >= ENOUGH ? long(slept) : `${long(slept)} of ${long(ENOUGH)}`)
  for (const [k, mine, aim] of [['bed', bed, BED_AIM], ['wake', wake, WAKE_AIM]] as const) {
    const u = usual(k); if (mine === null || u === null) continue
    const o = off(mine, u, aim), d = Math.round(Math.abs(mine - u))
    add(k, 1 - (o - FULL) / (ZERO - FULL), `${clock(mine)}, ${d <= FULL ? 'about as usual' : `${long(d)} ${mine > u ? 'later' : 'earlier'} than usual`}`)
  }
  if (bed !== null && wake !== null && wake > bed) { const mid = (bed + wake) / 2; add('hours', 1 - Math.max(MID[0] - mid, mid - MID[1], 0) / MID_FADE, `the middle of it was ${clock(mid)}; best is ${clock(MID[0])} to ${clock(MID[1])}`) }
  if (n.awakeMin !== undefined && slept + n.awakeMin > 0) add('gaps', (slept / (slept + n.awakeMin) - 0.75) / 0.15, `${long(n.awakeMin)} awake`)
  if (n.deepMin !== undefined && n.remMin !== undefined && slept > 0) { const s = (n.deepMin + n.remMin) / slept; add('stages', s / 0.4, `${Math.round(s * 100)}% of the night; a band only estimates this`) }
  // what was not measured takes no part, rather than counting as good or bad
  const of = parts.reduce((a, p) => a + p.of, 0), score = Math.round((100 * parts.reduce((a, p) => a + p.got, 0)) / of)
  const worst = [...parts].sort((a, b) => b.of - b.got - (a.of - a.got))[0], late = parts.find((p) => p.id === 'hours')
  // tonight: your usual bedtime, early enough for enough sleep before your usual waking, and half an hour earlier while the nights run late
  const beds = [...times('bed'), ...(bed === null ? [] : [bed])], wakes = [...times('wake'), ...(wake === null ? [] : [wake])]
  let tonight: string | null = null
  if (beds.length) { const u = median(beds), shift = late && late.got < late.of * 0.9 ? 30 : 0; tonight = clock(Math.max(BED_AIM, Math.floor((Math.min(u, median(wakes) - ENOUGH - 20) - shift) / 15) * 15)) }
  const WHY: Record<PartId, string> = { length: 'Mostly it was too short.', bed: 'Mostly it was the bedtime: far from your other nights.', wake: 'Mostly it was the waking: far from your other mornings.', hours: 'Mostly it was the hour: too much of it was after sunrise.', gaps: 'Mostly it was broken up.', stages: 'Little deep or REM sleep.' }
  if (late && worst.id === 'hours' && bed !== null && wake !== null && (bed + wake) / 2 < MID[0]) WHY.hours = 'Mostly it was the hour: it was over too early in the night.'
  return { score, parts, tonight, why: worst.of - worst.got < 3 ? 'A good night all round.' : WHY[worst.id] }
}
