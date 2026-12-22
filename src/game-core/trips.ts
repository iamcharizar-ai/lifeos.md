// Expeditions (version 24): what a day's real life lets you go out and do, where you can go, and what a trip pays. Pure.
//
// One rule: walking and habits earn trips; a trip is one outing to a place on the map. Nothing is taken for not going: trips wait (up to
// TRIP_BANK overnight), so a week away is a full bag, not a debt.
import type { Doors } from './doors.ts'
import { isTrialTrip, readTrialNumber, TRIALS, trialFoes, type TrialId, type TrialState } from './trials.ts'
import type { DayFacts } from './facts.ts'
import { FREE_PLACE, PLACE_INFO, placeFolk, sceneItem, type Biome } from './places.ts'
import { EDGE_IDS, STAYS, type Edge, type Entrant, type Setup } from './battle.ts'
import { ranOn } from './fitness.ts'
import { SPECIES } from './species.ts'
import { isGear } from './gear.ts'
import { MOODS } from './halls.ts'
import type { Night, TownId, TownState } from './towns.ts'
import { isLairTrip, type Quests } from './quests.ts'
import { isRaidTrip, raidFoe, readRaidNumber, type RaidState } from './raid.ts'
import { arenaFoes, brainOf, isArenaTrip, roams, readArenaNumber, ROUNDS, type ArenaId, type ArenaState } from './arena.ts'
import { gymFoes, gymLeader, isGymTrip, lessonOf, readGymNumber } from './gymfight.ts'
import { BERRY_OF, rng } from './economy.ts'
import { SHINY_ODDS_WORN, type Rarity } from './rules.ts'

// ── earning trips ──
export const STEPS_PER_TRIP = 5000
export const STEP_TRIPS = 2
/** How many wait overnight. A day's own trips are never cut: only what is left when it ends. */
export const TRIP_BANK = 6
/** How far a trip's number may run ahead of the count (see goTrip): enough for every trip of a busy fortnight, not a mistake in a record. */
export const TRIP_GAP = 60
/** The first morning starts with this many. */
export const TRIP_WELCOME = 3
export type { Doors } from './doors.ts'
export type TripSource = 'steps' | 'code' | 'fitness' | 'arbor' | 'guitar' | 'chores'
/** Today's trips by where they came from: one for each 5,000 steps (two at most), one for each effort pillar done, one for half the chores. */
export function tripsOf(f: Pick<DayFacts, 'habits' | 'body'>): Partial<Record<TripSource, number>> {
  const out: Partial<Record<TripSource, number>> = {}
  const walked = Math.min(STEP_TRIPS, Math.floor(Math.max(0, f.body?.steps ?? 0) / STEPS_PER_TRIP))
  if (walked) out.steps = walked
  for (const t of ['code', 'fitness', 'arbor', 'guitar'] as const) if (f.habits.some((h) => h.pillar && h.tag === t && h.frac >= 1)) out[t] = 1
  const chores = f.habits.filter((h) => !h.pillar && !h.measured)
  if (chores.length && chores.filter((h) => h.frac >= 1).length / chores.length >= 0.5) out.chores = 1
  return out
}
// ── second wind: what cardio is for ──
/**
 * A day with a recorded run, ride, swim or row gives one second wind. Spent as you set out, it changes what the trip is for:
 *   far    past the usual turning: rarer and stronger than anything near the road
 *   roads  a normal trip that also learns every road out of the place
 * So it asks what you want from today, which walking and habits never do. Steps cannot earn one.
 */
export type Pace = 'far' | 'roads'
export const WIND_BANK = 2
/** The most one week can give, over any seven days: a fourth session is for you, not for the game. */
export const WIND_WEEK = 3
/** The first morning has one, so the choice is met before it is earned. */
export const WIND_WELCOME = 1
export const windOf = (f: Pick<DayFacts, 'body'>, daysThisWeek: number): number => (ranOn(f) === true && daysThisWeek < WIND_WEEK ? 1 : 0)
/** How many levels stronger the far side is: one for a new trainer, three from level 30 (tools/trip-odds.mjs: three beat a new one nearly every time). */
export const farLevels = (best: number): number => 1 + Math.min(2, Math.floor(best / 15))

