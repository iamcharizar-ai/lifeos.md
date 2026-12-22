// The four Frontier halls that change what a fight is (the journey). Pure numbers and names; arena.ts runs them, battle.ts plays the two that change its turns.
//
//   Arena    three turns to a pair, then judges: who attacked, how well it landed, who is less hurt. No going back for another. A stall loses here.
//   Palace   you do not choose moves. You ask, and each of yours answers by its temper, which its nature sets and being hurt changes. Knowing them is it.
//   Pike     six halls of three doors and a brain behind the last. A sound or a light tells you something true about a door, never all of it. Nothing heals by itself.
//   Pyramid  seven floors, one team, and what you find on the way. A darker way holds more, of both kinds. Climb out with what you have, or go on.
import type { Status } from './moves.ts'
import { rng } from './economy.ts'

// ── the Arena ──
export const JUDGE_TURNS = 3
/** Each of the three, for one of a pair: 2 for the better, 1 each when level. */
export interface Judged { t: number; mind: [number, number]; skill: [number, number]; from: [number, number] }
export const marks = (a: number, b: number): [number, number] => (a > b ? [2, 0] : a < b ? [0, 2] : [1, 1])

// ── the Palace ──
export type Mood = 'fierce' | 'careful' | 'proud' | 'clever' | 'steady'
export type Ask = 'strike' | 'guard' | 'plot'
export const ASKS: Ask[] = ['strike', 'guard', 'plot']
export const ASK_NAME: Record<Ask, string> = { strike: 'Attack', guard: 'Take care', plot: 'Be clever' }
/** What each would do of its own accord, well and when hurt (under half): attack, protect itself, something cleverer. */
export const MOODS: Record<Mood, { name: string; line: string; well: [number, number, number]; hurt: [number, number, number] }> = {
  fierce: { name: 'Fierce', line: 'Attacks, whatever you say. Hurt, it only attacks more.', well: [0.85, 0.05, 0.1], hurt: [0.97, 0.02, 0.01] },
  careful: { name: 'Careful', line: 'Looks after itself first, and more so when it is hurt.', well: [0.4, 0.45, 0.15], hurt: [0.2, 0.7, 0.1] },
  proud: { name: 'Proud', line: 'Shows off while it is well. Hurt, it fights in earnest.', well: [0.45, 0.05, 0.5], hurt: [0.9, 0.05, 0.05] },
  clever: { name: 'Clever', line: 'Would rather trick than hit, and takes care when hurt.', well: [0.35, 0.1, 0.55], hurt: [0.4, 0.4, 0.2] },
  steady: { name: 'Steady', line: 'Listens. Hurt or well, it does much as you ask.', well: [0.34, 0.33, 0.33], hurt: [0.34, 0.33, 0.33] },
}
export const MOOD_IDS = Object.keys(MOODS) as Mood[]
const BY_WORK: Record<string, Mood> = { fitness: 'fierce', arbor: 'careful', routine: 'proud', code: 'clever', guitar: 'steady' }
/** Its temper: from its nature when that leans to one kind of work, else its own, the same every time you ask. */
export const moodOf = (uid: string, up?: string): Mood => BY_WORK[up ?? ''] ?? MOOD_IDS[Math.floor(rng(`mood:${uid}`)() * MOOD_IDS.length)]
/** How much of what you ask gets through. A steady one listens nearly always. */
export const heeds = (m: Mood): number => (m === 'steady' ? 0.8 : 0.5)
/** The chance of each answer to one asking. `can`: which of the three it has a move for. */
export function answers(m: Mood, hurt: boolean, ask: Ask, can: readonly [boolean, boolean, boolean]): [number, number, number] {
  const own = MOODS[m][hurt ? 'hurt' : 'well'].map((p, i) => (can[i] ? p : 0)), sum = own.reduce((a, b) => a + b, 0) || 1, h = heeds(m)
  return own.map((p, i) => (p / sum) * (1 - h) + (ASKS[i] === ask ? h : 0)) as [number, number, number]
}

