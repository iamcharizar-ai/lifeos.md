// Who you are and what stands in your room (the journey). It is all for show: nothing here costs, pays or changes a number.
//
// The ledger holds one kind of row, { what: 'room', to }, and `to` is the whole room as it was left: who you are, what was put where by hand, which
// Pokemon are in, and how it looks. The last one that can be read stands, so two devices end on the same room. What a row says of something the game does
// not know, or that is not yours, is passed over and the rest of it stands. A place it does not name is arranged by itself (src/world/room.ts).
import { ROUNDS } from './arena.ts'
import type { DayFacts } from './facts.ts'
import type { Game, Mon } from './fold.ts'
import { LEAGUES } from './gyms.ts'

/** Where things go: three shelves of the bookcase, the windowsill, two frames on the wall, the desk, and two stools on the floor. */
export const SPOTS = ['s1', 's2', 's3', 't1', 't2', 't3', 'w1', 'w2', 'd1', 'd2', 'f1', 'f2'] as const
export type Spot = (typeof SPOTS)[number]
/** Pokemon in the room at once: by you, further back, and at the front. */
export const COMPANY = 3

/** What a new game has done so far, as far as clothes and looks ask. Every number only ever goes up. */
export type Life = Pick<Game, 'moments' | 'dex' | 'notes' | 'days'> & { mons: Pick<Mon, 'uid' | 'shiny' | 'together'>[]; trips: Pick<Game['trips'], 'log' | 'quests' | 'done'> & { towns: Record<string, { gift?: string }> } }
export const lifeOf = (g: Game): Life => ({ moments: g.moments, dex: g.dex, notes: g.notes, days: g.days, trips: g.trips, mons: [g.partner, ...g.queue, ...g.graduates] })
type Count = (l: Life) => number
const gymsOf = (l: Life) => l.moments.filter((m) => m.kind === 'gym' && m.slot < (LEAGUES[m.league]?.gyms.length ?? 0))
const badges: Count = (l) => gymsOf(l).length, kinds: Count = (l) => Object.values(l.dex).filter((e) => e.own).length
const some = (kind: Game['moments'][number]['kind']): Count => (l) => (l.moments.some((m) => m.kind === kind) ? 1 : 0)
const halls: Count = (l) => (l.trips.log.some((x) => x.arena && x.arena.round === ROUNDS - 1 && x.how === 'won') ? 1 : 0)
const towns: Count = (l) => (Object.values(l.trips.towns).some((t) => t.gift) ? 1 : 0)

