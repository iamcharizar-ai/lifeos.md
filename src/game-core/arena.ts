// The Battle Tower and the Battle Factory (version 24): seven fights in a row, at one level for everybody. Pure.
//
//   Tower    your own three, the same three to the end. Everyone fights at level 50, so one caught yesterday stands beside your first.
//   Dome     a tournament: you see who is next and send any three you like, but nobody can fight more than four of the seven rounds. Knowing who to save is it.
//   Factory  six Pokemon that are not yours: rent three, and after each win you may trade one for one of the three you just beat.
//
// A run costs one trip, at its first fight. Each fight is a row in the ledger like any other (its number says which run and which round), so a run can be left
// for a week and picked up on another device. What opens the Frontier is real life; what gets you up it is playing well, and nothing here feeds a gym or a level.
import { baseOf } from './basestats.ts'
import type { Entrant } from './battle.ts'
import { rng } from './economy.ts'
import { kitOf } from './moves.ts'
import type { Biome } from './places.ts'
import { SPECIES } from './species.ts'
import { ailOf, applyFind, doorsOf, findsOn, PIKE_AIL, PIKE_COINS, PIKE_REST, tidy, TOP_PAY, WAY_IDS, WAYS, type Find, type RoomKind } from './halls.ts'

export type ArenaId = 'tower' | 'factory' | 'dome' | 'arena' | 'palace' | 'pike' | 'pyramid'
export const ARENAS: Record<ArenaId, { name: string; line: string; place: Biome; badges: number }> = {
  tower: { name: 'Battle Tower', line: 'Your three, seven floors, no changes.', place: 'plain', badges: 3 },
  factory: { name: 'Battle Factory', line: 'None of them are yours. Make it work.', place: 'steel', badges: 5 },
  dome: { name: 'Battle Dome', line: 'See who is next. Choose who to save.', place: 'cliff', badges: 7 },
  arena: { name: 'Battle Arena', line: 'Three turns, then the judges.', place: 'canyon', badges: 9 },
  palace: { name: 'Battle Palace', line: 'You ask. They decide.', place: 'flowers', badges: 11 },
  pike: { name: 'Battle Pike', line: 'Three doors, and one true hint each.', place: 'marsh', badges: 13 },
  pyramid: { name: 'Battle Pyramid', line: 'How far down, with what you find?', place: 'ruins', badges: 16 },
}
export const ARENA_IDS = Object.keys(ARENAS) as ArenaId[]
export const ROUNDS = 7
export const ARENA_LV = 50
export const RENTALS = 6
/** The Dome: rounds one Pokemon can fight in a run. */
export const DOME_FIGHTS = 4
/** One-time prizes, by the most fights won in one run. The last is each hall's own (TOP_PRIZE). */
export const ARENA_PRIZES: { at: number; gems: number; items: [string, number][] }[] = [
  { at: 3, gems: 10, items: [['rare-candy', 2]] }, { at: 5, gems: 15, items: [['ultra-ball', 5]] }, { at: 7, gems: 30, items: [['comet-shard', 1]] },
]
/** What only this hall gives, for the first run won to its end. */
export const TOP_PRIZE: Record<ArenaId, [string, number]> = { tower: ['comet-shard', 1], factory: ['amulet-coin', 1], dome: ['lucky-punch', 1], arena: ['expert-belt', 1], palace: ['soothe-bell', 1], pike: ['old-charm', 1], pyramid: ['rocky-helmet', 1] }
export const prizeOf = (id: ArenaId, p: (typeof ARENA_PRIZES)[number]): [string, number][] => (p.at === ROUNDS ? [TOP_PRIZE[id]] : p.items)
/** Won once, a hall is harder: everyone in it is stronger, and its Brain fights in earnest. Winning that is gold. */
export const HALL_GOLD = 40
export type Trophy = 'silver' | 'gold' | null
export const trophyOf = (s: Pick<ArenaState, 'clears'>): Trophy => (s.clears > 1 ? 'gold' : s.clears === 1 ? 'silver' : null)
export const hallTier = (s: Pick<ArenaState, 'clears'>): number => (s.clears > 0 ? 1 : 0)
/** Every win pays this, so a run that ends early was still worth the trip. */
export const ARENA_COINS = 45

export const ARENA_N = 10_000_000_000
export interface ArenaKey { id: ArenaId; run: number; round: number }
/** Below the lairs' numbers (quests.ts). */
export const isArenaTrip = (n: number): boolean => n >= ARENA_N && n < 20_000_000_000
export const arenaNumber = (k: ArenaKey): number => ARENA_N + ARENA_IDS.indexOf(k.id) * 1e9 + k.run * 10 + k.round
export function readArenaNumber(n: number): ArenaKey | null {
  if (!isArenaTrip(n)) return null
  const x = n - ARENA_N, id = ARENA_IDS[Math.floor(x / 1e9)], round = x % 10
  return id && round < ROUNDS ? { id, run: Math.floor((x % 1e9) / 10), round } : null
}

