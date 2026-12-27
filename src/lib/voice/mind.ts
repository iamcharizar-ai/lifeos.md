// What Life OS notices. Pure: the day as it stands and the ticks before it in, a mood and things worth saying out, the most important first. Nothing is
// stored and nothing is asked of a server: it reads the same ticks the list does.
//
//   what weighs   XP. A pillar let slide outweighs any number of chores, and of the pillars the ones that change the body come first.
//   what is fair  a day counts against a habit only if the habit was on the list, and only since the last comeback (five days without the app begin a new
//                 count). What a band fills in is never called skipped. Today is not a miss before it is over.
//   what it is for  every push names one thing to do next. After midnight there is one thing left to say, and that is bed. A short night takes the edge off.
import type { Tag } from '../../game-core/rules.ts'
import { BLOCK_NAME, type Block } from '../routines/rules.ts'
import { amount, gap, hhmm, nextWord, standing, type Pace } from '../waterPace.ts'
import { hash, poolOf, fill, say, type Kind, type Lines } from './lines.ts'

export type Mood = 'morning' | 'push' | 'harsh' | 'good' | 'done' | 'night'
type Vars = Record<string, string | number | undefined>
type TicksIn = Readonly<Record<string, Readonly<Record<string, unknown>>>>
/** One thing on today's list. `band`: filled in by the band or Google Health, so nobody skips it. */
export interface One { id: string; name: string; xp: number; tag: Tag | 'cardio'; pillar: boolean; block?: Block; /** first day of its present time on the list */ from: string; band?: true; /** the days of the week it is asked for (0 = Sunday); every day when absent */ on?: number[]; done: boolean; at?: string }
export interface World {
  today: string
  /** "HH:MM" on the wall; `late`: it is already the next date and the day has not ended */
  clock: string
  late: boolean
  list: One[]
  ticks: TicksIn
  night?: { score?: number; min?: number; /** in bed by, tonight */ tonight?: string } | null
  water?: Pace & { /** its row */ id: string }
  steps?: { now: number; goal: number }
  tasks?: { text: string; days: number; id: string }[]
  aim?: { name: string; have: number; days: number; left: number; id?: string } | null
  planned?: boolean
}
export interface Thought { key: string; head: string; kinds: Kind[]; vars: Vars; weight: number; target?: string }
export interface Speech { mood: Mood; head: string; line: string; target?: string; key: string }

const DAY = 86_400_000, noon = (d: string): number => Date.parse(`${d}T12:00:00Z`)
export const dayBack = (d: string, n: number): string => new Date(noon(d) - n * DAY).toISOString().slice(0, 10)
const between = (a: string, b: string): number => Math.round((noon(b) - noon(a)) / DAY)
/** how long a bottle that came due goes before everything else, minutes */
const DUE_FOR = 45
const LOOK = 120, BREAK = 5, AWAY = 3
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const weekday = (d: string): string => WEEKDAY[new Date(noon(d)).getUTCDay()]

/** Days in a row before today with nothing ticked by hand, and the day the present stretch of using the app began. */
export function presence(w: Pick<World, 'today' | 'ticks' | 'list'>): { gone: number; since: string } {
  const band = new Set(w.list.filter((o) => o.band).map((o) => o.id)), used = (d: string): boolean => Object.keys(w.ticks[d] ?? {}).some((k) => !band.has(k))
  let gone = 0, empty = 0, since = dayBack(w.today, LOOK), seen = false
  for (let n = 1; n <= LOOK; n++) {
    if (used(dayBack(w.today, n))) { empty = 0; seen = true; continue }
    empty++; if (!seen) gone++
    if (seen && empty >= BREAK) { since = dayBack(w.today, n - BREAK); break }
  }
  return { gone, since: gone >= BREAK ? w.today : since }
}
export interface Rec { /** days in a row not done, up to yesterday */ missed: number; streak: number; /** done at any time before today */ ever: boolean; /** days it could be done, since the count began */ of: number }
export function record(o: One, w: Pick<World, 'today' | 'ticks'>, since: string): Rec {
  const start = o.from > since ? o.from : since, did = (d: string): boolean => Boolean(w.ticks[d]?.[o.id]), of = Math.max(0, between(start, w.today))
  const asked = (d: string): boolean => !o.on || o.on.includes(new Date(noon(d)).getUTCDay())
  let missed = 0, streak = 0
  for (let n = 1; n <= of && !did(dayBack(w.today, n)); n++) if (asked(dayBack(w.today, n))) missed++
  while (streak < LOOK && did(dayBack(w.today, streak + 1))) streak++
  return { missed, streak, of, ever: Object.keys(w.ticks).some((d) => d < w.today && did(d)) }
}

