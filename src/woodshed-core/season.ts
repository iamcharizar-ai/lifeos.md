// A season of guitar: one piece picked for it, short days, and where it is likely to be by the review date. The forecast is the coach itself run forward,
// at the pace you really keep, so it knows about every drill on the way.
import { ITEMS, ITEM_BY_ID, COLLECTIONS } from './course.ts'
import { analyse, needed, partsInPlay, picked, planDay, tempoFor, type Season, type View } from './coach.ts'
import { aimOf, checkpoints, foldAims, gapNote, gapOf, pace, plusDays, type Aim, type Route } from './horizon.ts'
import { joinsOf, rankIn } from './joins.ts'
import { FEEL_NAME, OWN_DAYS, foldShed, statsOf, type Item, type LedgerEvent } from './model.ts'
export type { Season } from './coach.ts'

const JOINS = joinsOf(ITEMS)
export const ALL_JOINS: Item[] = [...JOINS.values()].flat()
const JOIN_BY_ID = new Map(ALL_JOINS.map((j) => [j.id, j]))
/** An item of the course, or a join between two of them. */
export const findItem = (id: string): Item | undefined => ITEM_BY_ID.get(id) ?? JOIN_BY_ID.get(id)

export const SEASON_EVENTS = ['guitar', 'guitar_plan', 'guitar_short', 'aim'] as const
// `guitar_short` { items: JSON string[] }   today is these and no more; the latest for a day stands, and an empty list is the whole session again
export function foldSeason(state: Season, events: LedgerEvent[]): Season {
  let next = foldShed(state, events) as Season
  if (next !== state) next = { ...next, ...(state.aims ? { aims: state.aims } : {}), ...(state.short ? { short: state.short } : {}) }
  for (const ev of events) {
    if (ev.type !== 'guitar_short' || (next.short?.[ev.day] && next.short[ev.day].at >= ev.at)) continue
    try { const l = JSON.parse(String(ev.payload?.items ?? '')) as unknown; if (Array.isArray(l)) next = { ...next, short: { ...next.short, [ev.day]: { items: l.filter((x): x is string => typeof x === 'string'), at: ev.at } } } } catch { /* malformed: the day stays whole */ }
  }
  const had = next.aims ?? {}, aims = foldAims(had, events)
  return aims === had ? next : { ...next, aims }
}

/** Minutes of a short day. */
export const SHORT_MIN = 10
/** The part of a session worth keeping when there is no time for all of it: the piece first, then a drill, while they fit. What was already played on `day` stays, and takes none of the minutes. */
export function shortOf(plan: readonly string[], s: Season, day = ''): string[] {
  const had = (id: string) => Boolean(s.logs[id]?.[day]?.done), l = plan.filter((id) => !had(id)).map(findItem).filter((x): x is Item => Boolean(x)), v = analyse(ITEMS, s), fresh = l.filter((it) => (it.id.startsWith('join:') ? rankIn(it, s) : v.rank.get(it.id) ?? 0) < 3), song = fresh.filter((it) => it.lane === 'songs'), drill = fresh.filter((it) => it.lane !== 'songs')
  const out: Item[] = []; for (const it of [song[0], drill[0], song[1], ...l]) if (it && !out.includes(it) && (!out.length || out.reduce((n, x) => n + x.mins, 0) + it.mins <= SHORT_MIN)) out.push(it)
  return plan.filter((id) => had(id) || out.some((x) => x.id === id))
}
/** What today is: the short list when that was chosen, else the whole session. */
export const todayIs = (s: Season, plan: readonly string[], day: string): string[] => { const l = s.short?.[day]?.items.filter((id) => plan.includes(id)) ?? []; return l.length ? l : [...plan] }

// ── the way to the date ─────────────────────────────────────────────────────
export const practiceDays = (s: Season): string[] => [...new Set(Object.values(s.logs).flatMap((l) => Object.entries(l).filter(([, x]) => x.done).map(([d]) => d)))].sort()
/** The part the season is about: the one picked, else the first one being learned. */
export const seasonPart = (s: Season, v: View = analyse(ITEMS, s)): Item | undefined => picked(ITEMS, s, v) ?? ITEMS.find((it) => it.id === aimOf(s.aims, 'woodshed').pick[0]) ?? ITEMS.find((it) => it.id === partsInPlay(ITEMS, s, v)[0])
const before = (s: Season, day: string): Season => ({ ...s, logs: Object.fromEntries(Object.entries(s.logs).map(([id, l]) => [id, Object.fromEntries(Object.entries(l).filter(([d]) => d <= day))])) })