export const sumTrips = (s: Partial<Record<TripSource, number>>): number => Object.values(s).reduce((n, x) => n + (x ?? 0), 0)
/** What today's work gives every battle fought today (battle.ts EDGES). */
export function edgesOf(f: Pick<DayFacts, 'habits' | 'body'> | undefined): Edge[] {
  if (!f) return []
  const did = (t: string) => f.habits.some((h) => h.tag === t && h.pillar && h.frac > 0)
  const on: Record<Edge, boolean> = { gym: did('fitness'), steps: (f.body?.steps ?? 0) >= 8000, code: did('code'), arbor: did('arbor'), guitar: did('guitar'), sleep: (f.body?.sleepScore ?? 0) >= 80 }
  return EDGE_IDS.filter((e) => on[e])
}

// ── the region ──
export interface Route { name: string; line: string; /** levels its Pokemon are met at, before badges */ lv: number; to: Biome[] }
/** The map: every place is one the game already had; here each has a name, a level and roads to others. */
export const ROUTES: Record<Biome, Route> = {
  meadow: { name: 'Dewfall Meadow', line: 'Soft grass, slow mornings, and something always rustling.', lv: 4, to: ['flowers', 'shore', 'plain'] },
  flowers: { name: 'Petalwick Gardens', line: 'Rows gone wild. The bees keep the paths now.', lv: 6, to: ['meadow', 'marsh', 'ruins'] },
  shore: { name: 'Saltglass Coast', line: 'The tide leaves things behind twice a day.', lv: 7, to: ['meadow', 'marsh', 'cliff'] },
  plain: { name: 'Voltreach Plains', line: 'The old pylons still hum before a storm.', lv: 8, to: ['meadow', 'canyon', 'steel'] },
  marsh: { name: 'Murkmire', line: 'Nothing here is as shallow as it looks.', lv: 9, to: ['flowers', 'shore', 'ruins'] },
  canyon: { name: 'Redstep Canyon', line: 'Cut by a river nobody has ever seen.', lv: 11, to: ['plain', 'cave', 'volcano'] },
  cliff: { name: 'Skylark Cliffs', line: 'Hold your hat. The wind takes a toll.', lv: 11, to: ['shore', 'pass'] },
  steel: { name: 'Gearholt Works', line: 'The machines stopped. Not all of them.', lv: 12, to: ['plain', 'volcano'] },
  ruins: { name: 'Duskwatch Ruins', line: 'Somebody lit the lanterns before you came.', lv: 13, to: ['flowers', 'marsh', 'cave'] },
  cave: { name: 'Hollowdeep Cave', line: 'Your footsteps come back a moment late.', lv: 14, to: ['canyon', 'ruins', 'snow'] },
  snow: { name: 'Hushfall Slopes', line: 'Snow takes every sound but one.', lv: 15, to: ['cave', 'pass'] },
  volcano: { name: 'Ember Ridge', line: 'Warm stone, black sand, and an old forge below.', lv: 16, to: ['canyon', 'steel'] },
  pass: { name: 'Wyrm Pass', line: 'The last road up. The oldest ones nest here.', lv: 18, to: ['cliff', 'snow'] },
}
export const PLACE_IDS = Object.keys(ROUTES) as Biome[]
/** Places in a sentence: A, B and C. */
export const placesSaid = (all: readonly Biome[]): string => all.map((b) => ROUTES[b].name).join(', ').replace(/, ([^,]*)$/, ' and $1')
/** Trips to the places beside a closed one that find the way in. (A place bought in the Rare shop is open at once, as before.) */
export const SCOUT = 3
export const scouted = (b: Biome, at: Partial<Record<Biome, number>>): number => ROUTES[b].to.reduce((n, x) => n + (at[x] ?? 0), 0)
export const placeOpen = (b: Biome, inv: Record<string, number>, at: Partial<Record<Biome, number>>): boolean =>
  b === FREE_PLACE || (inv[sceneItem(b)] ?? 0) > 0 || scouted(b, at) >= SCOUT
/** Can a trip go toward it: is any place beside it open? */
export const reachable = (b: Biome, open: readonly Biome[]): boolean => open.includes(b) || ROUTES[b].to.some((x) => open.includes(x))
const DARK: readonly Biome[] = ['cave', 'ruins']
export const isDark = (b: Biome): boolean => DARK.includes(b)

