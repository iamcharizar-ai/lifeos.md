// A gym as a battle (version 24): who a leader sends out, what the gym teaches, and how strong they are today. Pure.
//
// Two things meet here. The work of each day still wears the leader's guard down, as it always has (fold.ts); and the badge itself is now won by fighting them.
// The guard is levels: a leader nobody has worn at stands GUARD_LV above their mark, one worn to nothing stands at it. So work makes the fight fair, and
// playing it well can win it sooner.
//
// A challenge travels in the ledger as an ordinary trip whose number says which leader it was (GYM_N and up), so the same battle screen plays it and the same
// code replays it.
import { baseOf } from './basestats.ts'
import { rng } from './economy.ts'
import { LEAGUES, lineup, type Leader } from './gyms.ts'
import { biomeOf, type Biome } from './places.ts'
import { SPECIES } from './species.ts'
import type { Entrant } from './battle.ts'

export const GYM_N = 1_000_000
const SLOTS = 16, TRIES = 1000
export interface GymKey { league: number; slot: number; lap: number; tries: number }
/** Below the Frontier's numbers (arena.ts). */
export const isGymTrip = (n: number): boolean => n >= GYM_N && n < 10_000_000_000
export const gymNumber = (g: GymKey): number => GYM_N + ((g.lap * LEAGUES.length + g.league) * SLOTS + g.slot) * TRIES + (g.tries % TRIES)
export function readGymNumber(n: number): GymKey | null {
  if (!isGymTrip(n)) return null
  const x = n - GYM_N, at = Math.floor(x / TRIES), l = Math.floor(at / SLOTS)
  return { league: l % LEAGUES.length, slot: at % SLOTS, lap: Math.floor(l / LEAGUES.length), tries: x % TRIES }
}
export const gymLeader = (g: Pick<GymKey, 'league' | 'slot'>): Leader | null => { const l = LEAGUES[g.league]; return l ? lineup(l)[g.slot] ?? null : null }
/** Where they are fought: the place their type belongs to. */
export const gymPlace = (l: Leader): Biome => biomeOf(l.type)

// ── the lesson ──
export type Lesson = 'type' | 'cover' | 'speed' | 'status' | 'ground' | 'relay' | 'giant' | 'whole' | 'awe' | 'raid'
export const LESSONS: Record<Lesson, { name: string; icon: string; text: string; tip: string }> = {
  type: { name: 'Types', icon: 'scope-lens', text: 'Nothing hidden: one type, and what beats it.', tip: 'Bring moves that are strong against it.' },
  cover: { name: 'Cover', icon: 'pal-pad', text: 'The second one is not weak to what beats the first.', tip: 'Take two different types of attack, and switch.' },
  speed: { name: 'Speed', icon: 'quick-claw', text: 'Their team starts a step faster.', tip: 'Block a heavy hit, then strike while they are open.' },
  status: { name: 'Conditions', icon: 'full-heal', text: 'Their team burns, poisons, or puts to sleep.', tip: 'Switch out the one that is hurt.' },
  ground: { name: 'Home ground', icon: 'heat-rock', text: 'Moves of their own type hit a quarter harder here.', tip: 'Lead with something that resists it.' },
  relay: { name: 'Teamwork', icon: 'metronome', text: 'What one builds up, the next one inherits.', tip: 'End it quickly, before they set up.' },
  giant: { name: 'The last one', icon: 'key-stone', text: 'Their last Pokemon Mega Evolves, or grows huge.', tip: 'Keep your best healthy for the end.' },
  whole: { name: 'Everything', icon: 'expert-belt', text: 'A full team that covers its own weaknesses.', tip: 'Every one of your three has to matter.' },
  // no gym teaches this one: it is a legend's own (quests.ts)
  awe: { name: 'Roused', icon: 'soul-dew', text: 'Below half it hits harder, and a ball will hold it.', tip: 'What you take off it stays off.' },
  raid: { name: 'Raid', icon: 'power-band', text: 'It raises a wall twice. Break it, and it reels.', tip: 'Each hit takes a piece, a super effective one two, a Max Move two.' },
}
const ORDER: Lesson[] = ['type', 'cover', 'speed', 'status', 'ground', 'relay', 'giant', 'whole']
const FOUR: Lesson[] = ['speed', 'status', 'ground', 'relay']
export function lessonOf(league: number, slot: number): Lesson {
  const l = LEAGUES[league]
  if (!l || slot < l.gyms.length) return ORDER[slot] ?? 'whole'
  return slot >= lineup(l).length - 1 ? 'giant' : FOUR[slot - l.gyms.length] ?? 'whole'
}

