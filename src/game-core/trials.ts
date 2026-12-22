// The leaders' challenges: once a whole league's worth of badges is won, ten people you have beaten each ask for a team made a certain way. Pure.
//
// Levels do not decide them (yours all stand at 50, as in the Frontier) and neither does a week of work: what does is who you have, and how you put three of
// them together. Each is won once, can be tried again for a trip, and says who won it. The rule is judged by the Pokemon as they are in the game, never by
// what a record says of them.
import type { Entrant } from './battle.ts'
import { biomeOfForm, type Biome } from './places.ts'
import { kitOf } from './moves.ts'
import { SPECIES } from './species.ts'
import { effect } from './types.ts'

export const TRIAL_N = 40_000_000_000, TRIAL_LV = 50, TRIAL_BADGES = 8
const TRIES = 10_000
export type TrialId = 'kin' | 'small' | 'motley' | 'friends' | 'neighbours' | 'plain' | 'wind' | 'fresh' | 'raised' | 'council'
/** What a rule may ask of a Pokemon. */
export interface TrialMon { uid: string; form: string; base: string; origin: string; hearts: number }
interface Trial { name: string; who: { name: string; art: string }; place: Biome; foes: [string, string, string]; /** levels above yours */ up: number; /** the rule, to the player */ ask: string; ok: (three: readonly TrialMon[], w: { winners: ReadonlySet<string> }) => boolean; /** can this one be in such a team at all? */ one?: (m: TrialMon, w: { winners: ReadonlySet<string> }) => boolean }
const types = (form: string): string[] => { const s = SPECIES[form]; return s ? [s.t, ...(s.t2 ? [s.t2] : [])] : [] }
const each = (one: NonNullable<Trial['one']>): Pick<Trial, 'ok' | 'one'> => ({ one, ok: (three, w) => three.every((m) => one(m, w)) })
/** Old friends have this many hearts. */
export const OLD_FRIEND = 60
export const TRIALS: Record<TrialId, Trial> = {
  kin: { name: 'Family', who: { name: 'Brock', art: 'brock' }, place: 'canyon', foes: ['golem', 'cradily', 'aerodactyl'], up: 14, ask: 'Three that share a type.', ok: (t) => types(t[0].form).some((x) => t.every((m) => types(m.form).includes(x))) },
  small: { name: 'Small ones', who: { name: 'Misty', art: 'misty' }, place: 'shore', foes: ['poliwhirl', 'staryu', 'seadra'], up: 14, ask: 'Three that still have growing to do.', ...each((m) => Boolean(SPECIES[m.form]?.e?.length)) },
  motley: { name: 'Odd company', who: { name: 'Lt. Surge', art: 'ltsurge' }, place: 'plain', foes: ['electrode', 'lanturn', 'raichu'], up: 12, ask: 'Three with no type in common.', ok: (t) => { const all = t.flatMap((m) => types(m.form)); return new Set(all).size === all.length } },
  friends: { name: 'Old friends', who: { name: 'Erika', art: 'erika' }, place: 'flowers', foes: ['victreebel', 'ludicolo', 'vileplume'], up: 10, ask: `Three with ${OLD_FRIEND} hearts or more.`, ...each((m) => m.hearts >= OLD_FRIEND) },
  neighbours: { name: 'Neighbours', who: { name: 'Koga', art: 'koga' }, place: 'marsh', foes: ['muk', 'crobat', 'toxicroak'], up: 10, ask: 'Three whose kind live in the same place.', ok: (t) => t.every((m) => biomeOfForm(m.base) === biomeOfForm(t[0].base)) },
  plain: { name: 'No easy answer', who: { name: 'Sabrina', art: 'sabrina' }, place: 'ruins', foes: ['slowbro', 'gardevoir', 'alakazam'], up: 8, ask: 'Nobody whose own type beats Psychic.', ...each((m) => types(m.form).every((x) => effect(x, ['Psychic']) <= 1)) },
  wind: { name: 'Into the wind', who: { name: 'Blaine', art: 'blaine' }, place: 'volcano', foes: ['torkoal', 'houndoom', 'arcanine'], up: 4, ask: 'Three that Fire does not spare: nobody who resists it.', ...each((m) => effect('Fire', types(m.form)) >= 1) },
  fresh: { name: 'New faces', who: { name: 'Giovanni', art: 'giovanni' }, place: 'steel', foes: ['persian', 'nidoking', 'rhyperior'], up: 14, ask: 'Three who have not won a challenge yet.', ...each((m, w) => !w.winners.has(m.uid)) },
  raised: { name: 'Raised by hand', who: { name: 'Lorelei', art: 'lorelei-gen3' }, place: 'snow', foes: ['froslass', 'cloyster', 'lapras'], up: 12, ask: 'Three that hatched, or came back from a fossil.', ...each((m) => m.origin === 'egg' || m.origin === 'fossil') },
  council: { name: 'The council', who: { name: 'Blue', art: 'blue' }, place: 'cliff', foes: ['gyarados', 'alakazam', 'charizard'], up: 4, ask: 'Three who have each won a challenge.', ...each((m, w) => w.winners.has(m.uid)) },
}
export const TRIAL_IDS = Object.keys(TRIALS) as TrialId[]
export interface TrialState { /** challenges made, to tell one record from the next */ tries: number; won: Partial<Record<TrialId, { day: string; by: string[] }>> }
export const noTrials = (): TrialState => ({ tries: 0, won: {} })
export const winnersOf = (s: TrialState): Set<string> => new Set(Object.values(s.won).flatMap((w) => w!.by))
export const isTrialTrip = (n: number): boolean => n >= TRIAL_N && n < 50_000_000_000
export const trialNumber = (id: TrialId, tries: number): number => TRIAL_N + TRIAL_IDS.indexOf(id) * TRIES + (tries % TRIES)
export function readTrialNumber(n: number): { id: TrialId; tries: number } | null {
  const id = isTrialTrip(n) ? TRIAL_IDS[Math.floor((n - TRIAL_N) / TRIES)] : undefined
  return id ? { id, tries: (n - TRIAL_N) % TRIES } : null
}
/** They stand above fifty: a good answer to what they ask is worth more than that, a careless one is not. */
export const trialFoes = (id: TrialId, up = TRIALS[id].up): Entrant[] => TRIALS[id].foes.map((form, i) => ({ uid: `t${i}`, form, lv: TRIAL_LV + up, kit: kitOf(form, TRIAL_LV + up) }))
/** Three that would do, the ones named first where they can be; null when there are not three. */
export function threeFor(id: TrialId, mons: readonly TrialMon[], w: { winners: ReadonlySet<string> }): string[] | null {
  const t = TRIALS[id]
  const seen = new Set<string>()
  const can = mons.filter((m) => {
    if (id !== 'motley') return !t.one || t.one(m, w)
    // Identical typings cannot be used together in Odd company.
    const key = types(m.form).sort().join('/')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  for (let a = 0; a < can.length; a++) for (let b = a + 1; b < can.length; b++) for (let c = b + 1; c < can.length; c++) if (t.ok([can[a], can[b], can[c]], w)) return [can[a].uid, can[b].uid, can[c].uid]
  return null
}
export interface TrialPrize { coins: number; gems: number; items: [string, number][] }
/** For one won; the fifth and the tenth bring a shard that fits any Mega besides. */
export const trialPrize = (nth: number): TrialPrize => ({ coins: 300, gems: nth === 10 ? 40 : 12, items: nth === 5 || nth === 10 ? [['comet-shard', 1]] : [] })
