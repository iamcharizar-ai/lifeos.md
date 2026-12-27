// What is due today, worked out from what was ticked before. Pure: a plan, the ticks and a day in; what to show out.
//
// A routine is an everyday habit with steps inside it. An item is something that comes round now and then. Either can carry a rule, and a rule never looks
// at the clock on the wall for "last time": it looks at the last tick. So something missed waits until it is done, never doubles, and what is counted
// "every so many days" is counted from the day it was done. An everyday step has no rule: missed, it simply lapses.
//
// Nothing personal is written here. What the routines are is data of the person who uses the app (store.ts), like their habits.
import { addDays } from '../../game-core/facts.ts'
import type { Ticks } from '../store.ts'

export const BLOCKS = ['waking', 'morning', 'day', 'gym', 'evening'] as const
export type Block = (typeof BLOCKS)[number]
export const BLOCK_NAME: Record<Block, string> = { waking: 'Waking', morning: 'Morning', day: 'Day', gym: 'Gym', evening: 'Evening' }

/** 0 is Sunday, as in Date. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6
/** How often, at one stage of a rule that changes: on these days of the week, or so many days after the last. */
export interface Pace { name: string; days?: Weekday[]; gap?: number }
export type Rule =
  /** on these days. Missed, it is still due the days after, until done; with `carry: false` it is gone when the day is */
  | { k: 'days'; on: Weekday[]; carry?: false }
  /** so many days after it was last done; the first time on `first`, or when the plan began */
  | { k: 'gap'; days: number; first?: string }
  /** `times` in all, `gap` days apart, then never again. Skipped days do not end it */
  | { k: 'course'; times: number; gap: number; first?: string }
  /** goes from one pace to the next, but only when asked and told yes. `slip`: a long break takes it back by itself */
  | { k: 'stages'; list: Pace[]; ask: { after: number; text: string; yes: string; no: string; again: number }; back?: string; slip?: true }

export interface Step {
  id: string
  text: string
  /** the fine detail, always on the screen: nobody should have to remember it */
  how?: string
  /** what pays off most. It never moves a step: they stand in the order they are done */
  star?: true
  rule?: Rule
  /** only shown on these days, whatever its rule says: a hair step on a wash day */
  on?: Weekday[]
  /** the part of looking after yourself it belongs to, when that is not its routine's */
  care?: Care
  /** a heading over it, when it differs from the step before */
  group?: string
  /** when this one is due it takes the place of that one */
  instead?: string
  /** not shown while one of these (a step here, or an item) is due or done today */
  unless?: string[]
  /** not shown once one of these was done today */
  notAfter?: string[]
  /** a line that changes each time it is done, in turn */
  cycle?: string[]
  /** a breathing pacer: seconds in, seconds out, for so many minutes */
  pace?: Breath
}
export interface Breath { in: number; out: number; minutes: number }
/** Looking after yourself, in four parts: the game's contests read how much of each was done (never what it was). Chores have none. */
export const CARES = ['skin', 'hair', 'body', 'smile'] as const
export type Care = (typeof CARES)[number]
export interface Routine { block?: Block; steps?: Step[]; care?: Care; /** this habit is creatine: its row says about how full the muscles are (lib/creatine.ts). `also`: the habit it was part of before `before` */ load?: { also?: string; before?: string } }
export interface Item { id: string; name: string; emoji: string; block?: Block; tier: 'basic' | 'standard' | 'core'; care?: Care; rule: Rule; steps?: Step[]; how?: string; cycle?: string[]; /** may be put off, and for how long is asked */ delay?: true; /** a checklist: each thing is ticked when it is, over as many days as it takes, and it is done when all are */ list?: true }
/** Something only counted, with a number a week not to pass, which goes down as it is kept. It is never asked about and pays nothing. */
export interface Count { id: string; name: string; steps: number[] }
/** Where a rule stands: its stage and since when, and until when it was told to keep quiet. */
export interface Mark { stage?: number; since?: string; quiet?: string; askAt?: string }
export interface Plan { v: 1; /** the first day it held */ from: string; routines: Record<string, Routine>; items: Item[]; counts?: Count[]; marks: Record<string, Mark>; /** the list as it was last arranged (order.ts): every row's key, and the part of the day of those that are neither a habit nor an item ('' = any time) */ rows?: { order: string[]; in: Record<string, Block | ''> } }

