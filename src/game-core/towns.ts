// Three towns, what somebody in each is asking for, and what the night leaves by the camp (the journey). Pure.
//
// A favour is never a chore: it is asked of trips you were going to make anyway, it waits as long as it takes, and the next one comes the morning after. What a
// favour needs is counted from the trips themselves, so it cannot be claimed, only done; only handing something over is a choice of its own.
// The night's find needs no band and no good sleep. A well-slept night adds a little to it, and an unmeasured one takes nothing away.
import { BERRY_OF, rng } from './economy.ts'
import { placeFolk, type Biome } from './places.ts'
import { SPECIES } from './species.ts'

export type TownId = 'dewfall' | 'halt' | 'gate'
export type Service = 'mart' | 'lab' | 'nursery' | 'garden' | 'gym' | 'boss' | 'forge' | 'frontier'
export interface Town { name: string; line: string; near: Biome; rooms: Service[]; who: { name: string; art: string } }
export const TOWNS: Record<TownId, Town> = {
  dewfall: { name: 'Dewfall Village', line: 'Four roofs, one bakery, and everybody knows your partner’s name.', near: 'meadow', rooms: ['mart', 'lab', 'nursery', 'garden'], who: { name: 'Lass Wren', art: 'lass' } },
  halt: { name: 'Redstep Halt', line: 'Where the caravans stop, and the ones who want a fight wait for them.', near: 'canyon', rooms: ['gym', 'boss'], who: { name: 'Hiker Dale', art: 'hiker' } },
  gate: { name: 'Cinder Gate', line: 'The last lamps before the high road. The forge never goes out.', near: 'volcano', rooms: ['forge', 'frontier'], who: { name: 'Veteran Maud', art: 'veteranf' } },
}
export const TOWN_IDS = Object.keys(TOWNS) as TownId[]

export type FavourKind = 'visit' | 'win' | 'bring' | 'meet' | 'give'
export interface Favour { town: TownId; /** the how-many-th this town has asked */ i: number; kind: FavourKind; place?: Biome; type?: string; item?: string; need: number; have: number; from: string; coins: number; items: [string, number][] }
export interface TownState { done: number; now: Favour | null; /** the day the last one was done, and the day its people gave you something to keep */ last?: string; gift?: string }
/** After this many, a town gives you something of its own. */
export const FRIEND_AT = 5
const TYPES = ['Water', 'Fire', 'Grass', 'Electric', 'Bug', 'Flying', 'Rock', 'Ghost', 'Psychic', 'Normal']
const THANKS: [string, number][] = [['great-ball', 3], ['rare-candy', 1], ['quick-ball', 2], ['timer-ball', 2], ['ultra-ball', 2]]
/** The types a town may ask to see: those with somebody of the first region living where you can already go. Asked for a Fire type before any place that has one is
 *  open, a town would have nothing else to say for weeks. */
const typesIn = (open: readonly Biome[]): string[] => {
  const live = new Set(open.flatMap((b) => placeFolk(b)).filter((id) => SPECIES[id].g === 1).flatMap((id) => [SPECIES[id].t, SPECIES[id].t2]))
  const can = TYPES.filter((t) => live.has(t))
  return can.length ? can : ['Normal']
}
/** The next thing asked, from places you can already reach. Each town leans its own way: the village asks for news and berries, the halt for fights, the gate for both. */
export function askFor(town: TownId, i: number, open: readonly Biome[], day: string): Favour {
  const r = rng(`favour:${town}:${i}`), lean: Record<TownId, FavourKind[]> = { dewfall: ['visit', 'give', 'meet', 'visit', 'give'], halt: ['win', 'bring', 'visit', 'win', 'meet'], gate: ['bring', 'win', 'visit', 'give', 'bring'] }
  const kind = lean[town][i % 5], place = open[Math.floor(r() * open.length)] ?? 'meadow', kinds = kind === 'bring' ? typesIn(open) : TYPES, type = kinds[Math.floor(r() * kinds.length)], berries = Object.values(BERRY_OF), item = berries[Math.floor(r() * berries.length)]
  const need = kind === 'visit' ? 2 : kind === 'give' ? 3 : kind === 'win' ? 2 : kind === 'bring' ? 2 : 2, thanks = THANKS[Math.floor(r() * THANKS.length)]
  return { town, i, kind, need, have: 0, from: day, coins: 90 + 10 * Math.floor(r() * 7), items: [thanks], ...(kind === 'visit' || kind === 'meet' ? { place } : {}), ...(kind === 'bring' ? { type } : {}), ...(kind === 'give' ? { item } : {}) }
}
export interface TripSeen { place: Biome; kind: string; won: boolean; /** the types of those who stood in the fight */ types: readonly string[] }
/** What one trip does for it: 1 or nothing. Handing over is not a trip. */
export const favourStep = (f: Favour, t: TripSeen): number =>
  f.kind === 'visit' ? Number(t.place === f.place) : f.kind === 'win' ? Number(t.kind === 'trainer' && t.won) : f.kind === 'bring' ? Number(t.won && t.types.includes(f.type!)) : f.kind === 'meet' ? Number(t.place === f.place && (t.kind === 'wild' || t.kind === 'rare')) : 0
export const favourId = (f: Pick<Favour, 'town' | 'i'>): string => `${f.town}:${f.i}`

// ── the night ──
export type NightKind = 'berry' | 'coins' | 'ball' | 'visitor'
export interface Night { day: string; kind: NightKind; item?: string; n?: number; /** who came by, and from where */ form?: string; place?: Biome; /** one berry more, for a night slept well */ well?: string }
export const WELL_SLEPT = 75
const DROPS = ['great-ball', 'quick-ball', 'dusk-ball', 'net-ball']
/** `strangers`: who lives in reach and has not been met. */
export function nightFind(day: string, strangers: readonly { form: string; place: Biome }[], score: number | null): Night {
  const r = rng(`night:${day}`), x = r(), berries = Object.values(BERRY_OF), well = r(), a = berries[Math.floor(r() * berries.length)]
  const extra = (score ?? 0) >= WELL_SLEPT ? { well: berries[Math.floor(well * berries.length)] } : {}
  if (x < 0.34 && strangers.length) { const s = strangers[Math.floor(r() * strangers.length)]; return { day, kind: 'visitor', form: s.form, place: s.place, ...extra } }
  if (x < 0.62) return { day, kind: 'berry', item: a, n: 1 + Math.floor(r() * 2), ...extra }
  if (x < 0.86) return { day, kind: 'coins', n: 30 + 10 * Math.floor(r() * 4), ...extra }
  return { day, kind: 'ball', item: DROPS[Math.floor(r() * DROPS.length)], n: 1, ...extra }
}
