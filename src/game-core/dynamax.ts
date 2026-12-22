// Raids and Dynamax (the journey). Pure numbers and names; battle.ts applies them, raid.ts says who is in the den.
//
// A raid is not a bigger fight, it is another one. The boss stands behind a wall twice: hits hardly touch it there, but each one takes a piece out, a super
// effective one takes two, and when the wall falls it reels and is wide open. Its heavy moves shake everyone you brought unless they are blocked. The storm in the
// den closes after so many turns. And once a battle one of yours can Dynamax: three turns at one and a half times its health, every move a Max Move, and each
// takes two pieces off a wall. When to spend that is the fight.
import type { MoveRec } from './moves.ts'
import { MAX, SIGNATURE } from './special.ts'

export const RAID_HP = 2
export const RAID_TURNS = 15
/** Where it raises a wall, by the share of strength left, and of how many pieces. */
export const WALLS = [{ at: 2 / 3, n: 3 }, { at: 1 / 3, n: 4 }] as const
/** What a wall lets through. */
export const WALL_TAKES = 0.35
export const SPLASH = 1 / 8
export const GIANT_TURNS = 3
export const GIANT_HP_UP = 1.5
/** What a Max Move does besides: lifts its user, or brings the foe down. By type. */
const LIFT: Record<string, [number, number, number]> = { Fighting: [1, 0, 0], Poison: [1, 0, 0], Steel: [0, 1, 0], Ground: [0, 1, 0], Flying: [0, 0, 1] }
const DROP: Record<string, [number, number, number]> = { Dragon: [-1, 0, 0], Bug: [-1, 0, 0], Fairy: [-1, 0, 0], Ghost: [0, -1, 0], Dark: [0, -1, 0], Rock: [0, -1, 0], Normal: [0, 0, -1], Ice: [0, 0, -1] }
const GUARD: MoveRec = { n: 'Max Guard', t: 'Normal', kind: 'guard', text: 'Blocks everything this turn. Never twice in a row.' }
/** A move as a Max Move. `giga`: the ordinary form of one that has its own giant form: its signature, for its own type. */
export function maxMove(m: MoveRec, giga: string | null, type?: string): MoveRec {
  if (!m.p) return GUARD
  const own = giga && SIGNATURE[giga] && (type === undefined || type === m.t) ? SIGNATURE[giga] : null, kind = m.kind === 'heavy' ? 'heavy' : 'light'
  return {
    n: own ? `G-Max ${own}` : `Max ${MAX[m.t] ?? 'Strike'}`, t: m.t, kind, p: (kind === 'heavy' ? 125 : 95) + (own ? 15 : 0) + (LIFT[m.t] || DROP[m.t] ? 0 : 10),
    ...(LIFT[m.t] ? { me: LIFT[m.t] } : {}), ...(DROP[m.t] ? { foe: DROP[m.t] } : {}), text: 'Takes two pieces off a wall.',
  }
}