export const stepKey = (habitId: string, stepId: string): string => `s:${habitId}:${stepId}`
export const itemKey = (id: string): string => `r:${id}`
export const countKey = (id: string, n: number): string => `c:${id}:${n}`
export const weekdayOf = (day: string): Weekday => new Date(day + 'T12:00:00Z').getUTCDay() as Weekday
export const daysBetween = (a: string, b: string): number => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86_400_000)

/** The days `key` was ticked, oldest first, before `today`. */
export function doneBefore(ticks: Ticks, key: string, today: string): string[] {
  return Object.keys(ticks).filter((d) => d < today && ticks[d]?.[key]).sort()
}
/** The last of these weekdays up to and with `today`. */
function lastOn(on: readonly Weekday[], today: string): string | null {
  for (let n = 0; n < 7; n++) { const d = addDays(today, -n); if (on.includes(weekdayOf(d))) return d }
  return null
}
const onDays = (on: readonly Weekday[], carry: boolean, last: string | undefined, from: string, today: string): boolean => {
  const at = lastOn(on, today)
  return at !== null && at >= from && (carry ? !last || last < at : at === today)
}

/** A break this long takes a rule with `slip` back one stage; one longer than the second, to the start. */
export const SLIP_ONE = 14, SLIP_ALL = 28
/** The stage a rule is at today, a long break counted. */
export function stageOf(rule: Extract<Rule, { k: 'stages' }>, mark: Mark | undefined, last: string | undefined, today: string): number {
  const n = Math.max(0, Math.min(rule.list.length - 1, mark?.stage ?? 0)), away = rule.slip && last ? daysBetween(last, today) : 0
  return away > SLIP_ALL ? 0 : away >= SLIP_ONE ? Math.max(0, n - 1) : n
}

/** Is it due today, going by what was done before today? What is ticked today does not change the answer, so a row stays where it is once done. */
export function isDue(rule: Rule, key: string, plan: Plan, ticks: Ticks, today: string): boolean {
  const mark = plan.marks[key], done = doneBefore(ticks, key, today), last = done[done.length - 1]
  if (today < plan.from || (mark?.quiet && today < mark.quiet)) return false
  switch (rule.k) {
    case 'days': return onDays(rule.on, rule.carry !== false, last, plan.from, today)
    case 'gap': return last ? daysBetween(last, today) >= rule.days : today >= (rule.first ?? plan.from)
    case 'course': return done.length < rule.times && (last ? daysBetween(last, today) >= rule.gap : today >= (rule.first ?? plan.from))
    case 'stages': { const p = rule.list[stageOf(rule, mark, last, today)]; return p.days ? onDays(p.days, true, last, plan.from, today) : !last || daysBetween(last, today) >= (p.gap ?? 1) }
  }
}

/** The day it is next due, looking `far` days ahead; null when it is not within that. */
export function nextDue(rule: Rule, key: string, plan: Plan, ticks: Ticks, today: string, far = 400): string | null {
  const now = ticks[today]?.[key] ? { ...ticks } : ticks
  for (let n = ticks[today]?.[key] ? 1 : 0; n <= far; n++) { const d = addDays(today, n); if (isDue(rule, key, plan, now, d)) return d }
  return null
}

export interface Shown extends Step { key: string; /** it has a rule, so whether it was done is remembered */ kept: boolean; /** the line of `cycle` it is at */ turn?: string }
const turnOf = (cycle: string[] | undefined, key: string, ticks: Ticks, today: string): string | undefined => (cycle?.length ? cycle[doneBefore(ticks, key, today).length % cycle.length] : undefined)
/** The steps of a routine or an item today, in the order they are done. */
export function stepsToday(owner: string, steps: readonly Step[] | undefined, plan: Plan, ticks: Ticks, today: string): Shown[] {
  if (!steps?.length) return []
  const day = ticks[today] ?? {}, dow = weekdayOf(today), byId = new Map(steps.map((s) => [s.id, s]))
  const base = (s: Step): boolean => (!s.on || s.on.includes(dow)) && (!s.rule || isDue(s.rule, stepKey(owner, s.id), plan, ticks, today))
  const active = (id: string): boolean => {
    const s = byId.get(id); if (s) return base(s) || Boolean(day[stepKey(owner, id)])
    const it = plan.items.find((x) => x.id === id); return Boolean(it && (day[itemKey(id)] || isDue(it.rule, itemKey(id), plan, ticks, today)))
  }
  const doneToday = (id: string): boolean => Boolean(day[byId.has(id) ? stepKey(owner, id) : itemKey(id)])
  const on = steps.filter((s) => base(s) && !s.unless?.some(active) && !s.notAfter?.some(doneToday)), replaced = new Set(on.flatMap((s) => (s.instead ? [s.instead] : [])))
  return on.filter((s) => !replaced.has(s.id)).map((s) => { const key = stepKey(owner, s.id), turn = turnOf(s.cycle, key, ticks, today); return { ...s, key, kept: Boolean(s.rule || s.cycle), ...(turn ? { turn } : {}) } })
}

