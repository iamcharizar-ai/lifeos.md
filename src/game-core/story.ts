// The story: which scenes have been lived through, what was answered in them, and the few things people give you. Pure.
//
// One row for a scene, `{ what: 'story', item: <scene>, to: <answers> }`, the first of each stands. What is said, who says it and when a scene can be had is the
// Pokedex's own (src/story/); the rules only need to know that it happened. It never touches a fight, a level or a leader: a gift is worth about one day's finds.
import { USE_EVENT } from './events.ts'

export const STORY = 'story'
/** The row that says who you stayed with in the storm: `{ what: 'starter', item: <who> }`. */
export const STARTER = 'starter'
export interface StoryState { /** scene -> what was answered, as the numbers of the answers ("0", "1,0"), or '' */ done: Record<string, string>; /** the day of each */ on: Record<string, string> }
export const freshStory = (): StoryState => ({ done: {}, on: {} })
const ID = /^[a-z][a-z0-9-]{1,39}$/, SAID = /^(?:\d(?:,\d){0,11})?$/
export interface Gift { items?: [string, number][]; coins?: number; gems?: number; /** badges it takes: a scene nobody can have had yet gives nothing */ badges?: number }
/** What a scene gives, once. Everything here is something the Mart or a trip gives too. */
export const GIFTS: Record<string, Gift> = {
  'oak-start': { items: [['great-ball', 2]] },
  'shop-signs': { items: [['great-ball', 2]], coins: 60 },
  'after-brock': { items: [['moon-stone', 1]], coins: 100, badges: 1 }, 'after-misty': { items: [['water-stone', 1]], coins: 100, badges: 2 }, 'after-surge': { items: [['thunderstone', 1]], coins: 120, badges: 3 }, 'after-erika': { items: [['leaf-stone', 1]], coins: 120, badges: 4 },
  'after-koga': { items: [['dusk-ball', 3]], coins: 140, badges: 5 }, 'after-sabrina': { items: [['rare-candy', 2]], coins: 140, badges: 6 }, 'after-blaine': { items: [['fire-stone', 1]], coins: 160, badges: 7 }, 'after-giovanni': { items: [['ultra-ball', 5]], coins: 200, badges: 8 },
  'post-6': { items: [['rare-candy', 2]], gems: 5, badges: 4 }, 'lamp-end': { items: [['rare-candy', 3]], gems: 10, badges: 8 },
  'twins-6': { gems: 5 }, 'isa-5': { gems: 5 }, 'sable-5': { gems: 5 }, 'dal-5': { gems: 5 }, 'juno-5': { gems: 5 },
}
/** Take a scene into the story. Returns what it gives, or null when the row says nothing new. */
export function takeScene(s: StoryState, id: string, said: string | undefined, day: string, badges: number): Gift | null {
  if (!ID.test(id) || id in s.done || !SAID.test(said ?? '')) return null
  s.done[id] = said ?? ''; s.on[id] = day
  const g = Object.hasOwn(GIFTS, id) ? GIFTS[id] : null
  return g && badges >= (g.badges ?? 0) ? g : {}
}
/** Who was stayed with in the storm: the first such row, if nothing had been set out on before it. After the first trip a starter is who it is. */
export function starterSaid(rows: readonly { type: string; at?: string; payload?: Record<string, unknown> | null }[], known: (x: unknown) => boolean): string | null {
  let said: { at: string; who: string } | null = null, trip = '~'
  for (const e of rows) {
    if (e.type !== USE_EVENT) continue
    const at = e.at ?? ''
    if (e.payload?.what === 'trip') { if (at < trip) trip = at } else if (e.payload?.what === STARTER && known(e.payload.item) && (!said || at < said.at)) said = { at, who: String(e.payload.item) }
  }
  return said && said.at < trip ? said.who : null
}
