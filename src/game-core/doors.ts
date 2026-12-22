// What a new adventure starts without, and what opens each of it. Pure. Only for an adventure begun as one (core/adventure.ts): a game carried on from
// before has everything open.
//
// Every door is earned by something you did in this adventure, counted by numbers that only grow, so none closes again. The village opens the moment it is
// earned; after that one door opens a morning, so a good day is followed by a few mornings with something new in them, and a quiet one takes nothing away.
import type { TownId } from './towns.ts'

export type DoorId = 'dewfall' | 'gym' | 'nursery' | 'lab' | 'boss' | 'frontier' | 'forge' | 'quests'
export interface Earned { caught: number; trips: number; company: number; favours: number; badges: number; shards: number; keys: number }
interface Door { name: string; of: keyof Earned; need: number; /** what opens it, after "Opens" */ when: string; /** said on the morning it opens */ news: string }
export const DOORS: Record<DoorId, Door> = {
  dewfall: { name: 'Dewfall Village', of: 'caught', need: 1, when: 'with your first catch', news: 'The Mart and the garden are open to you.' },
  gym: { name: 'The Gym', of: 'company', need: 3, when: 'when three of you travel together', news: 'Three can stand together: the first leader will see you.' },
  nursery: { name: 'The Nursery', of: 'favours', need: 1, when: 'after one favour for Dewfall', news: 'For your help there is an egg. Your steps keep it warm.' },
  lab: { name: 'The Lab', of: 'company', need: 7, when: 'when you have more than six', news: 'Whoever is not in your party can help the Professor.' },
  boss: { name: 'The Den', of: 'badges', need: 1, when: 'with your first badge', news: 'Something very large is asleep in there.' },
  frontier: { name: 'The Frontier', of: 'badges', need: 3, when: 'with three badges', news: 'The Battle Tower will take you.' },
  forge: { name: 'The Forge', of: 'shards', need: 1, when: 'with your first shard', news: 'You have something the smith can work with.' },
  quests: { name: 'Legends', of: 'keys', need: 1, when: 'with your first key to a legend', news: 'Your key belongs to somebody.' },
}
export const DOOR_IDS = Object.keys(DOORS) as DoorId[]
/** What is in the Nursery when it opens. */
export const FIRST_EGG = 'rare-egg'
export interface DoorState { open: boolean; have: number; need: number }
export type Doors = Record<DoorId, DoorState>
export const earnedDoor = (id: DoorId, e: Earned): boolean => e[DOORS[id].of] >= DOORS[id].need
/** The door that opens this morning, if one has been earned and is still shut. */
export const nextDoor = (open: ReadonlySet<DoorId>, e: Earned): DoorId | null => DOOR_IDS.find((id) => !open.has(id) && earnedDoor(id, e)) ?? null
export const doorsOf = (open: ReadonlySet<DoorId>, e: Earned): Doors => Object.fromEntries(DOOR_IDS.map((id) => [id, { open: open.has(id), have: Math.min(DOORS[id].need, e[DOORS[id].of]), need: DOORS[id].need }])) as Doors

/** The door in front of a room or a town, by the name each goes by in the apps. A place with none is always open. */
const DOOR_OF: Record<string, DoorId> = { mart: 'dewfall', garden: 'dewfall', dewfall: 'dewfall', nursery: 'nursery', lab: 'lab', gym: 'gym', halt: 'gym', boss: 'boss', forge: 'forge', frontier: 'frontier', quests: 'quests' }
export const doorOf = (place: string): DoorId | null => DOOR_OF[place] ?? null
/** Cinder Gate has two houses and opens with whichever comes first. */
export const isShut = (doors: Doors | null | undefined, place: string): boolean => !doors ? false : place === 'gate' ? !doors.forge.open && !doors.frontier.open : doorOf(place) !== null && !doors[doorOf(place)!].open
export const townShut = (open: ReadonlySet<DoorId> | null, t: TownId): boolean => open !== null && (t === 'gate' ? !open.has('forge') && !open.has('frontier') : !open.has(t === 'dewfall' ? 'dewfall' : 'gym'))
/** "Opens with your first catch", for a place that is shut. */
export const opensWhen = (place: string): string => (place === 'gate' ? 'Opens with your first shard, or three badges' : doorOf(place) ? `Opens ${DOORS[doorOf(place)!].when}` : '')
