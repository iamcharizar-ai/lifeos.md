// What the Stats screen shows: each reading once, what it means in plain words, and how the latest compares with your own usual. Pure.
import type { Stats, StatsDay } from '../../bridge/stats.ts'

export type Group = 'Heart' | 'Sleep' | 'Body' | 'Moving' | 'Food'
export const GROUPS: readonly Group[] = ['Heart', 'Sleep', 'Body', 'Moving', 'Food']
export interface Metric { id: string; group: Group; name: string; unit: string; read: (d: StatsDay) => number | undefined; means: string; /** which way is good; none when neither is */ good?: 'up' | 'down'; /** adds up through the day, so today is only so far */ adds?: true; /** how it is written */ as?: 'time' | 'clock'; /** a change smaller than this is no change (default 5% of the usual) */ slack?: number }

/** Minutes after 18:00, so one evening and the morning after it are on one line. */
const evening = (stamp: string | undefined): number | undefined => { const m = /T(\d{2}):(\d{2})$/.exec(stamp ?? ''); return m ? (Number(m[1]) * 60 + Number(m[2]) + 360) % 1440 : undefined }
const share = (part: number | undefined, d: StatsDay): number | undefined => (part === undefined || !d.sleepMin ? undefined : Math.round((part / d.sleepMin) * 100))

