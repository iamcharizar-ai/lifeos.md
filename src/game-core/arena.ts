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

export type ArenaId = 'tower' | 'factory' | 'dome'
export const ARENAS: Record<ArenaId, { name: string; line: string; place: Biome; badges: number }> = {
  tower: { name: 'Battle Tower', line: 'Your three, seven floors, no changes.', place: 'plain', badges: 3 },
  factory: { name: 'Battle Factory', line: 'None of them are yours. Make it work.', place: 'steel', badges: 5 },
  dome: { name: 'Battle Dome', line: 'See who is next. Choose who to save.', place: 'cliff', badges: 7 },
}
export const ARENA_IDS = Object.keys(ARENAS) as ArenaId[]
export const ROUNDS = 7
export const ARENA_LV = 50
export const RENTALS = 6
/** The Dome: rounds one Pokemon can fight in a run. */
export const DOME_FIGHTS = 4
/** One-time prizes, by the most fights won in one run. */
export const ARENA_PRIZES: { at: number; gems: number; items: [string, number][] }[] = [
  { at: 3, gems: 10, items: [['rare-candy', 2]] }, { at: 5, gems: 15, items: [['ultra-ball', 5]] }, { at: 7, gems: 30, items: [['comet-shard', 1]] },
]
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
export function arenaFoes(k: ArenaKey): Entrant[] {
  const last = k.round === ROUNDS - 1, lo = last ? 345 : 205 + k.round * 20, hi = last ? 420 : 268 + k.round * 20
  return draw(`arena:${k.id}:${k.run}:${k.round}`, 3, lo, hi).map((f, i) => at(f, `foe-${i}`))
}
/** The six on the Factory's shelf for this run. */
export const rentals = (run: number): Entrant[] => draw(`rent:${run}`, RENTALS, 270, 350).map((f, i) => at(f, `rent-${i}`))
/** The Hoenn Brain of each, as the Symbols name them. */
export const brainOf = (id: ArenaId): string => ({ tower: 'Anabel', factory: 'Noland', dome: 'Tucker' })[id]

/** One of the legends: a squad may hold one of them, no more, or the Tower is no contest. */
export const isLegend = (form: string): boolean => { const s = SPECIES[form]; return ((s?.f ? SPECIES[SPECIES[s.f]?.b ?? s.f] : undefined) ?? SPECIES[s?.b ?? form] ?? s)?.r === 'L' }
/** A run as the ledger has it. */
export interface ArenaState { run: number; round: number; /** most fights won in one run, and runs won to the end */ best: number; clears: number; /** Dome: how many rounds of this run each has fought */ used?: Record<string, number>; /** who is on it: null until its first fight */ squad: Entrant[] | null; /** Factory: the three just beaten, one of whom may be traded for */ offer: Entrant[] }
export const freshArena = (): ArenaState => ({ run: 0, round: 0, best: 0, clears: 0, squad: null, offer: [] })
const same = (a: readonly Entrant[], b: readonly Entrant[]): boolean => a.length === b.length && a.every((x) => b.some((y) => y.uid === x.uid && y.form === x.form))
/** May these three go into this fight? The same as before, in any order; in the Factory, one of them may be new. `mine`: whether a Pokemon is the player's. */
export function arenaSquadOk(id: ArenaId, s: ArenaState, squad: readonly Entrant[], mine: (e: Entrant) => boolean): boolean {
  if (squad.length !== 3 || new Set(squad.map((e) => e.uid)).size !== 3 || squad.some((e) => e.lv !== ARENA_LV)) return false
  if (squad.filter((e) => isLegend(e.form)).length > 1) return false
  if (id === 'dome') return squad.every((e) => mine(e) && (s.used?.[e.uid] ?? 0) < DOME_FIGHTS)
  if (id === 'tower') return s.squad ? same(squad, s.squad) : squad.every(mine)
  if (!s.squad) return squad.every((e) => rentals(s.run).some((r) => r.uid === e.uid && r.form === e.form))
  const kept = squad.filter((e) => s.squad!.some((x) => x.uid === e.uid && x.form === e.form)), fresh = squad.filter((e) => !kept.includes(e))
  return fresh.length <= 1 && fresh.every((e) => s.offer.some((x) => x.uid === e.uid && x.form === e.form))
}
/** One of the beaten, as it would join: it needs a name of its own that no later trade can repeat. */
export const tradeIn = (e: Entrant, k: ArenaKey): Entrant => ({ ...e, uid: `won-${k.round}-${e.uid}` })