// ── a trip: three ways on, one taken ──
export type LeadKind = 'wild' | 'rare' | 'trainer' | 'find'
export interface Lead { kind: LeadKind; foes: Entrant[]; rarity: Rarity; shiny?: boolean; trainer?: { name: string; art: string; says: string }; item?: string; n?: number; coins?: number }
export interface TripWorld { regions: number; badges: number; own: (form: string) => boolean; /** the strongest Pokemon you have */ best: number }
/** Once fully trained, a Pokemon goes on learning from fights at half the pace: enough to stay level with the leaders of the next region, never to leave them all behind in a week. */
export const TRAINED_XP = 0.5
export const xpWon = (foes: readonly { lv: number }[]): number => foes.reduce((n, f) => n + 18 + f.lv * 3, 0)
/**
 * What a lost fight with a leader, a trainer or a legend teaches one of the three: half of what it is worth to beat as much of their team as was beaten, by the HP that is gone. One who is far
 * below them learns as from somebody LOSS_REACH levels up: the rest went over its head. So a good loss is worth an ordinary trip, never a win, and three small
 * ones sent in to be flattened learn next to nothing. Walking out teaches nothing at all (fold.ts goGym).
 */
export const LOSS_PART = 0.5, LOSS_REACH = 10
export const lossXp = (foes: readonly { lv: number; hp: number; max: number }[], lv: number): number =>
  Math.round(LOSS_PART * foes.reduce((n, f) => n + xpWon([{ lv: Math.min(f.lv, lv + LOSS_REACH) }]) * (1 - Math.min(1, Math.max(0, f.hp / f.max))), 0))
const TRAINERS: { name: string; art: string; says: string }[] = [
  { name: 'Hiker Dale', art: 'hiker', says: 'You walk like someone who means it. Care for a round?' }, { name: 'Lass Wren', art: 'lass', says: 'My team has been bored all day!' },
  { name: 'Ranger Tomo', art: 'pokemonranger', says: 'This path is safe. Mostly because of me.' }, { name: 'Black Belt Iggy', art: 'blackbelt', says: 'Three sets. Then we battle.' },
  { name: 'Guitarist Fen', art: 'guitarist', says: 'I only know four chords. They are enough.' }, { name: 'Ace Trainer Sol', art: 'acetrainer', says: 'Show me what you have been working on.' },
  { name: 'Bug Catcher Pip', art: 'bugcatcher', says: 'Mine are small but there are lots of them!' }, { name: 'Veteran Maud', art: 'veteranf', says: 'I came back to this after ten years. So can you.' },
]
const STONE_AT: Partial<Record<Biome, string>> = { volcano: 'fire-stone', shore: 'water-stone', plain: 'thunderstone', meadow: 'leaf-stone', cave: 'moon-stone', flowers: 'sun-stone', ruins: 'dusk-stone', pass: 'dawn-stone', snow: 'ice-stone', cliff: 'shiny-stone', marsh: 'leaf-stone', canyon: 'sun-stone', steel: 'thunderstone' }
export const stoneAt = (b: Biome): string => STONE_AT[b] ?? 'leaf-stone'
/** The form of a line at a level: what a wild one or a trainer's would be by then. */
const grown = (base: string, lv: number, r: () => number): string => {
  let id = base
  for (const at of [18, 38]) { const e = SPECIES[id]?.e; if (lv >= at && e?.length) id = e[Math.floor(r() * e.length)] }
  return SPECIES[id] ? id : base
}
/** The level a caught Pokemon joins at: a little higher with every badge, always short of its first evolution, so raising it is still yours to do. */
export const joinLevel = (badges: number): number => Math.min(15, 5 + badges)

/** Level of what is met there: the place's own, higher with badges, never far past the strongest you have, and never so far below it that there is no fight. */
export const levelAt = (b: Biome, w: Pick<TripWorld, 'badges' | 'best'>): number => Math.max(2, w.best - 5, Math.min(ROUTES[b].lv + w.badges * 3, w.best + 1, 60))

export const shinyAt = (place: Biome, n: number, way: number, far = false): boolean => rng(`trip-shiny:${n}:${place}:${way}${far ? ':far' : ''}`)() < 1 / SHINY_ODDS_WORN

/**
 * The three ways on from the head of a place's path on trip number `n`: always the same three until a trip is made. `far` is the same path past
 * its turning: the same trainer or find at the third way (their draws are taken in the same order), with rarer and stronger Pokemon.
 */