export const METRICS: readonly Metric[] = [
  { id: 'recovery', group: 'Heart', name: 'Recovery', unit: '', read: (d) => d.recovery, good: 'up', slack: 8, means: 'Worked out here from heart rate variability, resting heart rate and sleep, each against your own last four weeks. Around 50 is your normal; well below it is a day to go easier.' },
  { id: 'restingHr', group: 'Heart', name: 'Resting heart rate', unit: ' bpm', read: (d) => d.restingHr, good: 'down', slack: 2, means: 'Beats a minute at rest. 60 to 100 is the usual adult range, and fit people are often lower. It falls over months of cardio, and jumps for a few days with illness, alcohol, heat or poor sleep.' },
  { id: 'hrv', group: 'Heart', name: 'Heart rate variability', unit: ' ms', read: (d) => d.hrv, good: 'up', means: 'How much the gap between beats varies while you sleep. Only your own trend means anything: compare it with nobody. Lower for days usually means strain or too little rest.' },
  { id: 'hrMax', group: 'Heart', name: 'Highest heart rate', unit: ' bpm', read: (d) => d.hrMax, adds: true, means: 'The hardest your heart worked that day, as the wrist saw it. A single odd peak is often the band slipping.' },
  { id: 'hrAvg', group: 'Heart', name: 'Average heart rate', unit: ' bpm', read: (d) => d.hrAvg, adds: true, slack: 3, means: 'Over the whole day, sleep and training included, so it is higher on days you move more.' },
  { id: 'vo2max', group: 'Heart', name: 'VO2 max', unit: '', read: (d) => d.vo2max, good: 'up', slack: 1, means: 'How much oxygen you can use at full effort: the best single number for cardio fitness. A band only estimates it, so watch the months, not the days.' },
  { id: 'sleepMin', group: 'Sleep', name: 'Time asleep', unit: '', as: 'time', read: (d) => d.sleepMin, good: 'up', slack: 20, means: 'Adults need about 7 to 9 hours. Your sleep score counts 7 h 30 min as enough.' },
  { id: 'bed', group: 'Sleep', name: 'Fell asleep', unit: '', as: 'clock', read: (d) => evening(d.bed), good: 'down', slack: 20, means: 'A flat line is the goal: the same time every night. Drifting later costs sleep score.' },
  { id: 'wake', group: 'Sleep', name: 'Woke up', unit: '', as: 'clock', read: (d) => evening(d.wake), slack: 20, means: 'The same time every morning, weekends too, is what sets the body clock.' },
  { id: 'deep', group: 'Sleep', name: 'Deep sleep', unit: '%', read: (d) => share(d.deepMin, d), slack: 4, means: 'Share of the night. Often about 10 to 25%, mostly early in the night. A wrist band estimates it from movement and pulse, so read the trend, not one night.' },
  { id: 'rem', group: 'Sleep', name: 'REM sleep', unit: '%', read: (d) => share(d.remMin, d), slack: 4, means: 'Share of the night. Dream sleep, often about 20 to 25%, mostly toward morning. Cutting a night short cuts this first. It is an estimate too.' },
  { id: 'awakeMin', group: 'Sleep', name: 'Awake in the night', unit: ' min', read: (d) => d.awakeMin, good: 'down', slack: 8, means: 'Some is normal, and most of it is never remembered.' },
  { id: 'wakes', group: 'Sleep', name: 'Stirred', unit: ' times', read: (d) => d.wakes, good: 'down', slack: 4, means: 'Short restless moments and wakings. Shown, not scored: it hardly changes from night to night.' },
  { id: 'respRate', group: 'Sleep', name: 'Breathing rate', unit: ' a min', read: (d) => d.respRate, slack: 1, means: 'Breaths a minute asleep. 12 to 20 is usual and yours should barely move. A clear jump can come a day before you feel ill.' },
  { id: 'spo2', group: 'Sleep', name: 'Blood oxygen', unit: '%', read: (d) => d.spo2, slack: 1.5, means: '95 to 100% is usual. A wrist reads a little low at times. Below 90 on many nights is worth telling a doctor.' },
  { id: 'tempDev', group: 'Sleep', name: 'Skin temperature', unit: '°', read: (d) => d.tempDev, slack: 0.5, means: 'Degrees above or below your own normal at night. A warm room does it, and so does the start of a fever.' },
  { id: 'weightKg', group: 'Body', name: 'Weight', unit: ' kg', read: (d) => d.weightKg, slack: 0.5, means: 'A day can swing by a kilo or more on water and food alone. Only the line over weeks is you.' },
  { id: 'bodyFat', group: 'Body', name: 'Body fat', unit: '%', read: (d) => d.bodyFat, slack: 1, means: 'From your scale, which guesses it with a small current. It can be several points off and moves with water, so weigh in at the same time of day and watch the direction.' },
  { id: 'steps', group: 'Moving', name: 'Steps', unit: '', read: (d) => d.steps, good: 'up', adds: true, means: 'Your goal is 10,000. Most of the health benefit is already there by about 7,000 to 8,000.' },
  { id: 'distanceM', group: 'Moving', name: 'Distance', unit: ' km', read: (d) => (d.distanceM === undefined ? undefined : Math.round(d.distanceM / 100) / 10), good: 'up', adds: true, means: 'Everything on foot, worked out from your steps, plus recorded runs and rides.' },
  { id: 'floors', group: 'Moving', name: 'Floors climbed', unit: '', read: (d) => d.floors, good: 'up', adds: true, means: 'About three metres up counts as one.' },
  { id: 'activeMin', group: 'Moving', name: 'Active time', unit: '', as: 'time', read: (d) => d.activeMin, good: 'up', adds: true, means: 'Minutes of at least moderate effort: a brisk walk or harder.' },
  { id: 'zoneMin', group: 'Moving', name: 'Zone minutes', unit: '', read: (d) => d.zoneMin, good: 'up', adds: true, slack: 5, means: 'Minutes with a raised heart rate; hard ones count double. The common advice, 150 moderate minutes a week, is about 22 a day.' },
  { id: 'hardMin', group: 'Moving', name: 'Hard minutes', unit: ' min', read: (d) => d.hardMin, good: 'up', adds: true, slack: 2, means: 'Minutes with your heart rate in the vigorous and peak zones: intervals show up here.' },
  { id: 'sitMin', group: 'Moving', name: 'Sitting still', unit: '', as: 'time', read: (d) => d.sitMin, good: 'down', adds: true, slack: 30, means: 'Long still stretches, sleep not always left out. Breaking it up helps: stand and walk for two minutes each hour.' },
  { id: 'kcal', group: 'Moving', name: 'Energy burned', unit: ' kcal', read: (d) => d.kcal, adds: true, means: 'All day, being alive included. A band can be off by a fifth or more, so do not eat by it.' },
  { id: 'waterMl', group: 'Food', name: 'Water', unit: ' L', read: (d) => (d.waterMl === undefined ? undefined : Math.round(d.waterMl / 100) / 10), good: 'up', adds: true, means: 'Only what you logged.' },
  { id: 'eatKcal', group: 'Food', name: 'Eaten', unit: ' kcal', read: (d) => d.eatKcal, adds: true, means: 'Only days with food logged. A half-logged day looks like a small one.' },
  { id: 'protein', group: 'Food', name: 'Protein', unit: ' g', read: (d) => d.protein, good: 'up', adds: true, means: 'For building muscle, about 1.6 to 2.2 g for each kilo you weigh.' },
  { id: 'carbs', group: 'Food', name: 'Carbs', unit: ' g', read: (d) => d.carbs, adds: true, means: 'The fuel for hard sets and intervals.' },
  { id: 'fat', group: 'Food', name: 'Fat', unit: ' g', read: (d) => d.fat, adds: true, means: 'Needed for hormones; about a quarter of what you eat is plenty.' },
  { id: 'fibre', group: 'Food', name: 'Fibre', unit: ' g', read: (d) => d.fibre, good: 'up', adds: true, means: 'Aim for about 30 g. Chia and isabgol count, if you log them.' },
]

