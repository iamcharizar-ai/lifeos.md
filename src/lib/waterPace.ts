// Is the day's water on time? Pure. Two answers, because they are two questions:
//
//   where you stand   against an even line from waking to the finish: this many bottles should be gone by now
//   what comes next   what is left, spread evenly from the last drink to the finish. Every drink moves it, early or late
//
// The finish is an hour before the bedtime of your last few nights, and never past midnight: Google Health files a drink under the date it was drunk on,
// so one at half past twelve is the next day's. What no longer fits is let go: kidneys clear less than a litre an hour, so nothing here ever asks for more.
import { BOTTLE_ML } from './vitalHabits.ts'

interface NightTimes { bed?: string; wake?: string }
type Nights = Readonly<Record<string, NightTimes | undefined>>

export interface PaceIn {
  now: number
  goal: number
  /** all in minutes after the day's midnight */
  at: number
  /** the last drink; absent before the first */
  last?: number
  wake: number
  finish: number
}
export interface Pace {
  now: number
  goal: number
  state: 'done' | 'over' | 'behind' | 'on' | 'ahead'
  /** millilitres short of the even line, or past it */
  by: number
  left: number
  /** when the next bottle is due, and how many minutes ago that was (0: not yet) */
  next: number
  late: number
  /** minutes between bottles from here to the finish, once a late one is drunk */
  every: number
  finish: number
}

const DAY = 1440, NIGHTS = 7, BEFORE_BED = 60, GRACE = 15
const BED = 23 * 60 + 30, WAKE = 7 * 60 + 30
/** the most to ask for in an hour, millilitres */
export const HOURLY_MAX = 750

const minutes = (stamp: string | undefined): number | null => { const m = /(\d{2}):(\d{2})$/.exec(stamp ?? ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null }
const median = (xs: number[]): number => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2 }
const back = (day: string, n: number): string => new Date(Date.parse(`${day}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10)

/** When this day's drinking starts and ends, from the last seven nights the band read (the one that ended today among them). */
export function hoursOf(nights: Nights, today: string): { wake: number; finish: number; bed: number } {
  const last = Array.from({ length: NIGHTS }, (_, i) => nights[back(today, i)])
  const of = (k: 'bed' | 'wake'): number[] => last.flatMap((n) => { const m = minutes(n?.[k]); return m === null ? [] : [k === 'bed' && m < 12 * 60 ? m + DAY : m] })
  const beds = of('bed'), wakes = of('wake'), bed = beds.length ? median(beds) : BED
  return { bed, wake: minutes(nights[today]?.wake) ?? (wakes.length ? median(wakes) : WAKE), finish: Math.min(DAY, bed - BEFORE_BED) }
}

export function paceOf({ now, goal, at, last, wake, finish }: PaceIn): Pace {
  // up before the usual hour, or a drink before the band said so: the day began then. One in the small hours was last night's
  const start = Math.min(wake, at, last !== undefined && last > wake - 180 ? last : at), left = Math.max(0, goal - now), slot = Math.max(1, finish - start) / (goal / BOTTLE_ML)
  const gone = (t: number): number => Math.max(0, Math.min(goal, Math.floor((t - start) / slot) * BOTTLE_ML))
  // a bottle a few minutes late is not behind yet; once one is, all that is missing counts
  const short = gone(at - GRACE) - now, past = now - gone(at) - BOTTLE_ML
  const bottles = Math.ceil(left / BOTTLE_ML), from = Math.max(start, last ?? start), next = Math.floor((from + Math.max(0, finish - from) / Math.max(1, bottles)) / 5) * 5
  const over = left > BOTTLE_ML && left > (Math.max(0, finish - at) / 60) * HOURLY_MAX
  const state = left === 0 ? 'done' : over ? 'over' : short >= BOTTLE_ML / 2 ? 'behind' : past >= BOTTLE_ML / 2 ? 'ahead' : 'on'
  return { now, goal, state, by: state === 'behind' ? gone(at) - now : state === 'ahead' ? past : 0, left, next, late: left && !over ? Math.max(0, at - next) : 0, every: Math.max(5, Math.round(Math.max(0, finish - at) / Math.max(1, bottles - 1) / 5) * 5), finish }
}

export const hhmm = (min: number): string => { const m = ((Math.round(min) % DAY) + DAY) % DAY; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
export const amount = (ml: number): string => (ml < 1000 ? `${Math.round(ml)} ml` : `${+(ml / 1000).toFixed(2)} L`)
export const gap = (min: number): string => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`)
/** Where you stand, in a few words. */
export const standing = (p: Pace): string => (p.state === 'behind' ? `${amount(p.by)} behind` : p.state === 'ahead' ? `${amount(p.by)} ahead` : 'on pace')
/** What to do about it, in a few words: for the tile, the voice and the window. */
export const nextWord = (p: Pace): string => (p.state === 'over' ? 'sip, don’t chase' : p.late ? 'drink one now' : `next by ${hhmm(p.next)}`)
/** The whole of it, for the Water window. */
export function paceNote(p: Pace): string {
  if (p.state === 'done') return ''
  if (p.state === 'over') return `${amount(p.left)} no longer fits safely before ${hhmm(p.finish)}. Drink when you are thirsty and let the rest go.`
  const where = standing(p), many = p.left > BOTTLE_ML, rest = many ? `, then one every ${gap(p.every)}` : ''
  return `${where[0].toUpperCase()}${where.slice(1)}. ${p.late ? `One now${rest}` : `Next by ${hhmm(p.next)}`}, to finish by ${hhmm(p.finish)}.`
}
