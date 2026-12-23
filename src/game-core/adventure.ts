// Adventures: a new game beside the one you have, over the same life. Pure, no DOM.
//
// Nothing is ever cleared. A row in the shared ledger chooses which adventure the days from the next morning on belong to, and each day belongs to exactly
// one: work done on it pays that one and no other. The first adventure is every row there ever was. While another is played it rests: its days stop, and
// if it is gone back to they go on from the next one, as it was left.
//
// What is real is shared by all of them: ticks, workouts, practice, sleep, steps, the habit list. What is done in a game is not. An action in any
// adventure but the first travels in an envelope that names it ({ what: 'save', save, row }), so it can never be read as an action in another one, whatever
// is being played when it arrives; and an app from before adventures reads the envelope as nothing at all.
import { USE_EVENT } from './events.ts'
import { BOSS_DAY_EVENT, CARD_EVENT } from './boss.ts'
import { addDays } from './facts.ts'
import { journeyFrom, opensOn, type JourneyRow } from './journey.ts'
import { starterSaid } from './story.ts'

export const FIRST = 'first'
export const CHOOSE = 'adventure'
export const ENVELOPE = 'save'
/** Who can be chosen to begin with. */
export const STARTERS = ['bulbasaur', 'charmander', 'squirtle'] as const
export type Starter = (typeof STARTERS)[number]
export const isStarter = (x: unknown): x is Starter => typeof x === 'string' && (STARTERS as readonly string[]).includes(x)

/** Days of one adventure: from the first up to, not including, the second. */
export interface Span { from: string; to: string | null }
export interface Adventure { id: string; /** its first day; null for the first adventure, which began with the game */ from: string | null; starter?: Starter; spans: Span[] }
type Row = JourneyRow
const GAME_ROWS: ReadonlySet<string> = new Set([USE_EVENT, CARD_EVENT, BOSS_DAY_EVENT])

export const isChoice = (e: Row): boolean => e.type === USE_EVENT && e.payload?.what === CHOOSE
const isEnvelope = (e: Row): boolean => e.type === USE_EVENT && e.payload?.what === ENVELOPE
const num = (): string => Math.random().toString(36).slice(2, 10)
export interface Choice { uid: string; what: string; to: string; prev: string; tz: number; n: string; item?: string }
/** The row that begins a new adventure. `head`: the adventure last chosen, as this device knows it. */
export const chooseNew = (head: string, starter: Starter, now: Date): Choice => ({ uid: '', what: CHOOSE, to: 'new', prev: head, item: starter, tz: -now.getTimezoneOffset(), n: num() })
/** The row that goes back to one there is already. */
export const chooseOld = (head: string, id: string, now: Date): Choice => ({ uid: '', what: CHOOSE, to: id, prev: head, tz: -now.getTimezoneOffset(), n: num() })

export interface Adventures { all: Adventure[]; /** chosen last, whether or not its morning has come */ head: string; /** the morning `head` opens, when it is not here yet */ opens: { id: string; day: string } | null; /** chosen on this device and not stamped by the server yet */ waiting: boolean }
/**
 * Every adventure on a ledger. Only rows the server has stamped count, in the order of its stamps, and each opens the morning after its stamp: a choice can
 * reach forward, never back over days already played.
 * A row says which adventure it was chosen over, and one chosen over another than the last is dropped: a second phone that was offline when the first began
 * an adventure must not, days later, begin another on top of it.
 */