// ── the team ──
/** The Pokemon each is known for, in the order of their league's lineup. */
const ACES: string[][] = [
  ['onix', 'starmie', 'raichu', 'vileplume', 'weezing', 'alakazam', 'arcanine', 'rhydon', 'lapras', 'machamp', 'gengar', 'dragonite', 'pidgeot'],
  ['blastoise', 'dewgong', 'venusaur', 'alakazam', 'dragonite'],
  ['pidgeot', 'scizor', 'miltank', 'gengar', 'poliwrath', 'steelix', 'mamoswine', 'kingdra', 'xatu', 'crobat', 'machamp', 'houndoom', 'dragonite'],
  ['probopass', 'hariyama', 'manectric', 'torkoal', 'slaking', 'altaria', 'solrock', 'milotic', 'absol', 'dusknoir', 'walrein', 'salamence', 'metagross'],
  ['rampardos', 'roserade', 'lucario', 'floatzel', 'mismagius', 'bastiodon', 'froslass', 'electivire', 'drapion', 'hippowdon', 'magmortar', 'bronzong', 'garchomp'],
  ['simisage', 'watchog', 'leavanny', 'zebstrika', 'excadrill', 'swanna', 'beartic', 'haxorus', 'chandelure', 'bisharp', 'gothitelle', 'conkeldurr', 'volcarona'],
  ['vivillon', 'tyrantrum', 'lucario', 'gogoat', 'heliolisk', 'sylveon', 'slowking', 'avalugg', 'pyroar', 'clawitzer', 'aegislash', 'noivern', 'gardevoir'],
  ['gumshoos', 'araquanid', 'salazzle', 'lurantis', 'vikavolt', 'ribombee', 'persian-alola', 'mudsdale', 'crabominable', 'lycanroc', 'palossand', 'toucannon', 'lycanroc'],
  ['eldegoss', 'drednaw', 'centiskorch', 'machamp', 'alcremie', 'coalossal', 'obstagoon', 'duraludon', 'gengar', 'lapras', 'grimmsnarl', 'dubwool', 'charizard'],
  ['lokix', 'sudowoodo', 'bellibolt', 'crabominable', 'dudunsparce', 'houndstone', 'espathra', 'cetitan', 'clodsire', 'tinkaton', 'flamigo', 'baxcalibur', 'glimmora'],
]
/** The first two gyms, where a new trainer has two or three small Pokemon. */
const FIRST: Record<number, string[]> = { 0: ['geodude', 'onix'], 1: ['psyduck', 'staryu'] }
const lineOf = (id: string) => SPECIES[SPECIES[id].b ?? id] ?? SPECIES[id]
/** Everyone a leader of this type could send: whole species of that type, no legends and no passing forms. */
const ofType = (type: string, gen: number): string[] => Object.keys(SPECIES).filter((id) => {
  const s = SPECIES[id]
  return !s.f && (s.t === type || s.t2 === type) && (lineOf(id).g ?? 99) <= gen && lineOf(id).r !== 'L'
})
const bulk = (id: string): number => baseOf(id).reduce((a, b) => a + b, 0)
const teams = new Map<string, string[]>()
/** Who they send, in order; the last is the one they are known for. Two for the first two gyms, three after. */
export function leaderTeam(league: number, slot: number): string[] {
  const key = `${league}:${slot}`, was = teams.get(key)
  if (was) return was
  const l = gymLeader({ league, slot })
  if (!l) return []
  const gen = LEAGUES[league].region ?? 1, r = rng(`gym:${key}`)
  const first = league === 0 ? FIRST[slot] : undefined
  if (first) { teams.set(key, first); return first }
  const named = ACES[league]?.[slot], ace = named && SPECIES[named] ? named : ofType(l.type, gen).sort((a, b) => bulk(b) - bulk(a))[0] ?? 'snorlax'
  const lesson = lessonOf(league, slot), want = 2, out: string[] = []
  // the ones before it are a little weaker than it, and early on are not grown yet
  const early = league === 0 && slot < 3, high = slot >= (LEAGUES[league]?.gyms.length ?? 8), champion = slot >= lineup(LEAGUES[league]).length - 1
  const fits = (id: string) => id !== ace && lineOf(id) !== lineOf(ace) && (early ? Boolean(SPECIES[id].e) && bulk(id) <= 290 : bulk(id) <= Math.max(bulk(ace), 320) && bulk(id) >= (high ? 280 : 230) && (!SPECIES[id].e || (league === 0 && slot < 5)))
  // a champion keeps no one type; and where a region has too few of a type, the leader has travelled
  const kinds = champion ? [...new Set(LEAGUES[league].gyms.map((x) => x.type))] : [l.type]
  let from: string[] = []
  for (let g = gen; g <= 9 && from.length < 3; g++) from = [...new Set(kinds.flatMap((k) => ofType(k, g)))].filter(fits)
  while (out.length < want && from.length) {
    // the gym about cover sends one of two types; the whole team of the last gym does too
    const two = lesson === 'cover' || lesson === 'whole' ? from.filter((id) => SPECIES[id].t2 && !out.includes(id)) : []
    const pool = two.length ? two : from
    out.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
    const at = from.indexOf(out[out.length - 1])
    if (at >= 0) from.splice(at, 1)
  }
  const mega = lesson === 'giant' ? SPECIES[ace].m?.[0] : undefined
  const team = [...out, mega ?? ace]
  teams.set(key, team)
  return team
}

// ── how strong ──
export const GUARD_LV = 6
/** The mark: higher along the road, but always near what you have, as every place on the map is. */
export const gymLevel = (league: number, slot: number, lap: number, best: number): number => Math.max(4, best - (league === 0 && slot === 0 ? 10 : league === 0 && slot === 1 ? 7 : 4), Math.min(best, 10 + slot * 3 + league * 12 + lap * 20))
/** Their team as it stands: `share` is how much of the guard is left (1 untouched, 0 worn to nothing). */
export function gymFoes(g: Pick<GymKey, 'league' | 'slot' | 'lap'>, best: number, share: number): Entrant[] {
  const team = leaderTeam(g.league, g.slot), top = Math.min(100, gymLevel(g.league, g.slot, g.lap, best) + Math.round(GUARD_LV * Math.min(1, Math.max(0, share))))
  return team.map((form, i) => ({ uid: `foe-${i}`, form, lv: Math.max(2, top - (team.length - 1 - i)) }))
}
/** After a loss they have seen you fight, and you them: this much of the guard goes too. */
export const LOSS_WEARS = 0.15
/** How many leaders ahead of the count a win may stand (fold.ts goGym): what correcting a day or two can take back, not a mistake in a record. */
export const GYM_GAP = 3
/** Work past what a leader had left goes on to the next, up to half of theirs. */
export const CARRY = 0.5
