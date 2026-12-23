// What today's real life has given the game, for the card at the top: a trip for each 5,000 steps (two at most), one for each pillar done, one for half
// the habits. Read from the folded game, so the card and the Pokédex cannot disagree. Pure.
import type { Game } from '../game-core/fold.ts'
import { STEPS_PER_TRIP, STEP_TRIPS, type TripSource } from '../game-core/trips.ts'
import { nextUp } from './nextUp.ts'

export interface Slot { key: string; icon: string; name: string; on: boolean }
export interface TripsCard { /** the line that matters most, and where a tap lands */ say: string; go: string; slots: Slot[]; /** what gives the next trip, when something still can */ hint: string | null; /** second winds waiting */ winds: number }
export interface Source { tag: string; name: string; emoji: string }

export function tripsCard(g: Pick<Game, 'trips'> & Parameters<typeof nextUp>[0], pillars: readonly Source[], steps: number | undefined, habits: { done: number; of: number }, journey: string | null = null): TripsCard {
  const next = nextUp(g)
  // before the adventure there are no trips to show: only the door to it
  if (!g.trips.on) return { say: next?.say ?? (journey ? 'Your adventure begins in the morning' : 'A new adventure is waiting'), go: next?.go ?? '', slots: [], hint: null, winds: 0 }
  const from = g.trips.from, walked = Math.min(STEP_TRIPS, from.steps ?? 0), kinds = (['code', 'fitness', 'arbor', 'guitar'] as TripSource[]).flatMap((t) => { const p = pillars.find((x) => x.tag === t); return p ? [{ t, p }] : [] })
  const slots: Slot[] = [
    ...Array.from({ length: STEP_TRIPS }, (_, i) => ({ key: `steps${i}`, icon: '👟', name: `${((i + 1) * STEPS_PER_TRIP).toLocaleString('en-IN')} steps`, on: i < walked })),
    ...kinds.map(({ t, p }) => ({ key: t, icon: p.emoji, name: p.name, on: Boolean(from[t]) })),
    ...(habits.of > 0 ? [{ key: 'chores', icon: '✓', name: 'Half the habits', on: Boolean(from.chores) }] : []),
  ]
  // the nearest of what is left: the last stretch of a walk, then a few habits, then a pillar
  const stepsLeft = walked < STEP_TRIPS && steps !== undefined ? (walked + 1) * STEPS_PER_TRIP - steps : null, half = Math.ceil(habits.of / 2) - habits.done, pillar = kinds.find(({ t }) => !from[t])?.p
  const walk = stepsLeft !== null && stepsLeft > 0 ? `${stepsLeft.toLocaleString('en-IN')} more steps` : null, few = !from.chores && habits.of > 0 && half > 0 ? `${half} more ${half === 1 ? 'habit' : 'habits'}` : null
  const best = (stepsLeft !== null && stepsLeft <= 2500 ? walk : null) ?? (half <= 3 ? few : null) ?? pillar?.name ?? walk ?? few
  return { say: next?.say ?? (best ? 'Earn a trip' : 'Every trip earned today'), go: next?.go ?? '', slots, hint: best ? `${best} for another trip` : null, winds: g.trips.wind?.bank ?? 0 }
}