const bulk = (id: string): number => baseOf(id).reduce((a, b) => a + b, 0)
/** Everyone who turns up here: whole species, no legends, no passing forms, weakest first. */
let field: { id: string; b: number }[] | null = null
const everyone = () => (field ??= Object.keys(SPECIES).filter((id) => { const s = SPECIES[id]; return !s.f && (SPECIES[s.b ?? id] ?? s).r !== 'L' && !s.e }).map((id) => ({ id, b: bulk(id) })).sort((a, b) => a.b - b.b || (a.id < b.id ? -1 : 1)))
/** `n` of them within these strengths, no two of one type first. */
function draw(seed: string, n: number, lo: number, hi: number): string[] {
  const r = rng(seed), pool = everyone().filter((x) => x.b >= lo && x.b <= hi).map((x) => x.id), out: string[] = []
  while (out.length < n && pool.length) {
    const fresh = pool.filter((id) => !out.some((o) => SPECIES[o].t === SPECIES[id].t)), from = fresh.length ? fresh : pool
    const id = from[Math.floor(r() * from.length)]
    out.push(id)
    pool.splice(pool.indexOf(id), 1)
  }
  return out
}
const at = (form: string, uid: string): Entrant => ({ uid, form, lv: ARENA_LV, kit: kitOf(form, ARENA_LV) })
/** Who waits on this floor: stronger as you climb, and the Frontier Brain on the last. */
export function arenaFoes(k: ArenaKey, tier = 0): Entrant[] {
  // a short bout favours whoever hits hardest, so the Arena's are a step up from the rest (tools/hall-odds.mjs)
  const last = k.round === ROUNDS - 1, up = k.id === 'arena' ? 46 : 0, lo = last ? 345 + up + tier * 25 : 205 + up + k.round * 20 + tier * 30, hi = last ? 420 + up + tier * 60 : 268 + up + k.round * 20 + tier * 30
  return draw(`arena:${k.id}:${k.run}:${k.round}`, 3, lo, hi).map((f, i) => at(f, `foe-${i}`))
}
/** The six on the Factory's shelf for this run. */
export const rentals = (run: number): Entrant[] => draw(`rent:${run}`, RENTALS, 270, 350).map((f, i) => at(f, `rent-${i}`))
/** The Hoenn Brain of each, as the Symbols name them. */
export const brainOf = (id: ArenaId): string => ({ tower: 'Anabel', factory: 'Noland', dome: 'Tucker', arena: 'Greta', palace: 'Spenser', pike: 'Lucy', pyramid: 'Brandon' })[id]