export interface DueItem extends Item { key: string; done: boolean; turn?: string; /** the day it should have been, when that has passed */ since: string | null }
/** What comes round today, and what was ticked today. */
export function itemsToday(plan: Plan, ticks: Ticks, today: string): DueItem[] {
  return plan.items.flatMap((it) => {
    const key = itemKey(it.id), done = Boolean(ticks[today]?.[key])
    if (!done && !isDue(it.rule, key, plan, ticks, today)) return []
    let since: string | null = null
    // how long it has waited: only as far back as it was due without a break
    // one that lapses with its day has never waited
    if (!done && !(it.rule.k === 'days' && it.rule.carry === false)) for (let n = 1; n <= 60; n++) { const d = addDays(today, -n); if (!isDue(it.rule, key, plan, ticks, d)) break; since = d }
    const turn = turnOf(it.cycle, key, ticks, today)
    return [{ ...it, key, done, since, ...(turn ? { turn } : {}) }]
  })
}

/** A checklist's things, and which are ticked this time round: since the last time it was finished. */
export function listOf(it: Item, ticks: Ticks, today: string): { step: Step; key: string; /** the days it was ticked this round */ on: string[] }[] {
  const past = doneBefore(ticks, itemKey(it.id), today), from = past[past.length - 1] ?? '', days = Object.keys(ticks).filter((d) => d > from && d <= today)
  return (it.steps ?? []).map((step) => { const key = stepKey(it.id, step.id); return { step, key, on: days.filter((d) => ticks[d][key]) } })
}

export interface Question { key: string; /** what it is about */ about: string; text: string; yes: string; no: string; again: number; to: number }
/** Every rule in the plan with what it belongs to. */
export function rulesOf(plan: Plan, nameOf: (habitId: string) => string | undefined): { key: string; rule: Rule; name: string }[] {
  return [
    ...Object.entries(plan.routines).flatMap(([id, r]) => { const home = nameOf(id); return home === undefined ? [] : (r.steps ?? []).flatMap((s) => (s.rule ? [{ key: stepKey(id, s.id), rule: s.rule, name: s.text }] : [])) }),
    ...plan.items.flatMap((it) => [{ key: itemKey(it.id), rule: it.rule, name: it.name }, ...(it.steps ?? []).flatMap((s) => (s.rule ? [{ key: stepKey(it.id, s.id), rule: s.rule, name: s.text }] : []))]),
  ]
}
/** Rules ready for their next stage: kept to for long enough, and not only waited out. */
export function questions(plan: Plan, ticks: Ticks, today: string, nameOf: (habitId: string) => string | undefined): Question[] {
  return rulesOf(plan, nameOf).flatMap(({ key, rule, name }) => {
    if (rule.k !== 'stages') return []
    const mark = plan.marks[key], done = doneBefore(ticks, key, addDays(today, 1)), last = done[done.length - 1], n = stageOf(rule, mark, last, today), since = mark?.since ?? plan.from, p = rule.list[n]
    if (n >= rule.list.length - 1 || n !== (mark?.stage ?? 0) || today < addDays(since, rule.ask.after) || (mark?.askAt && today < mark.askAt)) return []
    const wanted = (rule.ask.after / 7) * (p.days ? p.days.length : 7 / (p.gap ?? 1))
    return done.filter((d) => d >= since).length >= wanted * 0.6 ? [{ key, about: name, text: rule.ask.text, yes: rule.ask.yes, no: rule.ask.no, again: rule.ask.again, to: n + 1 }] : []
  })
}

const withMark = (plan: Plan, key: string, m: Mark): Plan => ({ ...plan, marks: { ...plan.marks, [key]: { ...plan.marks[key], ...m } } })
/** The answer to a question: yes goes on to the next stage, no asks again later. */
export const answered = (plan: Plan, q: Question, yes: boolean, today: string): Plan => withMark(plan, q.key, yes ? { stage: q.to, since: today, askAt: undefined } : { askAt: addDays(today, q.again) })
/** To a stage by hand: back when it is too much, or anywhere from the editor. */
export const toStage = (plan: Plan, key: string, n: number, today: string): Plan => withMark(plan, key, { stage: n, since: today, askAt: undefined })
/** Not now: due again in so many days. */
export const putOff = (plan: Plan, key: string, days: number, today: string): Plan => withMark(plan, key, { quiet: addDays(today, days) })
/** What a tick changes besides itself: a long break has taken the rule back, and from now on that is where it stands. */
export function settled(plan: Plan, key: string, rule: Rule, ticks: Ticks, today: string): Plan {
  if (rule.k !== 'stages') return plan
  const done = doneBefore(ticks, key, today), n = stageOf(rule, plan.marks[key], done[done.length - 1], today)
  return n === (plan.marks[key]?.stage ?? 0) ? plan : toStage(plan, key, n, today)
}