const hourOf = (w: World): number => Number(w.clock.slice(0, 2))
const isBody = (o: One): boolean => o.tag === 'fitness' || o.tag === 'arbor' || o.tag === 'cardio'
/** The pillars that are up to the person: sleep is the band's. */
const pillarsOf = (w: World): One[] => w.list.filter((o) => o.pillar && !o.band)
const isTired = (w: World): boolean => Boolean(w.night && ((w.night.min !== undefined && w.night.min < 330) || (w.night.score !== undefined && w.night.score < 45)))

export function moodOf(w: World): Mood {
  const h = hourOf(w), body = w.list.filter(isBody), fit = body.filter((o) => o.done), pillars = pillarsOf(w), up = pillars.filter((o) => o.done)
  // past midnight with the day not ended. Up before five with a new day begun is a morning
  if (w.late) return 'night'
  if (body.length > 0 ? fit.length === body.length || (fit.length >= 2 && fit.some((o) => o.tag === 'fitness')) : pillars.length > 0 && up.length === pillars.length) return 'done'
  if (pillars.length > 0 && up.length === pillars.length) return 'done'
  if (fit.length || up.length) return 'good'
  if (!body.length && !pillars.length) { const all = w.list.reduce((n, o) => n + o.xp, 0), got = w.list.reduce((n, o) => n + (o.done ? o.xp : 0), 0); if (all && got / all >= 0.8) return 'done'; if (all && got / all >= 0.4) return 'good' }
  if (h < 11) return 'morning'
  const { since, gone } = presence(w)
  // on the day somebody comes back, nobody looks down on them
  if (gone >= AWAY) return 'push'
  if (h >= 18) return 'harsh'
  return !isTired(w) && body.some((o) => o.pillar && record(o, w, since).missed >= 2) ? 'harsh' : 'push'
}