/** One of the legends: a squad may hold one of them, no more, or the Tower is no contest. */
export const isLegend = (form: string): boolean => { const s = SPECIES[form]; return ((s?.f ? SPECIES[SPECIES[s.f]?.b ?? s.f] : undefined) ?? SPECIES[s?.b ?? form] ?? s)?.r === 'L' }
/** A run as the ledger has it. */
export interface ArenaState { run: number; round: number; /** most fights won in one run, and runs won to the end */ best: number; clears: number; /** Dome: how many rounds of this run each has fought */ used?: Record<string, number>; /** who is on it: null until its first fight */ squad: Entrant[] | null; /** Factory: the three just beaten, one of whom may be traded for */ offer: Entrant[]; /** Pyramid: what has been found and not used, and the coins that come out with you */ pack?: Find[]; pot?: number }
export const freshArena = (): ArenaState => ({ run: 0, round: 0, best: 0, clears: 0, squad: null, offer: [] })
const same = (a: readonly Entrant[], b: readonly Entrant[]): boolean => a.length === b.length && a.every((x) => b.some((y) => y.uid === x.uid && y.form === x.form && y.mood === x.mood))
/** May these three go into this fight? The same as before, in any order; in the Factory, one of them may be new. `mine`: whether a Pokemon is the player's. */
export function arenaSquadOk(id: ArenaId, s: ArenaState, squad: readonly Entrant[], mine: (e: Entrant) => boolean): boolean {
  if (squad.length !== 3 || new Set(squad.map((e) => e.uid)).size !== 3 || squad.some((e) => e.lv !== ARENA_LV)) return false
  if (squad.filter((e) => isLegend(e.form)).length > 1) return false
  if (id === 'palace' ? squad.some((e) => !e.mood) : squad.some((e) => e.mood)) return false
  if (id === 'dome') return squad.every((e) => mine(e) && (s.used?.[e.uid] ?? 0) < DOME_FIGHTS)
  if (id === 'tower' || id === 'arena' || id === 'palace') return s.squad ? same(squad, s.squad) : squad.every(mine)
  if (!s.squad) return squad.every((e) => rentals(s.run).some((r) => r.uid === e.uid && r.form === e.form))
  const kept = squad.filter((e) => s.squad!.some((x) => x.uid === e.uid && x.form === e.form)), fresh = squad.filter((e) => !kept.includes(e))
  return fresh.length <= 1 && fresh.every((e) => s.offer.some((x) => x.uid === e.uid && x.form === e.form))
}
// ── halls where a floor is more than a fight, and what it did stays with your three ──
/** The Pike and the Pyramid: what is behind the way chosen. `foes` empty: nobody. */
export interface Room { kind: RoomKind | (typeof WAY_IDS)[number]; foes: Entrant[]; finds: Find[] }
export const roams = (id: ArenaId): boolean => id === 'pike' || id === 'pyramid'
const some = (seed: string, n: number, lo: number, hi: number): Entrant[] => draw(seed, n, lo, hi).map((f, i) => at(f, `foe-${i}`))
export function roomOf(k: ArenaKey, way: number, tier = 0): Room | null {
  if (!roams(k.id) || way < 0 || way > 2) return null
  const up = tier * 25, seed = `arena:${k.id}:${k.run}:${k.round}:${way}`
  if (k.round === ROUNDS - 1) return way === 0 ? { kind: 'brain', foes: k.id === 'pike' ? some(seed, 3, 320 + up, 400 + up) : some(seed, 3, 290 + up, 370 + up), finds: [] } : null
  if (k.id === 'pike') { const d = doorsOf(k.run, k.round)[way]; return { kind: d.kind, foes: d.kind === 'one' ? some(seed, 2, 215 + k.round * 10 + up, 275 + k.round * 10 + up) : d.kind === 'giant' ? some(seed, 1, 340 + up, 420 + up) : [], finds: [] } }
  const w = WAY_IDS[way], lo = (w === 'dim' ? 270 : 210) + k.round * 12 + up
  return { kind: w, foes: some(seed, WAYS[w].foes, lo, lo + 60), finds: findsOn(k.run, k.round, w) }
}
/** The three as they walk into the next room: as the last one left them, after anything found has been used on them. Null when something used was not there, or did nothing. */
export function prepared(s: ArenaState, use: readonly (readonly [string, string])[] = []): { squad: Entrant[]; pack: Find[] } | null {
  let squad = s.squad ?? [], pack = [...(s.pack ?? [])]
  for (const [f, uid] of use) {
    const at = pack.indexOf(f as Find), e = squad.find((x) => x.uid === uid), to = at >= 0 && e ? applyFind(e, f) : null
    if (!to) return null
    pack = pack.filter((_, i) => i !== at)
    squad = squad.map((x) => (x.uid === uid ? to : x))
  }
  return { squad, pack }
}
/** Do these three walk in as the run has them, in any order? The first room of a run takes three in full health. */
export const wornSame = (a: readonly Entrant[], b: readonly Entrant[] | null): boolean => a.length === 3 && (b ? same(a, b) && a.every((x) => { const y = b.find((z) => z.uid === x.uid)!; return (x.hp ?? 1) === (y.hp ?? 1) && x.st === y.st }) : a.every((x) => x.hp === undefined && !x.st))
/** A room of the Pike with nobody in it: what it does to the three, what it pays, and how many halls it is worth. */
export function quietRoom(kind: RoomKind, squad: Entrant[], k: ArenaKey): { squad: Entrant[]; coins: number; halls: number } {
  if (kind === 'rest') { const fell = squad.find((e) => e.hp === 0); return { squad: squad.map((e) => tidy(e.hp === 0 ? { ...e, ...(e === fell ? { hp: PIKE_REST } : {}) } : { ...e, st: undefined, hp: Math.min(1, (e.hp ?? 1) + PIKE_REST) })), coins: 0, halls: 1 } }
  if (kind === 'ail') { const st = ailOf(k.run, k.round); return { squad: squad.map((e, i) => (e.hp === 0 ? e : tidy({ ...e, hp: Math.max(0.05, (e.hp ?? 1) - PIKE_AIL), st: e.st ?? (i === squad.findIndex((x) => x.hp !== 0) ? st : undefined) }))), coins: 0, halls: 1 } }
  if (kind === 'skip') return { squad, coins: 0, halls: Math.min(2, ROUNDS - 1 - k.round) }
  return { squad, coins: PIKE_COINS, halls: 1 }
}
/** The three as a fight left them. */
export const wornBy = (squad: readonly Entrant[], team: readonly { uid: string; hp: number; max: number; status: Entrant['st'] | null }[]): Entrant[] => squad.map((e) => { const f = team.find((x) => x.uid === e.uid)!; return tidy({ ...e, hp: f.hp / f.max, st: f.status && f.status !== 'slp' ? f.status : undefined }) })
/** What a floor of the Pyramid adds to the pot. */
export const potOf = (kind: Room['kind']): number => (kind === 'brain' ? TOP_PAY : WAYS[kind as keyof typeof WAYS]?.pay ?? 0)
/** One of the beaten, as it would join: it needs a name of its own that no later trade can repeat. */
export const tradeIn = (e: Entrant, k: ArenaKey): Entrant => ({ ...e, uid: `won-${k.round}-${e.uid}` })