export const write = (m: Metric, v: number): string => {
  if (m.as === 'time') { const n = Math.round(v), h = Math.floor(n / 60); return h ? `${h} h ${n % 60} min` : `${n} min` }
  if (m.as === 'clock') { const n = (Math.round(v) - 360 + 1440) % 1440; return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}` }
  return `${m.id === 'tempDev' && v > 0 ? '+' : ''}${v.toLocaleString('en-IN', { maximumFractionDigits: 1 })}${m.unit}`
}
const median = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y), n = a.length >> 1; return a.length % 2 ? a[n] : (a[n - 1] + a[n]) / 2 }
const plus = (day: string, n: number): string => new Date(Date.parse(day + 'T12:00:00Z') + n * 86_400_000).toISOString().slice(0, 10)

export interface Card { m: Metric; points: { day: string; v: number }[]; last: { day: string; v: number }; /** the middle of the four weeks before the latest; null until there is a week of them */ usual: number | null; /** in words: against the usual, or that today is not over */ line: string; tone: 'good' | 'bad' | '' }
/** The cards for the last `span` days. A reading with nothing in them is left out. */
export function cardsOf(s: Stats, today: string, span: number): Card[] {
  const from = plus(today, 1 - span)
  return METRICS.flatMap((m): Card[] => {
    const all = Object.entries(s.days).flatMap(([day, d]) => { const v = m.read(d); return v === undefined ? [] : [{ day, v }] }).sort((a, b) => (a.day < b.day ? -1 : 1)), points = all.filter((p) => p.day >= from)
    if (!points.length || points.every((p) => p.v === 0)) return []
    const last = points[points.length - 1], before = all.filter((p) => p.day < last.day && p.day >= plus(last.day, -28)).map((p) => p.v), usual = before.length >= 7 ? median(before) : null
    if (m.adds && last.day === today) return [{ m, points, last, usual, line: usual === null ? 'So far today' : `So far today · usual ${write(m, usual)}`, tone: '' }]
    const when = last.day === today || last.day === plus(today, -1) ? '' : `On ${new Date(last.day + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · `
    if (usual === null) return [{ m, points, last, usual, line: when ? when.slice(0, -3) : '', tone: '' }]
    const d = last.v - usual, same = Math.abs(d) <= (m.slack ?? Math.abs(usual) * 0.05), way = d > 0 ? 'up' : 'down'
    return [{ m, points, last, usual, line: when + (same ? 'About your usual' : m.as === 'clock' ? `${d > 0 ? 'Later' : 'Earlier'} than your usual ${write(m, usual)}` : `${d > 0 ? 'Above' : 'Below'} your usual ${write(m, usual)}`), tone: same || !m.good ? '' : m.good === way ? 'good' : 'bad' }]
  })
}

// ── the private key, on this device only ──
const KEY = 'lifeos.statskey.v1'
/** From what was pasted: the key alone, or any of the private links it is part of. */
export const keyIn = (text: string): string => { const t = text.trim(), h = /[#&?]key=([^&\s]+)/.exec(t)?.[1]; return decodeURIComponent(h ?? t.split('?')[0].replace(/\/+$/, '').split('/').pop() ?? '') }
export const statsKey = (): string => { try { return localStorage.getItem(KEY) ?? '' } catch { return '' } }
export const keepKey = (k: string): void => { try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY) } catch { /* only for this visit */ } }
/** A link ending in #key=… is opened once on a device: the key is kept and taken off the address, which never reached a server. */
export function takeKey(): boolean { if (!/^#key=/.test(location.hash)) return false; keepKey(keyIn(location.hash)); history.replaceState(history.state, '', location.pathname + location.search); return true }
