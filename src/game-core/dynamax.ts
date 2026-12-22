// Raids and Dynamax (the journey). Pure numbers and names; battle.ts applies them, raid.ts says who is in the den.
//
// A raid is not a bigger fight, it is another one. The boss stands behind a wall twice: hits hardly touch it there, but each one takes a piece out, a super
// effective one takes two, and when the wall falls it reels and is wide open. Its heavy moves shake everyone you brought unless they are blocked. The storm in the
// den closes after so many turns. And once a battle one of yours can Dynamax: three turns at one and a half times its health, every move a Max Move, and each
// takes two pieces off a wall. When to spend that is the fight.
import type { MoveRec } from './moves.ts'
import { MAX, SIGNATURE } from './special.ts'
import { SPECIES } from './species.ts'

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
/**
 * What each giant form does that growing alone cannot: this is why a Gigantamax is worth its own days in the den.
 *   linger  keeps burning, lashing or grinding for three turns, wall or no wall     break   takes four pieces off a wall
 *   mend    everyone you brought gets a sixth of their health back                  ail     its status always lands
 *   pierce  a wall does not soften it                                               sap     no heavy hit comes next turn
 */
export const GMAX: Record<string, NonNullable<MoveRec['g']>> = {
  venusaur: 'linger', charizard: 'linger', blastoise: 'linger', centiskorch: 'linger', sandaconda: 'linger', coalossal: 'linger',
  drednaw: 'break', copperajah: 'break', corviknight: 'break', machamp: 'break', garbodor: 'ail', butterfree: 'ail', pikachu: 'ail', toxtricity: 'ail', kingler: 'sap', hatterene: 'sap',
  snorlax: 'mend', lapras: 'mend', alcremie: 'mend', appletun: 'mend', eevee: 'mend', rillaboom: 'pierce', cinderace: 'pierce', inteleon: 'pierce', urshifu: 'pierce', gengar: 'pierce',
  orbeetle: 'sap', duraludon: 'sap', grimmsnarl: 'sap', flapple: 'sap', meowth: 'break', melmetal: 'break',
}
export const GMAX_TEXT: Record<NonNullable<MoveRec['g']>, string> = {
  linger: 'Keeps hurting it for three turns.', break: 'Takes four pieces off a wall.', mend: 'Everyone gets a sixth of their health back.', ail: 'Its status always lands.', pierce: 'A wall does not soften it.', sap: 'No heavy hit from it next turn.',
}
export const GMAX_LINGER = 3
export const GMAX_MEND = 1 / 6
/** The status an ailing one gives. */
const AILS: Record<string, MoveRec['st']> = { garbodor: 'psn', butterfree: 'par', pikachu: 'par', toxtricity: 'par' }
const plainOf = (gmax: string): string | null => Object.keys(SIGNATURE).find((id) => gmax.startsWith(id)) ?? null
/** The one in the den uses its own signature by name: only the name, never the numbers. */
export const gmaxName = (m: MoveRec, form: string): MoveRec => { const id = m?.kind === 'heavy' ? plainOf(form) : null, s = id && SPECIES[id]; return id && s && (m.t === s.t || m.t === s.t2) ? { ...m, n: `G-Max ${SIGNATURE[id]}` } : m }
const GUARD: MoveRec = { n: 'Max Guard', t: 'Normal', kind: 'guard', text: 'Blocks everything this turn. Never twice in a row.' }
/** A move as a Max Move. `giga`: the ordinary form of one that has its own giant form: its signature, for its own type. */
export function maxMove(m: MoveRec, giga: string | null, type?: string): MoveRec {
  if (!m.p) return GUARD
  const own = giga && SIGNATURE[giga] && (type === undefined || type === m.t) ? SIGNATURE[giga] : null, kind = m.kind === 'heavy' ? 'heavy' : 'light'
  const g = own ? GMAX[giga!] : undefined
  return {
    n: own ? `G-Max ${own}` : `Max ${MAX[m.t] ?? 'Strike'}`, t: m.t, kind, p: (kind === 'heavy' ? 125 : 95) + (own ? 15 : 0) + (LIFT[m.t] || DROP[m.t] ? 0 : 10),
    ...(LIFT[m.t] ? { me: LIFT[m.t] } : {}), ...(DROP[m.t] ? { foe: DROP[m.t] } : {}), text: g ? GMAX_TEXT[g] : 'Takes two pieces off a wall.',
    ...(g ? { g } : {}), ...(g === 'ail' ? { st: AILS[giga!], ch: 100 } : {}),
  }
}