/** What opens a thing: in plain words, how many it takes, and how many there are. Nothing named is there from the start. */
export interface Key { words: string; need: number; have: Count }
export const STARTS = ['red', 'leaf', 'ethan', 'lyra', 'brendan', 'may', 'lucas', 'dawn', 'nate', 'rosa', 'calem', 'serena', 'victor', 'gloria'] as const
/** Clothes that open by what has been done, two at a time. */
export const OUTFITS: { ids: readonly [string, string]; key: Key }[] = [
  { ids: ['hilbert', 'hilda'], key: { words: 'Your first gym badge', need: 1, have: badges } },
  { ids: ['elio', 'selene'], key: { words: 'Ten kinds of Pokémon caught', need: 10, have: kinds } },
  { ids: ['florian-s', 'juliana-s'], key: { words: 'Thirty days of code', need: 30, have: (l) => l.notes.codeDays } },
  { ids: ['ethan-pokeathlon', 'lyra-pokeathlon'], key: { words: 'Forty workouts', need: 40, have: (l) => l.notes.workouts } },
  { ids: ['victor-dojo', 'gloria-dojo'], key: { words: 'Forty mornings of Arbor', need: 40, have: (l) => l.notes.arborDays } },
  { ids: ['lucas-contest', 'dawn-contest'], key: { words: 'Forty days of guitar', need: 40, have: (l) => l.notes.guitarDays } },
  { ids: ['victor-tundra', 'gloria-tundra'], key: { words: 'Half a million steps', need: 500_000, have: (l) => l.notes.steps } },
  { ids: ['urbain', 'taunie'], key: { words: 'Your first Mega Stone', need: 1, have: some('mega') } },
  { ids: ['florian-festival', 'juliana-festival'], key: { words: 'A town that calls you its own', need: 1, have: towns } },
  { ids: ['victor-league', 'gloria-league'], key: { words: 'Eight badges', need: 8, have: badges } },
  { ids: ['red-gen7', 'kris'], key: { words: 'A hundred days', need: 100, have: (l) => l.days.length } },
  { ids: ['hero-conquest', 'heroine-conquest'], key: { words: 'A whole league won', need: 1, have: some('league') } },
  { ids: ['nate-pokestar', 'rosa-pokestar2'], key: { words: 'A Frontier hall won', need: 1, have: halls } },
  { ids: ['rei', 'akari'], key: { words: 'A legend found and befriended', need: 1, have: (l) => l.trips.quests.done.length } },
  { ids: ['chase', 'elaine'], key: { words: 'A hundred kinds caught', need: 100, have: kinds } },
]
export const YOU = 'red'
/** How the room itself looks. The first of each is there from the start. */
export const LOOKS: { view: Record<string, Key | null>; rug: Record<string, Key | null>; lamp: Record<string, Key | null> } = {
  view: { lake: null, blossom: { words: 'Your first egg hatched', need: 1, have: some('hatch') }, sea: { words: 'Four badges', need: 4, have: badges }, snow: { words: 'Eight badges', need: 8, have: badges }, stars: { words: 'A hundred days', need: 100, have: (l) => l.days.length } },
  rug: { ember: null, moss: { words: 'Ten kinds of Pokémon caught', need: 10, have: kinds }, tide: { words: 'A town that calls you its own', need: 1, have: towns }, ball: { words: 'Fifty kinds caught', need: 50, have: kinds } },
  lamp: { amber: null, moon: { words: 'Thirty days', need: 30, have: (l) => l.days.length }, rose: { words: 'Your first Mega Stone', need: 1, have: some('mega') }, firefly: { words: 'A Frontier hall won', need: 1, have: halls } },
}
export type LookKind = keyof typeof LOOKS
export const LOOK_KINDS = ['view', 'rug', 'lamp'] as const
const isKnown = (id: unknown): id is string => typeof id === 'string' && ((STARTS as readonly string[]).includes(id) || OUTFITS.some((o) => o.ids.includes(id)))
export const isOpen = (key: Key | null | undefined, l: Life): boolean => key === null || (key !== undefined && key.have(l) >= key.need)
export const wears = (id: string, l: Life): boolean => (STARTS as readonly string[]).includes(id) || isOpen(OUTFITS.find((o) => o.ids.includes(id))?.key, l)

