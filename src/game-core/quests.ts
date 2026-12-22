// Legendary quests and what each place asks of you (the journey). Pure.
//
// A Legend key no longer calls its legend to the camp. It starts a search: go where the legend lives, find its signs (any trip there finds one), then face it in
// its lair. What a fight takes off it stays off, so it is worn down over as many tries as it takes; it is never lost and there is no hurry. A search can be put
// down and the key comes back. Every legend already caught, and every key already held, is as it was.
//
// A fight in the lair travels as a trip with a number of its own (LAIR_FAIR_N and up: which search it is and which try), as gyms and the Frontier do.
import { LEGEND_KEYS } from './economy.ts'
import { biomeOfForm, type Biome } from './places.ts'

export const LAIR_N = 20_000_000_000
/** From here on a try that fails teaches by the damage it did (trips.ts lossXp). A number below is a try from before, and pays what it paid. */
export const LAIR_FAIR_N = 25_000_000_000
const TRIES = 1000
export const isLairTrip = (n: number): boolean => n >= LAIR_N && n < 30_000_000_000
export const lairNumber = (quest: number, tries: number, old = false): number => (old ? LAIR_N : LAIR_FAIR_N) + quest * TRIES + (tries % TRIES)
export function readLairNumber(n: number): { quest: number; tries: number; old?: true } | null {
  if (!isLairTrip(n)) return null
  const old = n < LAIR_FAIR_N, x = n - (old ? LAIR_N : LAIR_FAIR_N)
  return { quest: Math.floor(x / TRIES), tries: x % TRIES, ...(old ? { old: true as const } : {}) }
}

/** Signs to find before the lair: more for the two whose stories hold the others together. */
export const signsFor = (key: string): number => (key === 'red-chain' || key === 'azure-flute' ? 5 : 3)
export interface Quest { /** the how-many-th search this is */ id: number; key: string; form: string; place: Biome; from: string; signs: number; need: number; /** the share of its HP that is left */ hp: number; tries: number }
export interface QuestDone { id: number; key: string; form: string; place: Biome; from: string; day: string; tries: number; uid: string }
export interface Quests { now: Quest | null; begun: number; done: QuestDone[] }
export const noQuests = (): Quests => ({ now: null, begun: 0, done: [] })
export const startQuest = (id: number, key: string, form: string, day: string): Quest => ({ id, key, form, place: biomeOfForm(form), from: day, signs: 0, need: signsFor(key), hp: 1, tries: 0 })
/** Its level in the lair: over your strongest, as a legend should be, and never out of reach. */
export const lairLevel = (best: number): number => Math.max(20, Math.min(75, best + 3))
/** However well it is fought, this much of it is left for the ball. */
export const LAIR_LEAST = 0.04