export function leadsOf(place: Biome, n: number, w: TripWorld, far = false): Lead[] {
  // a gym leader's challenge: one way, and they are standing in it (gymfight.ts)
  if (isGymTrip(n)) {
    const g = readGymNumber(n)!, l = gymLeader(g)
    return l ? [{ kind: 'trainer', rarity: 'C', trainer: { name: l.name, art: l.sprite, says: '' }, foes: gymFoes(g) }] : []
  }
  if (isArenaTrip(n)) {
    const k = readArenaNumber(n)
    if (!k) return []
    const t = TRAINERS[Math.floor(rng(`arena-who:${n}`)() * TRAINERS.length)], one: Lead = { kind: 'trainer', rarity: 'C', trainer: k.round === ROUNDS - 1 ? { name: brainOf(k.id), art: 'acetrainer', says: '' } : t, foes: roams(k.id) ? [] : arenaFoes(k) }
    // the Pike and the Pyramid have three ways on, whoever is met on them
    return roams(k.id) ? [one, one, one] : [one]
  }
  // a leader's challenge
  if (isTrialTrip(n)) { const k = readTrialNumber(n); return k ? [{ kind: 'trainer', rarity: 'C', trainer: { ...TRIALS[k.id].who, says: '' }, foes: trialFoes(k.id) }] : [] }
  if (isRaidTrip(n)) { const k = readRaidNumber(n); return k ? [{ kind: 'trainer', rarity: 'C', trainer: { name: 'The storm', art: 'veteranf', says: '' }, foes: [raidFoe(k, w.best)] }] : [] }
  // a legend in its lair: what stands there is in the record, checked against the search it belongs to
  if (isLairTrip(n)) return [{ kind: 'rare', rarity: 'L', foes: [] }]
  const r = rng(`trip:${n}:${place}`)
  const folk = placeFolk(place).filter((id) => (SPECIES[id].g ?? 9) <= w.regions)
  const pool = folk.length ? folk : placeFolk(FREE_PLACE).filter((id) => (SPECIES[id].g ?? 9) <= w.regions)
  const lv = levelAt(place, w) + (far ? farLevels(w.best) : 0)
  const pick = (want: Rarity[], not: string[]): string => {
    const of = pool.filter((id) => want.includes((SPECIES[id].r ?? 'C') as Rarity) && !not.includes(id))
    const from = of.length ? of : pool.filter((id) => !not.includes(id)).length ? pool.filter((id) => !not.includes(id)) : pool
    // what you do not have yet is three times as likely
    const w8 = from.map((id) => (w.own(id) ? 1 : 3))
    let x = r() * w8.reduce((a, b) => a + b, 0)
    return from[w8.findIndex((v) => (x -= v) < 0)] ?? from[0]
  }
  const shiny = (k: number) => shinyAt(place, n, k, far)
  const wildLead = (k: number, want: Rarity[], not: string[], up: number): Lead => {
    const form = pick(want, not), rarity = (SPECIES[form].r ?? 'C') as Rarity
    return { kind: rarity === 'C' ? 'wild' : 'rare', rarity, foes: [{ uid: 'wild', form, lv: Math.max(2, lv + up), ...(shiny(k) ? { shiny: true } : {}) }], ...(shiny(k) ? { shiny: true } : {}) }
  }
  const first = wildLead(0, r() < 0.7 ? (far ? ['U'] : ['C']) : far ? ['U', 'R'] : ['C', 'U'], [], Math.floor(r() * 3) - 2)
  const second = wildLead(1, r() < 0.45 || far ? ['R'] : ['U'], [first.foes[0].form], 1)
  const x = r()
  let third: Lead
  if (x < 0.55) {
    const t = TRAINERS[Math.floor(r() * TRAINERS.length)]
    const a = grown(pick(['C', 'U'], []), lv, r), b = grown(pick(['C', 'U', 'R'], [a]), lv, r)
    third = { kind: 'trainer', rarity: 'C', trainer: t, foes: [{ uid: 'foe-0', form: a, lv: Math.max(2, lv - 1) }, { uid: 'foe-1', form: b, lv }], coins: 60 + lv * 4 }
  } else {
    const y = r(), berries = Object.values(BERRY_OF)
    third = { kind: 'find', rarity: 'C', foes: [], ...(far ? (y < 0.5 ? { item: STONE_AT[place] ?? 'leaf-stone', n: 1 } : y < 0.8 ? { item: 'rare-candy', n: 1 } : { item: 'ultra-ball', n: 3 }) : y < 0.42 ? { item: berries[Math.floor(r() * berries.length)], n: 2 } : y < 0.72 ? { item: 'great-ball', n: 2 } : y < 0.9 ? { coins: 100 + Math.floor(y * 1000) % 90 } : y < 0.95 ? { item: 'rare-candy', n: 1 } : { item: STONE_AT[place] ?? 'leaf-stone', n: 1 }) }
  }
  return [first, second, third]
}