/** For each part of looking after yourself that has anything today: how much of it was done, 0 to 1. A finished routine counts whole, but for the steps with a rule that were left out. */
export function careToday(plan: Plan, ticks: Ticks, today: string, live: ReadonlySet<string>): Partial<Record<Care, number>> {
  const sum: Partial<Record<Care, [number, number]>> = {}, day = ticks[today] ?? {}
  const add = (c: Care | undefined, ok: boolean, weight = 1): void => { if (!c) return; const s = (sum[c] ??= [0, 0]); s[0] += ok ? weight : 0; s[1] += weight }
  for (const [id, r] of Object.entries(plan.routines)) {
    if (!live.has(id)) continue
    const done = Boolean(day[id]); add(r.care, done, 2)
    const own = new Set<Care>()
    for (const s of stepsToday(id, r.steps, plan, ticks, today)) { const c = s.care ?? r.care; if (s.kept) add(c, Boolean(day[s.key])); else if (s.care && s.care !== r.care && !own.has(s.care)) { own.add(s.care); add(s.care, done) } }
  }
  // one still waiting from an earlier day was counted on the day it came
  for (const it of itemsToday(plan, ticks, today)) if (it.done || !it.since) add(it.care, it.done)
  return Object.fromEntries(Object.entries(sum).map(([c, [n, of]]) => [c, Math.round((n / of) * 100) / 100]))
}

// ── a number a week ──
const mondayOf = (day: string): string => addDays(day, -((weekdayOf(day) + 6) % 7))
export const countOn = (c: Count, ticks: Ticks, day: string): number => Object.keys(ticks[day] ?? {}).filter((k) => k.startsWith(`c:${c.id}:`)).length
/** This week's number, and the most it should be: two weeks in a row within it bring it down one, two over it take it back up. One bad week changes nothing. */
export function countNow(c: Count, plan: Plan, ticks: Ticks, today: string): { have: number; most: number } {
  const week = (m: string): number => Array.from({ length: 7 }, (_, i) => countOn(c, ticks, addDays(m, i))).reduce((a, b) => a + b, 0), now = mondayOf(today)
  let at = 0, good = 0, bad = 0
  // the week the plan began in is not judged: it was not a whole one
  for (let m = addDays(mondayOf(plan.from), 7); m < now; m = addDays(m, 7)) {
    if (week(m) <= c.steps[at]) { good++; bad = 0 } else { bad++; good = 0 }
    if (good === 2) { at = Math.min(c.steps.length - 1, at + 1); good = 0 }
    if (bad === 2) { at = Math.max(0, at - 1); bad = 0 }
  }
  return { have: week(now), most: c.steps[at] }
}

// ── in words ──
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], SHORT = DAY.map((d) => d.slice(0, 3))
const every = (n: number): string => (n === 1 ? 'Every day' : n === 7 ? 'Every week' : n % 7 === 0 && n < 70 ? `Every ${n / 7} weeks` : n === 365 ? 'Once a year' : `Every ${n} days`)
const onSaid = (on: readonly Weekday[]): string => (on.length === 7 ? 'Every day' : on.length === 1 ? `${DAY[on[0]]}s` : [...on].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => SHORT[d]).join(', '))
export function ruleSaid(rule: Rule, mark?: Mark): string {
  switch (rule.k) {
    case 'days': return onSaid(rule.on)
    case 'gap': return every(rule.days)
    case 'course': return rule.times === 1 ? 'Once' : `${rule.times} times, ${every(rule.gap).toLowerCase()}`
    case 'stages': return rule.list[Math.max(0, Math.min(rule.list.length - 1, mark?.stage ?? 0))].name
  }
}
/** "today", "tomorrow", "in 5 days", "in 3 weeks" */
export function awaySaid(day: string, today: string): string {
  const n = daysBetween(today, day)
  return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : n < 14 ? `in ${n} days` : n < 60 ? `in ${Math.round(n / 7)} weeks` : `in ${Math.round(n / 30)} months`
}