/** A room as a row says it. `at`: what was put in a place by hand, '' for a place left bare. `mons`: who is in, by place; without it whoever leads. */
export interface RoomRow { you?: string; at: Partial<Record<Spot, string>>; mons?: string[]; look: Partial<Record<LookKind, string>> }
/** What can be put in a place: a keepsake by its name, or a badge by its league and gym. */
const KEEPS = /^(?:start|badge|shell|chip|photo|ribbon|plate|chalk|flute|pick|laces|feather|star|cup|glint|map|hall-(?:tower|factory|palace|pike|pyramid|dome|arena)|town-(?:dewfall|halt|gate))$/
const BADGE = /^b(\d{1,2})-(\d)$/
export const badgeId = (league: number, slot: number): string => `b${league}-${slot}`
export const readBadge = (id: string): { league: number; slot: number } | null => { const m = BADGE.exec(id), league = Number(m?.[1]), slot = Number(m?.[2]); return m && slot < (LEAGUES[league]?.gyms.length ?? 0) ? { league, slot } : null }
export const ROOM_MAX = 1200
/** The room in a row, with only what the game knows left in it; null when it cannot be read at all. */
export function readRoom(raw: string | undefined): RoomRow | null {
  if (!raw || raw.length > ROOM_MAX) return null
  let p: Record<string, unknown>
  try { p = JSON.parse(raw) } catch { return null }
  const map = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : {})
  if (!p || typeof p !== 'object' || Array.isArray(p) || p.v !== 1) return null
  const out: RoomRow = { at: {}, look: {} }, used = new Set<string>(), at = map(p.at), look = map(p.look)
  if (isKnown(p.you)) out.you = p.you
  for (const s of SPOTS) {
    const id = Object.hasOwn(at, s) ? at[s] : undefined
    if (typeof id !== 'string' || (id && ((!KEEPS.test(id) && !readBadge(id)) || used.has(id)))) continue
    out.at[s] = id; if (id) used.add(id)
  }
  if (Array.isArray(p.mons)) { const seen = new Set<string>(); out.mons = p.mons.slice(0, COMPANY).map((u) => (typeof u === 'string' && !seen.has(u) ? (u && seen.add(u), u) : '')); while (out.mons.length < COMPANY) out.mons.push('') }
  for (const k of LOOK_KINDS) if (typeof look[k] === 'string' && Object.hasOwn(LOOKS[k], look[k])) out.look[k] = look[k]
  return out
}
/** The row for a room: always the same letters for the same room. */
export const roomRow = (r: RoomRow): string => JSON.stringify({
  v: 1, ...(r.you ? { you: r.you } : {}), at: Object.fromEntries(SPOTS.filter((s) => r.at[s] !== undefined).map((s) => [s, r.at[s]])),
  ...(r.mons ? { mons: r.mons } : {}), look: Object.fromEntries(LOOK_KINDS.filter((k) => r.look[k]).map((k) => [k, r.look[k]])),
})

/**
 * Is this yours? A block of chalk and a carved flute are for what Arbor and Woodshed say was reached, which the game is never told: the screen, which is,
 * leaves them out when they are not there.
 */
export function owns(id: string, l: Life, facts: readonly DayFacts[]): boolean {
  const b = readBadge(id)
  if (b) return l.moments.some((m) => m.kind === 'gym' && m.league === b.league && m.slot === b.slot)
  if (id.startsWith('hall-')) return l.trips.log.some((x) => x.arena?.id === id.slice(5) && x.arena.round === ROUNDS - 1 && x.how === 'won')
  if (id.startsWith('town-')) return Boolean(l.trips.towns[id.slice(5)]?.gift)
  switch (id) {
    case 'start': case 'chalk': case 'flute': return true
    case 'badge': return badges(l) > 0
    case 'shell': return some('hatch')(l) > 0
    case 'chip': return some('mega')(l) > 0
    case 'cup': return some('league')(l) > 0
    case 'photo': return l.trips.quests.done.length > 0
    case 'ribbon': return l.mons.some((m) => (m.together ?? 0) >= 30)
    case 'glint': return l.mons.some((m) => m.shiny)
    case 'map': return Object.keys(l.trips.done).length > 0
    case 'star': return l.days.some((d) => d.perfect)
    case 'plate': return facts.some((f) => (f.marks?.records ?? 0) > 0)
    case 'pick': return facts.some((f) => (f.marks?.owned ?? 0) > 0)
    case 'laces': return facts.some((f) => (f.body?.steps ?? 0) >= 12000)
    case 'feather': return facts.some((f) => (f.body?.cardioMin ?? 0) >= 15)
    default: return false
  }
}
/** The room as it stands: what is not yours, or not open yet, is as if it had not been said. */
export function settleRoom(r: RoomRow, l: Life, facts: readonly DayFacts[]): RoomRow {
  const out: RoomRow = { at: {}, look: {} }
  if (r.you && wears(r.you, l)) out.you = r.you
  for (const s of SPOTS) { const id = r.at[s]; if (id !== undefined && (id === '' || owns(id, l, facts))) out.at[s] = id }
  if (r.mons) out.mons = r.mons.map((u) => (l.mons.some((m) => m.uid === u) ? u : ''))
  for (const k of LOOK_KINDS) { const id = r.look[k]; if (id && isOpen(LOOKS[k][id], l)) out.look[k] = id }
  return out
}
