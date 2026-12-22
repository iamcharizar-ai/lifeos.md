// The one thing in the game most worth opening now, and the link that lands on it. Only for a game whose journey has begun; read from the folded game, never written.
import { nameOf, type Game } from '../game-core/fold.ts'
import { ROUTES } from '../game-core/trips.ts'

export interface NextUp { say: string; go: string }
export function nextUp(g: Game): NextUp | null {
  if (!g.trips.on) return null
  const q = g.trips.quests.now, bank = g.trips.bank, day = g.today.garden, trips = `${bank} ${bank === 1 ? 'trip' : 'trips'}`
  // what ends with the day comes before what waits
  if (day?.meal && !day.picnic) return { say: 'A picnic is ready', go: 'garden' }
  if ((day?.waterMl ?? 0) > 0 && !day?.berry) return { say: 'The garden is ripe', go: 'garden' }
  if (q && bank > 0 && g.trips.open.includes(q.place)) return q.signs >= q.need ? { say: `${g.dex[q.form] ? nameOf(q.form) : 'A legend'} is at ${ROUTES[q.place].name}`, go: 'quests' } : { say: `Look for signs at ${ROUTES[q.place].name}`, go: 'quests' }
  if (bank > 0) return { say: `${trips} to spend`, go: 'map' }
  if (g.egg && g.egg.have >= g.egg.need * 0.92) return { say: 'An egg is nearly ready', go: 'nursery' }
  if (g.moveCharge && !g.today.technique) return { say: 'Choose today’s move', go: 'day' }
  return null
}
/** The Pokédex, at that screen. */
export const goTo = (base: string, go: string): string => { const u = new URL(base); u.searchParams.set('go', go); return u.href }