const span = (min: number): string => (min % 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${Math.floor(min / 60)} h`)
/** Said while the big things are done: nothing that pushes. */
const CALM = new Set<string>(['just', 'open', 'better', 'bed', 'plan', 'rested', 'streak', 'task', 'water', 'morning'])

/** Everything worth saying now, the most important first. */
export function thoughtsOf(w: World, name?: string): Thought[] {
  const h = hourOf(w), mood = moodOf(w), out: Thought[] = [], { gone, since } = presence(w), pillars = pillarsOf(w), done = w.list.filter((o) => o.done && !o.band).length
  const add = (key: string, weight: number, head: string, kinds: Kind[], vars: Vars = {}, target?: string) => { out.push({ key, weight, head, kinds, vars, ...(target ? { target } : {}) }) }
  if (mood === 'night') {
    const worked = pillars.some((o) => o.done)
    add('night', 1000, `${w.clock}. ${worked ? 'Enough for today.' : 'Still awake.'}`, [worked ? 'nightDone' : 'night'])
    return out
  }
  const doable = w.list.filter((o) => !o.band && !o.done), recs = new Map(w.list.map((o) => [o.id, record(o, w, since)])), rec = (o: One): Rec => recs.get(o.id)!
  const base = (o: One): number => (o.pillar ? 200 : o.xp >= 30 ? 110 : o.xp >= 3 ? 45 : 25) + (o.tag === 'fitness' ? 90 : o.tag === 'arbor' || o.tag === 'cardio' ? 50 : 0)
  const varsOf = (o: One, more: Vars = {}): Vars => ({ habit: o.name, ...(o.xp >= 30 ? { xp: `${o.xp} XP` } : {}), ...more }), why = (o: One): Kind[] => (o.tag === 'routine' ? [] : [o.tag])

  // ── coming and going ──
  const back = gone >= AWAY && gone < LOOK
  if (back && done < 4) add('back', 450, `You are back. ${gone} days.`, ['back'])
  if (h < 11 && !back) {
    const y = dayBack(w.today, 1), was = pillars.filter((o) => o.from <= y), up = was.filter((o) => w.ticks[y]?.[o.id]).length, hi = `Morning${name ? `, ${name}` : ''}.`
    add('morning', done <= 2 ? 420 : 90, was.length && gone === 0 ? `${hi} ${up} of ${was.length} pillars yesterday.` : hi, was.length && gone === 0 ? (up * 2 >= was.length ? ['morningGood'] : up === 0 ? ['morningBad'] : ['morning']) : ['morning'])
  }
  if (w.night?.min !== undefined && isTired(w)) add('tired', h < 15 ? 300 : 60, `You slept ${span(w.night.min)}.`, ['tired'])
  else if ((w.night?.score ?? 0) >= 80 && h < 13) add('rested', 150, `Sleep: ${w.night!.score}.`, ['rested'])

  // ── what was just done, also in another app while this one was closed ──
  const [hh, mm] = w.clock.split(':').map(Number), nowMin = hh * 60 + mm
  const fresh = w.list.filter((o) => o.done && !o.band && o.xp >= 30 && o.at).map((o) => { const t = new Date(o.at!); return { o, ago: nowMin - (t.getHours() * 60 + t.getMinutes()) } }).filter((x) => x.ago >= 0 && x.ago <= 90).sort((a, b) => a.ago - b.ago)[0]
  if (fresh) add('just', 340, `${fresh.o.name}: done.`, ['just'], varsOf(fresh.o))

  // ── what is being let slide, and what is being kept ──
  let small = 0
  for (const o of [...doable].sort((a, b) => base(b) + rec(b).missed - base(a) - rec(a).missed)) {
    const r = rec(o), big = o.xp >= 30
    if (mood === 'done') { if (o.pillar) add(`open:${o.id}`, 80, `${o.name} is still open.`, ['open'], varsOf(o), o.id); continue }
    if (!back && r.missed >= (o.pillar ? 2 : 3) && (big || small++ < 2)) {
      const cold = mood === 'harsh' && big, w8 = base(o) + 12 * Math.min(r.missed, 7)
      if (!r.ever && o.xp >= 3) add(`slip:${o.id}`, w8, `${o.name}: not once yet.`, ['never', ...why(o)], varsOf(o, { n: r.missed }), o.id)
      else add(`slip:${o.id}`, w8, o.on ? `${o.name}: missed ${r.missed} times running.` : `${r.missed} days without ${o.name}.`, [cold ? 'slipCold' : 'slip', ...why(o)], varsOf(o, { n: r.missed }), o.id)
    }
    if (r.streak >= (o.xp >= 3 ? 3 : 5)) { const late = h >= 18; add(`streak:${o.id}`, (o.pillar ? 170 : big ? 110 : 35) + 3 * Math.min(r.streak, 20) + (late ? 90 : 0), late ? `${o.name}: ${r.streak} days, ending tonight.` : `${o.name}: ${r.streak} days in a row.`, [late ? 'streakLate' : 'streak'], varsOf(o, { n: r.streak, next: r.streak + 1 }), o.id) }
    if (big) {
      // the same day of the week, eight weeks back
      const same = Array.from({ length: 8 }, (_, i) => dayBack(w.today, 7 * (i + 1))).filter((d) => d >= o.from && d >= since), hit = same.filter((d) => w.ticks[d]?.[o.id]).length
      const month = Array.from({ length: 28 }, (_, i) => dayBack(w.today, i + 1)).filter((d) => d >= o.from && d >= since), usual = month.filter((d) => w.ticks[d]?.[o.id]).length
      if (same.length >= 4 && hit / same.length <= 0.25 && usual / month.length >= 0.5) add(`weekday:${o.id}`, 190, `You skip ${o.name} on ${weekday(w.today)}s.`, ['weekday'], varsOf(o), o.id)
    }
  }

  // ── the whole of it ──
  const open = pillars.filter((o) => !o.done).sort((a, b) => base(b) - base(a)), sum = open.reduce((n, o) => n + o.xp, 0)
  if (h >= 15 && open.length >= 2) add('left', 150 + (h - 15) * 14, `${sum} XP still on the table.`, ['left'], {}, open[0].id)
  const week = (from: number): number => Array.from({ length: 7 }, (_, i) => dayBack(w.today, from + i)).reduce((n, d) => n + pillars.filter((o) => w.ticks[d]?.[o.id]).length, 0)
  if (since <= dayBack(w.today, 14) && pillars.length) {
    const a = week(1), b = week(8)
    if (a - b >= 2) add('better', 140, `${a} pillars this week. ${b} the week before.`, ['better']); else if (b - a >= 3) add('worse', 130, `${a} pillars this week. ${b} the week before.`, ['worse'])
  }
  const lived = Array.from({ length: 7 }, (_, i) => dayBack(w.today, i + 1)).filter((d) => d >= since && w.ticks[d]), share = (blocks: Block[]): number | null => {
    const l = w.list.filter((o) => !o.band && o.block && blocks.includes(o.block)); let of = 0, got = 0
    for (const d of lived) for (const o of l) if (d >= o.from) { of++; if (w.ticks[d]?.[o.id]) got++ }
    return l.length >= 2 && of ? got / of : null
  }
  const early = share(['waking', 'morning']), evening = share(['evening'])
  if (lived.length >= 3 && early !== null && evening !== null && early >= 0.5 && evening <= 0.35) {
    const first = h >= 17 ? doable.find((o) => o.block === 'evening') : undefined
    add('evenings', h >= 16 ? 240 : 60, `Mornings ${Math.round(early * 100)}%. Evenings ${Math.round(evening * 100)}%.`, ['evenings'], {}, first?.id)
  }
  if (w.aim && w.aim.have < w.aim.days) { const need = w.aim.days - w.aim.have; if (need <= w.aim.left) add('aim', need === w.aim.left ? 230 : 70, `${w.aim.name}: ${w.aim.have} of ${w.aim.days} this week.`, ['aim'], {}, w.aim.id) }

  // ── the small things that have a time ──
  // water has a clock of its own. A bottle that has just come due goes first for a while, once: a pillar can wait half an hour, and this is one minute's work
  const wet = w.water
  if (wet?.state === 'over') add('water', 100, `Water: ${amount(wet.left)} left, ${wet.finish > nowMin ? `${gap(wet.finish - nowMin)} to go` : 'and the day is over'}.`, ['waterOver'])
  else if (wet && wet.state !== 'done') {
    const late = wet.late > 0, behind = wet.state === 'behind', w8 = late && wet.late <= DUE_FOR ? 400 : behind ? 200 + Math.min(100, wet.by / 10) : late ? 120 : 40
    add(w8 === 400 ? 'water:now' : 'water', w8, `Water: ${standing(wet)}. ${nextWord(wet).replace(/^./, (c) => c.toUpperCase())}.`, [late || behind ? 'water' : wet.state === 'ahead' ? 'waterAhead' : 'waterOn'], {}, late ? wet.id : undefined)
  }
  if (w.steps && h >= 16 && w.steps.now < w.steps.goal * 0.4) add('steps', 60, `${w.steps.now.toLocaleString('en-IN')} steps today.`, ['steps'])
  const old = [...(w.tasks ?? [])].filter((t) => t.days >= 2).sort((a, b) => b.days - a.days)[0]
  if (old) add('task', 50 + 6 * Math.min(old.days, 12), `“${old.text}”: ${old.days} days waiting.`, ['task'], {}, old.id)
  if (h >= 21 && w.night?.tonight) add('bed', 130 + (h - 21) * 60, `In bed by ${w.night.tonight}.`, ['bed'])
  if (h >= 21 && w.planned === false) add('plan', 95, 'Tomorrow has no plan yet.', ['plan'], {}, 'planning')
  return out.filter((t) => mood !== 'done' || CALM.has(t.key.split(':')[0])).sort((a, b) => b.weight - a.weight || (a.key < b.key ? -1 : 1))
}

const HEADS: Record<Mood, string[]> = {
  morning: ['A new day.', 'You are up.', 'Good. You came.', '{name}.'], push: ['Listen.', 'Still waiting.', 'One thing first.', 'Your move.', '{name}, listen.'], harsh: ['Pathetic.', 'Is that all we have?', 'Look at this day.', 'How dull.', 'Disappointing, {name}.'],
  good: ['Better.', 'Keep going.', 'Now finish it.', 'I see you.', 'Good, {name}.'], done: ['That is how it’s done.', 'Well fought.', 'Respect.', 'Strong.', 'Well done, {name}.'], night: ['Go to sleep.'],
}
const QUOTES: Record<Mood, Kind[]> = { morning: ['morning', 'push'], push: ['push'], harsh: ['harsh'], good: ['good'], done: ['done'], night: ['night'] }

/** What to say now. Every three hours it leads with something else that matters about as much; a tap goes on: something noticed, then a line, in turn. */
export function speak(w: World, own: Lines | null, tap: number): Speech {
  // with the big things done it opens with praise; what is still open is only there for whoever taps on
  const mood = moodOf(w), all = thoughtsOf(w, own?.name), turn = mood === 'done' && all[0]?.key !== 'just' ? tap + 1 : tap, slot = Math.floor(hourOf(w) / 3), seed = `${w.today}|${slot}`
  if (mood === 'night') { const t = all[0], l = poolOf(own, ...t.kinds).map((x) => fill(x, { name: own?.name })).filter((x): x is string => x !== null); return { mood, key: t.key, head: t.head, line: l[(hash(seed) + turn) % l.length] } }
  // the few that matter most take turns at going first; greeting, coming back and what was just done always do
  const lead = all.length ? all.filter((t) => t.weight >= all[0].weight * 0.75).slice(0, 3) : [], first = ['morning', 'back', 'just', 'tired', 'water:now'].includes(all[0]?.key) ? 0 : lead.length ? slot % lead.length : 0
  const order = lead.length ? [all[first], ...all.filter((_, i) => i !== first)] : []
  if (order.length && turn % 2 === 0) {
    const n = turn / 2, t = order[n % order.length]
    return { mood, key: t.key, head: t.head, line: say(own, t.kinds, t.vars, `${seed}|${t.key}|${Math.floor(n / order.length)}`), ...(t.target ? { target: t.target } : {}) }
  }
  const l = poolOf(own, ...QUOTES[mood]).map((x) => fill(x, { name: own?.name })).filter((x): x is string => x !== null), n = order.length ? (turn - 1) / 2 : turn, stride = l.length % 17 ? 17 : 19, heads = HEADS[mood].map((x) => fill(x, { name: own?.name })).filter((x): x is string => x !== null)
  return { mood, key: `line:${n}`, head: heads[(hash(seed) + n) % heads.length], line: l[(hash(seed) + n * stride) % l.length], ...(nextUp(w) && mood !== 'done' ? { target: nextUp(w)!.id } : {}) }
}

/** The one to do next: the biggest still open, the body first. */
export function nextUp(w: World): One | undefined {
  const rank = (o: One): number => o.xp * 10 + (o.tag === 'fitness' ? 3 : o.tag === 'arbor' ? 2 : o.tag === 'cardio' ? 1 : 0)
  return w.list.filter((o) => !o.done && !o.band && o.xp >= 30).sort((a, b) => rank(b) - rank(a))[0]
}

export interface Reaction { mood: Mood; head: string; line: string; big: boolean }
const MILES = new Set([3, 5, 7, 10, 14, 21, 30, 40, 50, 60, 75, 90, 100])
/** An answer to `id` being ticked just now. `w` is the day with it done. */
export function react(w: World, own: Lines | null, id: string): Reaction | null {
  const o = w.list.find((x) => x.id === id); if (!o || !o.done) return null
  const { since } = presence(w), r = record(o, w, since), n = r.streak + 1, seed = `${w.today}|${id}|${o.at ?? ''}`, big = o.xp >= 30, body = w.list.filter(isBody), pillars = pillarsOf(w)
  const part = o.block ? w.list.filter((x) => x.block === o.block && !x.band) : [], vars: Vars = { habit: o.name, ...(big ? { xp: `${o.xp} XP` } : {}), part: o.block ? BLOCK_NAME[o.block] : undefined }
  const said = (kinds: Kind[], head: string, loud: boolean, more: Vars = {}): Reaction => ({ mood: 'done', head, line: say(own, kinds, { ...vars, ...more }, seed), big: loud })
  if (w.list.length >= 3 && w.list.every((x) => x.done)) return said(['didPerfect'], 'Perfect day.', true)
  if (o.pillar && pillars.length >= 2 && pillars.every((x) => x.done)) return said(['didPillars'], 'Every pillar.', true)
  if (isBody(o) && body.length >= 2 && body.every((x) => x.done)) return said(['didBody'], 'The body is done.', true)
  if (!o.on && r.ever && r.missed >= (big ? 3 : 6)) return said(['didComeback'], `${o.name}. After ${r.missed} days.`, true, { n: r.missed })
  if (MILES.has(n) && (big || (o.xp >= 3 ? n >= 5 : n >= 7))) return said(['didStreak'], `${o.name}: ${n} days in a row.`, big || n >= 21, { n })
  if (part.length >= 3 && part.every((x) => x.done)) return said(['didPart'], `${BLOCK_NAME[o.block!]}: all done.`, true)
  return big ? said([o.pillar ? 'didPillar' : 'didCore'], `${o.name}. Done.`, o.pillar) : said(['didSmall'], o.name, false)
}
/** An answer to a drink just logged, here or in Google Health: where that leaves the day, and when the next one is due. */
export function reactWater(w: World, own: Lines | null): Reaction | null {
  const p = w.water; if (!p) return null
  const seed = `${w.today}|water|${p.now}`
  if (p.state === 'done') return { mood: 'done', head: `${amount(p.goal)}. All of it.`, line: say(own, ['didWaterAll'], {}, seed), big: true }
  if (p.state === 'over') return { mood: 'good', head: `${amount(p.now)} of ${amount(p.goal)}.`, line: 'That will do for today. Do not chase the rest.', big: false }
  return { mood: 'good', head: `${amount(p.now)}: ${standing(p)}.`, line: `Next by ${hhmm(p.next)}. ${say(own, ['didWater'], {}, seed)}`, big: false }
}
export const undone = (w: World, own: Lines | null, id: string): Reaction | null => { const o = w.list.find((x) => x.id === id); return o ? { mood: 'push', head: o.name, line: say(own, ['undo'], { habit: o.name }, `${w.today}|${id}|${w.clock}`), big: false } : null }