// ── a trip in the ledger ──
/**
 * One trip as it was made. It holds the fight as it began (who went, at what level, what stood there) and the choices, never the result: the fold runs the
 * battle again. The levels are written down because a habit ticked later the same day raises them, and must not rewrite a fight already fought.
 */
export interface TripRecord {
  v: 1
  /** which trip this is: a second one with a number already used is the same trip sent twice, or two devices at once, and only the first stands */
  n: number
  place: Biome
  /** 0 to 2, the way taken; 'here' is the wild Pokemon standing by your camp */
  way: number | 'here'
  squad: Entrant[]
  foes: Entrant[]
  /** a second wind spent on it (never with 'here') */
  pace?: Pace
  /** 'here' only: the day that Pokemon came to the camp, so a fight kept overnight is not mistaken for the next one to stand there */
  since?: string
  /** 'here' only: the share of its HP that was left */
  hp?: number
  /** you had caught this species before (a Repeat Ball asks) */
  owned?: boolean
  /** nobody but the starter was with you yet: a wild one goes easier on them (battle.ts ALONE_HITS). A record from before this has none, and is fought as it was */
  alone?: true
  /** a fight not won teaches by the damage done (lossXp), and walking out nothing. A record from before this has none, and pays what it paid */
  fair?: true
  edges: Edge[]
  acts: string[]
  /** the Pyramid only: what was found and used on whom, before the way was taken */
  use?: [find: string, uid: string][]
}
const isEntrant = (e: unknown): e is Entrant => {
  const x = e as Entrant
  return Boolean(x) && (x.gear === undefined || isGear(x.gear)) && (x.giga === undefined || Boolean(SPECIES[x.giga])) && (x.hp === undefined || (x.hp >= 0 && x.hp <= 1)) && (x.st === undefined || ['burn', 'par', 'psn', 'slp'].includes(x.st)) && (x.mood === undefined || x.mood in MOODS) && (x.megas === undefined || (Array.isArray(x.megas) && x.megas.length <= 2 && x.megas.every((f) => (SPECIES[x.form]?.m ?? []).includes(f)))) && typeof x.uid === 'string' && typeof x.form === 'string' && Boolean(SPECIES[x.form]) && Number.isInteger(x.lv) && x.lv >= 1 && x.lv <= 100 && (x.kit === undefined || (Array.isArray(x.kit) && x.kit.length <= 4 && x.kit.every((k) => typeof k === 'string')))
}
/** A record read from the ledger, or null when it is not one. */
export function readTrip(raw: string | undefined): TripRecord | null {
  try {
    const t = JSON.parse(raw ?? '') as TripRecord
    if (t.v !== 1 || !Number.isInteger(t.n) || !(t.place in ROUTES) || !(t.way === 'here' || t.way === 0 || t.way === 1 || t.way === 2)) return null
    if (!Array.isArray(t.squad) || t.squad.length < 1 || t.squad.length > 3 || !t.squad.every(isEntrant)) return null
    if (!Array.isArray(t.foes) || t.foes.length > 3 || !t.foes.every(isEntrant)) return null
    if (!Array.isArray(t.acts) || t.acts.length > 200 || !t.acts.every((a) => typeof a === 'string')) return null
    if (t.hp !== undefined && !(t.hp >= 0 && t.hp <= 1)) return null
    if (t.pace !== undefined && (t.way === 'here' || (t.pace !== 'far' && t.pace !== 'roads'))) return null
    if (t.use !== undefined && !(Array.isArray(t.use) && t.use.length <= 12 && t.use.every((u) => Array.isArray(u) && u.length === 2 && u.every((x) => typeof x === 'string')))) return null
    if (t.since !== undefined && typeof t.since !== 'string') return null
    if (t.fair !== undefined && t.fair !== true) return null
    return { ...t, edges: (Array.isArray(t.edges) ? t.edges : []).filter((e) => EDGE_IDS.includes(e)) }
  } catch { return null }
}
/** From this level a lone Pokemon can look after itself. */
export const ALONE_UNTIL = 12
/** The fight a trip was, as battle.ts wants it. The screen and the fold both make it here, so they run the same one. */
export function setupOf(t: TripRecord, trainer: boolean): Setup {
  const f = SPECIES[t.foes[0].form], gym = readGymNumber(t.n), rule = gym ? lessonOf(gym.league, gym.slot) : isLairTrip(t.n) ? 'awe' : isRaidTrip(t.n) ? 'raid' : isArenaTrip(t.n) ? ({ arena: 'judge', palace: 'mood' } as const)[readArenaNumber(t.n)?.id as 'arena' | 'palace'] ?? null : null, type = gym ? gymLeader(gym)?.type ?? '' : ''
  return {
    ...(rule === 'speed' || rule === 'ground' || rule === 'relay' || rule === 'giant' || rule === 'awe' || rule === 'raid' || rule === 'judge' || rule === 'mood' ? { rule: { id: rule, type } } : {}),
    kind: trainer ? 'trainer' : 'wild', seed: `trip:${t.n}:${t.place}:${t.way}${t.pace === 'far' ? ':far' : ''}`, foes: t.foes, squad: t.squad, edges: t.edges,
    ...(trainer ? {} : { rarity: (f?.r ?? SPECIES[f?.b ?? '']?.r ?? 'C') as Rarity, owned: Boolean(t.owned), dark: isDark(t.place), ...(t.alone && t.squad.length === 1 && t.squad[0].lv < ALONE_UNTIL ? { alone: true } : {}), ...(t.way === 'here' || isLairTrip(t.n) ? { hp: t.hp ?? 1 } : {}) }),
  }
}
export const placeName = (b: Biome): string => ROUTES[b].name
export { PLACE_INFO, STAYS, type Biome }