// ── the Pike ──
export type RoomKind = 'one' | 'giant' | 'rest' | 'ail' | 'gift' | 'skip' | 'brain'
export type Hint = 'light' | 'steps' | 'draught' | 'glint'
export const HINTS: Record<Hint, { name: string; line: string; could: [RoomKind, RoomKind] }> = {
  light: { name: 'A warm light', line: 'Rest, or a room of spores.', could: ['rest', 'ail'] },
  steps: { name: 'Footsteps', line: 'Somebody waiting: a pair, or one big one.', could: ['one', 'giant'] },
  draught: { name: 'A draught', line: 'A way past the next hall, or one big one breathing.', could: ['skip', 'giant'] },
  glint: { name: 'Something glints', line: 'Coins, or a room of spores.', could: ['gift', 'ail'] },
}
export const PIKE_COINS = 90
/** What a rest gives back, and what the spores take. */
export const PIKE_REST = 0.5, PIKE_AIL = 1 / 8
export interface Door { kind: RoomKind; hint: Hint }
/** The three doors of a hall, always the same three for a run. There is always one with somebody behind it and one where there may be nobody. */
export function doorsOf(run: number, round: number): Door[] {
  const r = rng(`pike:${run}:${round}`), pick = (h: Hint, p: number): Door => ({ hint: h, kind: HINTS[h].could[r() < p ? 0 : 1] })
  const out = [pick('steps', 0.6), pick('light', 0.62), r() < 0.5 && round < 5 ? pick('draught', 0.55) : pick('glint', 0.6)]
  for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
export const ailOf = (run: number, round: number): Status => (['psn', 'par', 'burn'] as const)[Math.floor(rng(`pike-ail:${run}:${round}`)() * 3)]

// ── the Pyramid ──
export type Find = 'salve' | 'tonic' | 'balm'
/** What lies about in there. None of it is from your Bag, and none of it comes out with you. */
export const FINDS: Record<Find, { name: string; icon: string; line: string }> = {
  salve: { name: 'Sand Salve', icon: 'super-potion', line: 'Gives one of yours half its health.' },
  balm: { name: 'Sun Balm', icon: 'full-heal', line: 'Clears a status, and gives back a quarter.' },
  tonic: { name: 'King’s Tonic', icon: 'revive', line: 'Gets one that fell back up, at half.' },
}
export const PACK_MAX = 4
export type WayDown = 'lit' | 'dim' | 'dark'
export const WAYS: Record<WayDown, { name: string; line: string; foes: number; finds: number; pay: number }> = {
  lit: { name: 'By the torches', line: 'One waiting, and nothing left to find.', foes: 1, finds: 0, pay: 25 },
  dim: { name: 'Down the side hall', line: 'One of the strong ones, and something hidden.', foes: 1, finds: 1, pay: 45 },
  dark: { name: 'Into the dark', line: 'Two, unseen until you meet them, and two things hidden.', foes: 2, finds: 2, pay: 80 },
}
export const WAY_IDS = Object.keys(WAYS) as WayDown[]
export const TOP_PAY = 300
/** What of the pot is left to you when your team falls. */
export const POT_KEPT = 0.5
export const findsOn = (run: number, round: number, way: WayDown): Find[] => { const r = rng(`sand:${run}:${round}:${way}`); return Array.from({ length: WAYS[way].finds }, () => { const x = r(); return x < 0.5 ? 'salve' : x < 0.75 ? 'balm' : 'tonic' }) }
/** One in the state a run has it in: `hp` a share of its health (absent: all of it). */
export interface Worn { uid: string; hp?: number; st?: Status }
export const tidy = <T extends Worn>(e: T): T => { const x = { ...e }; if (x.hp === undefined || x.hp >= 1) delete x.hp; if (!x.st || x.hp === 0) delete x.st; return x }
/** Something used on one of them, or null when it would do nothing. */
export function applyFind<T extends Worn>(e: T, f: string): T | null {
  const hp = e.hp ?? 1
  if (f === 'salve') return hp > 0 && hp < 1 ? tidy({ ...e, hp: Math.min(1, hp + 0.5) }) : null
  if (f === 'balm') return hp > 0 && (e.st || hp < 1) ? tidy({ ...e, st: undefined, hp: Math.min(1, hp + 0.25) }) : null
  if (f === 'tonic') return hp === 0 ? tidy({ ...e, hp: 0.5, st: undefined }) : null
  return null
}
/** Where the three ways stand across the picture, as shares of its width: the painter and the buttons both ask here. */
export const ARENA_WAY = [0.03, 0.355, 0.68]