/** How often a log is a clean one: your own last thirty, held between a third and nine tenths; half until there are ten. */
export function cleanShare(s: Season): number {
  const l = Object.values(s.logs).flatMap((x) => Object.entries(x).filter(([, y]) => y.done && y.feel !== undefined).map(([d, y]) => [d, y.feel === 2] as const)).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 30)
  return l.length < 10 ? 0.5 : Math.max(0.33, Math.min(0.9, l.filter(([, c]) => c).length / l.length))
}
/** Days worth running ahead: beyond a year or so it says nothing, and takes a phone too long. A later date is told as things stand then. */
const FAR = 400
/** The coach run forward from `day`: so many days a week, so many logs clean. What it all looks like on each of `on`. */
function ahead(s: Season, day: string, on: readonly string[], perWeek: number, clean: number): Season[] {
  const end = plusDays(day, FAR), last = (on.at(-1) ?? day) < end ? on.at(-1) ?? day : end, out: Season[] = []; let run: Season = { ...s, plans: {} }, owed = 0, i = 0
  const got = new Map<string, number>()
  for (let d = plusDays(day, 1); d <= last; d = plusDays(d, 1)) {
    owed += perWeek / 7
    if (owed >= 1) {
      owed -= 1
      run = foldSeason(run, planDay(ITEMS, run, d).map((itemId): LedgerEvent => {
        const it = findItem(itemId)!, bpm = tempoFor(it, statsOf(it, run)), was = got.get(itemId) ?? 0, now = was + clean; got.set(itemId, now % 1)
        return { device: '~', at: `${d}T12:00:${String(i++ % 60).padStart(2, '0')}Z`, day: d, type: 'guitar', payload: { itemId, done: true, feel: now >= 1 - 1e-9 ? 2 : 1, ...(bpm ? { bpm } : {}) } }
      }))
    }
    if (on.includes(d)) out.push(run)
  }
  while (out.length < on.length) out.push(run)
  return out
}
/** Where a part stands, in a line. */
export function partLine(s: Season, part: Item): string {
  const v = analyse(ITEMS, s), st = v.stats.get(part.id)!, phrases = ITEMS.filter((it) => it.part === part.id), full = part.target ? ` at ${part.target} bpm` : ''
  if (st.ownedOn) return `The whole part, clean${full}`
  if (st.cleanDays > 0) return `The whole part, clean${full} on ${st.cleanDays} of ${part.own ?? OWN_DAYS} days`
  if (st.days > 0) return `The whole part${st.best ? `, clean at ${st.best} bpm` : ', being put together'}`
  const own = phrases.filter((p) => v.rank.get(p.id) === 3).length, joined = (JOINS.get(part.id) ?? []).filter((j) => rankIn(j, s) === 3).length
  if (own) return `${own} of ${phrases.length} phrases yours${joined ? `, ${joined === 1 ? 'one join' : `${joined} joins`} smooth` : ''}`
  const on = phrases.find((p) => (v.stats.get(p.id)?.days ?? 0) > 0)
  if (on) { const x = v.stats.get(on.id)!; return `${on.name.split(' · ').at(-1)}${x.best ? `, clean at ${x.best} bpm` : x.lastFeel !== undefined ? `, ${FEEL_NAME[x.lastFeel].toLowerCase()}` : ''}` }
  const need = [...needed(ITEMS, part.id)].map((id) => ITEM_BY_ID.get(id)!).filter((it) => it && it.part !== part.id), left = need.filter((it) => (v.rank.get(it.id) ?? 0) < 2).length
  return left ? `Getting ready for it: ${need.length - left} of ${need.length} drills solid` : 'Ready to begin'
}
/** A part by its full name. */
export const titleOf = (part: Item): string => { const c = COLLECTIONS.find((x) => x.key === part.collection); return c && !part.name.includes(c.title) ? `${c.title}: ${part.name}` : part.name }
export function seasonRoute(s: Season, day: string, aim: Aim = aimOf(s.aims, 'woodshed')): Route | null {
  const part = seasonPart(s); if (!part) return null
  const marks = checkpoints(aim), to = marks.filter((m) => m.day > day).map((m) => m.day), days = practiceDays(s), often = Math.max(1.5, Math.min(7, pace(days, day, 5))), share = cleanShare(s)
  const plain = ahead(s, day, to, often, share), good = ahead(s, day, to.slice(-1), Math.min(7, often + 1), Math.min(0.95, share + 0.2)), first = marks[0].day, st = statsOf(part, s)
  const lines = plain.map((x) => partLine(x, part)), tail = lines.at(-1) ?? partLine(s, part)
  return {
    id: part.id, title: titleOf(part), base: days.length ? partLine(before(s, first < day ? first : day), part) : null, now: partLine(s, part), expected: tail, stretch: good.length ? partLine(good[0], part) : tail,
    standard: part.target ? `Clean at ${part.target} bpm with the click, on ${part.own ?? OWN_DAYS} separate days, through the joins without stopping.` : `The whole of it clean on ${part.own ?? OWN_DAYS} separate days, without stopping.`,
    marks: marks.map((m) => ({ ...m, text: m.day <= day ? partLine(before(s, m.day), part) : lines[to.indexOf(m.day)] })),
    note: st.ownedOn ? 'It is yours. Pick the next one below.' : gapNote(gapOf(days, day)) ?? (share < 0.4 && days.length > 10 ? 'Most logs lately were not clean yet. Slower for a week gets there sooner.' : null),
  }
}