export interface TripLog { day: string; n: number; /** a leader's challenge (trials.ts) */ trial?: TrialId; /** a sign of the legend looked for: which one it was */ sign?: number; /** a raid: its week and its star */ raid?: { week: number; star: number }; /** a fight in a legend's lair */ lair?: { quest: number; left: number }; /** a fight in the Battle Frontier (arena.ts) */ arena?: { id: ArenaId; run: number; round: number; /** the Pike and the Pyramid: what was behind the way taken; what was found; halls passed; and, once out, the pot */ room?: string; finds?: string[]; halls?: number; out?: number }; /** a gym leader's challenge: how many of theirs went down, of how many, the share of HP the one standing had left, and the level of the best of yours that day */ gym?: { league: number; slot: number; down: number; of: number; left: number; best?: number }; place: Biome; pace?: Pace; /** the places whose roads this trip found */ found?: Biome[]; kind: LeadKind | 'here'; form?: string; shiny?: boolean; lv?: number; how: 'caught' | 'won' | 'lost' | 'fled' | 'left' | 'found'; squad: string[]; fought: string[]; xp: number; coins?: number; item?: string; count?: number; /** the Pokemon caught, or the one it became hearts for */ uid?: string }
/** What the screens read (game.trips). */
export interface Trips { on: boolean; trials: TrialState; /** what is open in a new adventure (doors.ts); null when everything is */ doors: Doors | null; /** where each Frontier run stands */ arena: Record<ArenaId, ArenaState>; bank: number; n: number; from: Partial<Record<TripSource, number>>; at: Partial<Record<Biome, number>>; /** trips from each place as its roads count them: a second wind spent on the roads counts as SCOUT */ reach: Partial<Record<Biome, number>>; /** second winds waiting, today's, and how many days of the last seven gave one */ wind: { bank: number; today: number; week: number }; open: Biome[]; best: number; badges: number; edges: Edge[]; log: TripLog[]; /** the search for a legend, and those that ended */ quests: Quests; /** the week's raid */ raid: RaidState; /** the three towns: what each asks for now, and how many it has been helped with (towns.ts) */ towns: Record<TownId, TownState>; /** what this morning found by the camp */ night: Night | null; /** the places that have nothing left to ask, and the day each was finished */ done: Partial<Record<Biome, string>> }