export function adventuresOf(rows: readonly Row[], today: string): Adventures {
  const first: Adventure = { id: FIRST, from: null, spans: [] }, known = new Map<string, Adventure>([[FIRST, first]])
  const said = rows.filter(isChoice), stamped = said.filter((e) => Number.isFinite(Date.parse(e.inserted_at ?? '')))
  stamped.sort((a, b) => Date.parse(a.inserted_at!) - Date.parse(b.inserted_at!) || ((a.id ?? '') < (b.id ?? '') ? -1 : 1))
  const turns: { id: string; from: string }[] = [{ id: FIRST, from: '' }], done = new Set<string>()
  for (const e of stamped) {
    const p = e.payload!, last = turns[turns.length - 1], n = String(p.n ?? '')
    if (!n || done.has(n) || p.prev !== last.id) continue
    done.add(n)
    const fresh = p.to === 'new', id = fresh ? n : String(p.to)
    if (id === last.id || (fresh ? known.has(id) : !known.has(id))) continue
    const opens = opensOn(e), day = opens > last.from ? opens : last.from
    if (fresh) known.set(id, { id, from: day, starter: isStarter(p.item) ? p.item : 'charmander', spans: [] })
    // chosen again for the same morning: the one before never had a day
    if (last.from === day && turns.length > 1) turns.pop()
    if (turns[turns.length - 1].id !== id) turns.push({ id, from: day })
  }
  turns.forEach((t, i) => { known.get(t.id)!.spans.push({ from: t.from, to: turns[i + 1]?.from ?? null }) })
  const head = turns[turns.length - 1]
  return {
    all: [...known.values()].filter((a) => a.spans.length > 0),
    head: head.id, opens: head.from > today ? { id: head.id, day: head.from } : null,
    waiting: said.some((e) => !e.inserted_at),
  }
}
const within = (s: Span, day: string): boolean => day >= s.from && (s.to === null || day < s.to)
export const ownerOf = (a: Adventures, day: string): Adventure => a.all.find((x) => x.spans.some((s) => within(s, day))) ?? a.all[0]

/** The rows one adventure reads: everything real, and what was done in it. */
export function rowsFor<T extends Row>(rows: readonly T[], id: string): T[] {
  const out: T[] = []
  for (const e of rows) {
    if (isEnvelope(e)) { if (e.payload!.save === id) { const x = unwrap(e); if (x) out.push(x) } }
    else if (id === FIRST || !GAME_ROWS.has(e.type)) out.push(e)
  }
  return out
}
// one copy for one row: what is remembered about a row (order.ts) is remembered by the object
const opened = new WeakMap<object, { at?: string; ins?: string; x: Row | null }>()
function unwrap<T extends Row>(e: T): T | null {
  const at = (e as { at?: string }).at, was = opened.get(e)
  if (was && was.at === at && was.ins === e.inserted_at) return was.x as T | null
  let x: T | null = null
  try {
    const type = String(e.payload!.type ?? USE_EVENT), row = JSON.parse(String(e.payload!.row)) as Record<string, unknown>
    if (GAME_ROWS.has(type) && row && typeof row === 'object') x = { ...e, type, payload: row }
  } catch { /* a row nobody can read is no row */ }
  opened.set(e, { at, ins: e.inserted_at, x })
  return x
}
/** What to send for an action in adventure `id`: the row itself in the first, an envelope in any other. */
export function sealed<P extends Record<string, unknown>>(id: string, type: string, payload: P): { type: string; payload: P | { uid: string; what: string; save: string; type: string; row: string; n: string } } {
  return id === FIRST ? { type, payload } : { type: USE_EVENT, payload: { uid: '', what: ENVELOPE, save: id, type, row: JSON.stringify(payload), n: String(payload.n ?? num()) } }
}

/** The adventure a day belongs to, ready for the fold. Both apps and the snapshot ask here and nowhere else, so none can be in another than the rest. */
export interface Playing<T> { id: string; rows: T[]; journey: string | null; /** the last day of it there is: today, unless it rests */ today: string; resting: boolean; save?: { spans: Span[]; starter?: Starter }; all: Adventures }
export function playing<T extends Row>(rows: readonly T[], today: string, look?: string | null): Playing<T> {
  const all = adventuresOf(rows, today), now = ownerOf(all, today), a = (look ? all.all.find((x) => x.id === look && x.spans[0].from <= today) : null) ?? now
  // who was chosen in the adventure itself, in its first scene, before anywhere was gone (story.ts)
  for (const x of all.all) if (x.starter) { const who = starterSaid(rowsFor(rows, x.id), isStarter); if (who) x.starter = who as Starter }
  const mine = rowsFor(rows, a.id), resting = a.id !== now.id
  let last = today
  if (resting) for (const s of a.spans) if (s.from <= today && s.to !== null) last = addDays(s.to, -1)
  // the first adventure with nothing chosen beside it is read exactly as it always was
  const save = all.all.length === 1 && a.id === FIRST ? undefined : { spans: a.spans, ...(a.starter ? { starter: a.starter } : {}) }
  return { id: a.id, rows: mine, journey: a.id === FIRST ? journeyFrom(rows) : a.from, today: last, resting, ...(save ? { save } : {}), all }
}