/** What is told about each, when its search begins. */
export const RUMOUR: Record<string, string> = {
  'red-orb': 'The canyon floor was sea once. Something under it pushed the water out, and sleeps warm.',
  'blue-orb': 'Fishers here will not say why they turn back at the second buoy. Only that the sea leans.',
  'jade-orb': 'On the clearest nights a green line crosses the pass, higher than any bird flies.',
  'adamant-orb': 'Every clock at the works stopped on the same minute. One of them has started again, backwards.',
  'lustrous-orb': 'A walker went round the headland and came back before setting out.',
  'griseous-orb': 'The lanterns in the ruins throw one shadow too many.',
  'soul-dew': 'Climbers in trouble on the pass speak of a blue glider that is only there when they need it.',
  'eon-ticket': 'A stranger in red asks every traveller the same question, and is never seen to leave.',
  'rainbow-wing': 'After the last eruption, a feather lay on the cooling rock. It was not burnt.',
  'tidal-bell': 'The bell below the ruins rings before a storm. There is no rope, and the tower is under water.',
  'clear-bell': 'One morning a year the tide pools are clean to the bottom, and there are prints beside them.',
  auroraticket: 'A tower burned, long ago. Two that were inside it have never stopped running.',
  gracidea: 'Every spring a field that nobody planted flowers in one night, and says thank you.',
  meteorite: 'It fell behind the ruins, and the hole it made has been changing shape.',
  'azure-flute': 'There is a tune with no first note. Those who hear it say the meadow was here before the world.',
  'old-sea-map': 'The map shows an island where the ruins stand, and a child\'s drawing of something pink.',
  'member-card': 'The inn at Duskwatch has a room that is always taken. Nobody who sleeps next door sleeps well.',
  'magma-stone': 'The ridge has a second heartbeat. It is slower than the first.',
  'liberty-pass': 'A cellar under the ruins, a door with no lock, and somebody inside who has never lost.',
  mysticticket: 'The laboratory papers stop in the middle of a sentence. The wall behind the desk is gone.',
  'lock-capsule': 'It wakes for seven days in a thousand years. The works were built round where it lies.',
  'red-chain': 'Three stood guard over one. The old carvings show it pulling the land itself on a rope.',
  'god-stone': 'Three doors, in stone, in ice and in steel. The dots beside each are a hand\'s width apart, for reading in the dark.',
  'secret-key': 'Three birds that never share a sky. Where one has passed, the season is wrong for a week.',
  'dark-stone': 'It chose the one who would not give up an ideal. The pass still smells of thunder.',
  'light-stone': 'It chose the one who would not look away from the truth. Snow never settles on that ledge.',
}
const SIGN: Record<Biome, [string, string, string]> = {
  meadow: ['The grass is pressed flat in a ring, all one way.', 'Every small Pokemon here is facing the same hill.', 'A warm hollow, only just left.'],
  flowers: ['One row has flowered out of season.', 'The bees go round something you cannot see.', 'Petals, falling upward.'],
  shore: ['Prints below the tide line, far too deep.', 'The waves are breaking in the wrong order.', 'A stretch of water with no wind on it.'],
  plain: ['The old pylons are humming, and nothing feeds them.', 'A scorched line runs straight for a mile.', 'Your hair stands up. The sky is clear.'],
  marsh: ['The mist parts, and does not close.', 'Something has drunk half a pool.', 'The frogs have stopped, all at once.'],
  canyon: ['Fresh rockfall, pushed up and not down.', 'The echo answers before you call.', 'A step cut in the rock, as tall as you are.'],
  cliff: ['A nest wide enough to sleep in.', 'The wind holds its breath.', 'One feather, longer than your arm.'],
  steel: ['A gear as big as a house has moved.', 'Marks in the steel, like a thumb in clay.', 'The dead furnace is warm.'],
  ruins: ['A lantern lights as you pass, and goes out behind you.', 'The carving has one more figure than it had yesterday.', 'Dust hangs in the shape of something that was just here.'],
  cave: ['The drip has stopped.', 'Crystal, grown over a claw mark.', 'Two lights far in, that blink.'],
  volcano: ['Black glass, melted twice.', 'The ash is falling round something.', 'A track across the hot rock, walked slowly.'],
  snow: ['No snow has settled on this one stone.', 'The cold comes in steps.', 'A long call, from no direction.'],
  pass: ['Scales, each the size of a plate.', 'A cloud that has been turned inside out.', 'The road ends at a cave no map has.'],
}
/** What the n-th sign was, there. */
export const signText = (place: Biome, n: number): string => SIGN[place][(n - 1) % 3]
export const keyForms = (key: string): string[] => (Object.hasOwn(LEGEND_KEYS, key) ? LEGEND_KEYS[key].forms : [])

// ── what a place asks: three things, each done once ──
export type PlaceTask = 'walk' | 'duel' | 'folk'
export const PLACE_TASKS: PlaceTask[] = ['walk', 'duel', 'folk']
export const WALKS = 5
export interface PlaceState { id: PlaceTask; have: number; need: number }
/** `log`: trips made on the journey; `folk`: who can be met there now; `met`: whether you have. */
export function placeState(place: Biome, trips: number, duels: number, folk: readonly string[], met: (id: string) => boolean): PlaceState[] {
  void place
  const need = Math.max(1, Math.ceil(folk.length / 2))
  return [{ id: 'walk', have: Math.min(WALKS, trips), need: WALKS }, { id: 'duel', have: Math.min(1, duels), need: 1 }, { id: 'folk', have: Math.min(need, folk.filter(met).length), need }]
}
export const placeDone = (s: readonly PlaceState[]): boolean => s.every((x) => x.have >= x.need)
export const PLACE_GEMS = 10
export const REGION_GEMS = 50
