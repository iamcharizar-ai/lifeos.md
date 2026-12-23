// The whole game, as one pure function of the days so far.
//
// Nothing here is stored anywhere: partner, Box, collection, the wild Pokemon,
// the league and the Bag are recomputed from the day list every time, which is
// why two devices (and two apps) always show the same thing.
//
// A day's work does three different things:
//   how MUCH you did      → the partner's XP
//   how MANY habits you ticked → the wild Pokemon's HP (catching), and the ball it is thrown with
//   what KIND of work     → the gym leader's HP (the league)
// and a day with nothing ticked at all costs something small (see SLIP).
import { caredFor, contestKey, wellKept } from './contest.ts'
import { maxChoices, prizes, summonForm, type MaxChoice } from './special.ts'
import { chosen, chargeOf, weeklyMoves, MOVES, RUSH_TEAM, type Technique } from './techniques.ts'
import type { DayFacts, HabitFact } from './facts.ts'
import { edgesOf, joinLevel, leadsOf, PLACE_IDS, placeOpen, readTrip, ROUTES, setupOf, shinyAt, SCOUT, stoneAt, sumTrips, TRIP_BANK, TRIP_GAP, TRIP_WELCOME, tripsOf, WIND_BANK, WIND_WELCOME, windOf, LOSS_PART, LOSS_REACH, TRAINED_XP, lossXp, xpWon, type TripLog, type TripRecord, type Trips } from './trips.ts'
import { replay, TRIP_BALLS, type Battle, type Entrant } from './battle.ts'
import { knows } from './moves.ts'
import { ARENA_COINS, ARENA_IDS, ARENA_PRIZES, ARENAS, arenaFoes, arenaSquadOk, freshArena, HALL_GOLD, isArenaTrip, potOf, prepared, prizeOf, quietRoom, readArenaNumber, roams, roomOf, ROUNDS, hallTier, tradeIn, wornBy, wornSame, type ArenaId, type ArenaKey, type ArenaState } from './arena.ts'
import { PACK_MAX, POT_KEPT, type RoomKind } from './halls.ts'
import { SHARD_KINDS } from './legacy/economy.ts'
import { isTrialTrip, noTrials, readTrialNumber, TRIAL_BADGES, TRIAL_LV, TRIALS, trialFoes, trialPrize, winnersOf, type TrialMon } from './trials.ts'
import { doorsOf, earnedDoor, FIRST_EGG, nextDoor, townShut, type DoorId, type Earned } from './doors.ts'
import { askFor, favourId, favourStep, FRIEND_AT, nightFind, TOWN_IDS, TOWNS, type Favour, type Night, type TownId, type TownState } from './towns.ts'
import { isLairTrip, keyForms, LAIR_LEAST, noQuests, PLACE_GEMS, placeDone, placeState, readLairNumber, REGION_GEMS, startQuest } from './quests.ts'
import { giantOf, isRaidTrip, raidFoe, raidPrize, readRaidNumber, weekOfRaid, type RaidState } from './raid.ts'
import { BELL_HEARTS, COIN_MULT, EGG_XP, readPreset, type Preset } from './gear.ts'
import { readRoom, settleRoom, type RoomRow } from './room.ts'
import { freshStory, takeScene, type StoryState } from './story.ts'
import { GYM_GAP, gymFoes, gymLevel, gymNumber, isGymTrip, leaderTeam, readGymNumber } from './gymfight.ts'
import { emptyFacets, facetsFull, facetTakes, readFacet, type Facets, type Forging } from './facets.ts'
import { STAR_ENDURE_MIN, STAR_FOCUS, STAR_FRIENDS, STAR_MAX, STAR_PICKUP, STAR_SHARE, nextStarAt, starOptions, starsFor, SIG_CAP, SIG_CHARM, SIG_FLOW, SIG_FORAGE, SIG_INSIGHT, SIG_POWER, TRAINER_LEVELS, didWork, dreamHearts, sigStrength, signatureOf, trainerLevel, PERKS_V21, hasPerkV21, type PerkV21 } from './bond.ts'
import { addDays } from './facts.ts'
import { LEAGUES, lineup, type Leader } from './gyms.ts'
import {
  ADVANTAGE_MULT, BALL_MULT, CATCH_WEIGHTS, DAILY_PAY, GEMS, TRAIL_EGG_STEPS, V19_START, LEADER_HP, LEGENDARY_EVERY_WILD, MEGA_BONUS, MOMENTUM_WINDOW, NATURES, NATURE_DOMAIN, NATURE_STATS,
  CLAIM_AUTO, KIT_IRON, KIT_SHARD_EVERY, PAY_STREAK, PILLARS_FOR_A_DAY, REPEL_DAYS, SEASON_STEP, SHINY_ODDS, SHINY_ODDS_WORN, SLEEP_AFTER, SLEEP_DEEP, DEEP_SLEEP_MIN, DEEP_SLEEP_FROM, REVIEW_GEMS, SLEEP_HABIT, SLIP, STAKES_FROM, START_SPECIES, STAT_DAYS, STEPS_GOAL, TAGS,
  TEAM_BONUS, TEAM_HOLE, TEAM_NATURE, TEAM_OPEN_FROM, TEAM_SIZE, WEAK_MULT, WEEK_DAYS, WILD_HP, WILD_STAY, ballFor, bondLevel, evolveAt, graduateAt, levelOf, momentumMult, regionsOpen, wildHit, xpForLevel,
  type BondPerk, V13_START, V14_START, V15_START, V16_START, V20_START, BOND_PERKS,
  V21_START, V21_FIX, MOMENTUM_WINDOW_STEPS, MOMENTUM_OLD_STEPS, momentumWindow, EFFORT_TAGS, MAX_DAY_CHORES, DAY_XP_MULT, DAY_HIT_MULT, DAY_HEARTS, DAY_RESEARCH, DAY_GEMS, DAY_COINS, CHORE_COINS, FIRST_PILLAR, SLEEP_BONUS, bountyMult, MOMENTUM_STEPS, MOMENTUM_PILLARS, RANK_V21, DESK_BONUS, LEADER_GEMS_V21, MEGA_PER_BOND, DUPE_HEARTS, RIBBON_EVERY, RESEARCH_PARTY, MILESTONE_EVERY, HEART_CAP, MAX_LEVEL, RESEARCH_SLOTS, researchCost, researchCut, studyPoints, leaderHp, LEVEL_POWER, TEAM_LEVEL, MEGA_BOND, MEGA_DAY, hasPerk, PICKUP_BASE, PICKUP_STEP, ENDURE_DAYS, CRIT_BASE, CRIT_MULT, FRIENDS_XP, SHARE_XP, DYNAMAX, GIGANTAMAX,
  v22On, BOSS_POWER, LAB_BASE, TRAINER_HEARTS, trainerLevelV22, WILD_TICKS, SLIP_WILD_TICKS, TRACK_LEN,
  type Ball, type NatureStat, type Rarity, type Tag,
} from './rules.ts'
import { berryGain, labWorth, leaderHit, partyPower, pillarsOf, tierOf, type Fighter } from './v22.ts'
import { LAB_MEGA_X, MOMENTUM_LADDER, STONE_STREAK, hatchFirstOn, lastGiftOn, momentumLadder, scenesOn, v23On } from './rules.ts'
import { FREE_PLACE, biomeOfForm, placeFolk, placeOfScene, sceneItem, type Biome } from './places.ts'
import { fillOwed as fillOwedStones, forgeRecipe, goodRun, nextStone, recipeOf, type RowStone } from './v23.ts'
export type { RowStone } from './v23.ts'
import { featLive, featReward, championKey, BERRY_OF, trackPrize, milestoneOptionsV22, labReward, labCost, trainerOptions, convertV22, keptV22, pickupFindV22, PICKUP_COINS, FORGE_COINS, NURSERY_PLACE, NURSERY_IDS, inNursery, HELD_V22, MART_V22, GEAR_FOR, COUNTER_V21, EGG_WAIT_MAX, researchRewardV21, ribbonOptions, workEgg, BOOST, COMET_SHARD, DIRE_HIT, EVO_ITEMS, FOSSILS, LEGEND_KEYS, PICKUP_TIERS, PLATES, PLATE_BONUS, REMATCH_KEYS, plateFor, REVIVE_COST, TREASURE, VITAMINS, VITAMIN_MAX, VITAMIN_STEP, forgeFair, milestoneOptions, pickupFind, researchReward, type Option } from './economy.ts'
import { FACILITIES, GOLD_BP, GOLD_GEMS, REMATCH_BP, SILVER_BP, SILVER_GEMS, bpFor } from './frontier.ts'
import {
  BOSS_EDGE_V21, EFFORT_TASKS, MAX_DAY_BOSS, BOSS_MILESTONES_V21, BOSS_WIN_GEMS_V21, BOSS_CATCH_GEMS, BOSS_HEAL, BOSS_HP_PER_LEVEL, BOSS_KILL_GEMS, BOSS_MILESTONES, BOSS_SHINY, BOSS_TAG, BOSS_TASK_COINS, BOSS_TASK_MARKS, KILL_CAP, THROWS, THROW_AT, TYPE_EDGE,
  cardDone, cardWork, catchChance, strikeOf, type BossCard, type BossTask, type Member,
} from './boss.ts'
import { SPECIES, type SpeciesRec } from './species.ts'
import {
  AMULET_MULT, BALLS, BERRY_HEARTS, PARTY_VITAMIN, treasurePrice, MARKS, BOND_PARTY, BOND_STEP, CHEST, EGG_IDS, EGG_KINDS, WORK_EGG_RARE, eggNeed, isEgg, FEATS, FORGE_COST, GEAR, GEAR_ITEMS, HELD, LURES, MARK_OWNED, MARK_RECORD, MARK_TAGS, MASTERY_MAX, MASTERY_STEP, ONCE, SELL,
  STANDING, TM_SLOTS, WEEKLY_QUESTS, ballClass, dayGap, dealsFor, forgeShard, heldBonus, heldCommon, isMarkTag, lureTypes, martDeals, masteryCost, offerFor, rng, seasonReward, throwHp, tmType,
  type MarkTag, type Offer, type Reward, type ShopId,
} from './economy.ts'
import { beats, weakDomains } from './types.ts'

type Share = Record<Tag, { got: number; max: number }>
const emptyShare = (): Share => Object.fromEntries(TAGS.map((t) => [t, { got: 0, max: 0 }])) as Share
const ratio = (s: Share, t: Tag): number => (s[t].max > 0 ? s[t].got / s[t].max : 0)

/**
 * 5 Nov 2026: every item used in the Pokedex was counted twice on screen until a reload (the ledger's copy of it was not recognised
 * as the same event), so a Luxury Ball looked like a catch and was not one. A Luxury Ball thrown that day that did not catch is
 * handed back to Collect.
 */
const ECHO_BUG_DAY = '2026-11-05'

export interface Mon {
  uid: string
  /** first stage of its line */
  base: string
  /** what it is right now */
  form: string
  xp: number
  shiny: boolean
  origin: 'starter' | 'catch' | 'egg' | 'fossil'
  /** day it was caught or hatched */
  from: string
  /** day it became the partner */
  started?: string
  graduated?: string
  /** days it was the partner on which at least one pillar was done. Only ever counts up */
  together?: number
  /** every form it has been, oldest first */
  path: string[]
  /** how it will evolve, when that was chosen by hand */
  pick?: string
  /** Mega forms it has registered for good (forged) */
  megas?: string[]
  /** Form to use when this Pokémon next earns a slot. Active days stay fixed. */
  preferredMega?: string
  /** which form to draw once it has one registered: 'base', or one of `megas`. Absent = the first Mega */
  show?: string
  /** the ball it was caught in: the chores of that day */
  ball?: Ball
  /** hearts beyond the days together: berries and treats fed, and (version 13) every pillar after the first on a day as partner. With `together` they are its hearts, and hearts only ever count up */
  fed?: number
  /** given when it finished training, from what it was raised on */
  nature?: { name: string; up?: Tag; down?: Tag }
  /** the one item it holds (partner only), the TMs equipped, and the exact ball it was thrown with */
  held?: string
  moves?: string[]
  thrown?: string
  /** vitamins given to it (version 13): each one makes that domain's work strike harder, for good */
  vits?: Partial<Record<MarkTag, number>>
  /** version 24: the moves it takes into battle, when chosen by hand; what you call it; and how many trips it has been on */
  kit?: string[]
  nick?: string
  trips?: number
  /** version 24: the facets set in its unfinished Mega Stones, by Mega form, and how each finished one was made */
  facets?: Record<string, Facets>
  forged?: Record<string, Forging>
  /** the level it had when it joined (version 24; before it, everyone joined at 1): the Lab counts only what it has learnt since */
  joined?: number
}

export type Moment =
  | { kind: 'level'; day: string; uid: string; form: string; level: number }
  | { kind: 'evolve'; day: string; uid: string; from: string; form: string; tag?: string; picked?: true }
  | { kind: 'graduate'; day: string; uid: string; form: string }
  | { kind: 'partner'; day: string; uid: string; form: string; origin: Mon['origin'] }
  /** `how`: 'perfect' = caught on the spot by a perfect day; 'worn' = its HP ran out; 'ball' = a thrown ball finished it */
  | { kind: 'catch'; day: string; uid: string; form: string; shiny: boolean; n: number; how: 'perfect' | 'worn' | 'ball'; /** version 21: a second of a line already yours, turned into hearts for that one (its uid) */ dupe?: string; /** the ball thrown that caught it, whatever its class: a thrown ball is the ball it was caught in, a day's habits are poke, great or ultra */ thrown?: string }
  | { kind: 'appear'; day: string; form: string; rarity: Rarity }
  | { kind: 'form'; day: string; uid: string; form: string; what: 'mega' | 'gmax' }
  | { kind: 'region'; day: string; n: number }
  /** `league` indexes LEAGUES; `slot` indexes that league's lineup (gyms, then Elite Four, then Champion) */
  | { kind: 'gym'; day: string; league: number; slot: number }
  | { kind: 'league'; day: string; league: number }
  | { kind: 'use'; day: string; uid: string; form: string; what: 'branch' | 'lead'; to?: string }
  | { kind: 'key'; day: string }
  | { kind: 'mega'; day: string; uid: string; form: string }
  /** a Pokemon sent to the Professor */
  | { kind: 'transfer'; day: string; form: string; coins: number }
  /** a feat reached, and what it paid. `items` are item ids */
  | { kind: 'feat'; day: string; id: string; name: string; coins: number; gems: number; items: string[] }
  | { kind: 'quest'; day: string; id: string; name: string; coins: number; gems: number }
  | { kind: 'season'; day: string; step: number; coins: number; gems: number; item: string }
  | { kind: 'hatch'; day: string; uid: string; form: string; /** version 19: which egg it was (EGG_KINDS) */ egg?: string; /** version 21: see catch */ dupe?: string }
  /** `n` counts chests opened for life, so each one is told apart */
  | { kind: 'chest'; day: string; n: number; coins: number; item: string; count: number }
  /** a wild Pokemon stayed its days and got away */
  | { kind: 'flee'; day: string; form: string; rarity: Rarity }
  /** a day with nothing ticked at all, and what it cost (told on the day it was settled, two days later) */
  | { kind: 'slip'; day: string; empty: string; leader: number; wild: number; xp: number }
  /** the weekly boss: it appeared, was killed, was caught (or a throw missed: `n` is which throw), or left */
  | { kind: 'boss'; day: string; week: string; form: string; level: number; what: 'appear' | 'kill' | 'catch' | 'miss' | 'left'; n?: number; shiny?: boolean; uid?: string }
  /** a month-end review was done and paid a Comet Shard; `n` counts reviews for life */
  | { kind: 'review'; day: string; n: number }
  /** a new adventure: something opened (doors.ts) */
  | { kind: 'door'; day: string; id: DoorId }
  /** version 24: a trip found the way to somewhere new: `id` the first of them, `all` every one, and where it set out from */
  | { kind: 'road'; day: string; id: Biome; all: Biome[]; from: Biome }
  /** a Strong workout dropped a piece of training gear, and a full set of seven turned into a Red Shard (`n` counts sets for life) */
  | { kind: 'gear'; day: string; item: string }
  | { kind: 'kit'; day: string; n: number; shard: boolean }
  // version 13
  /** the partner found something on the day's walk (bond level 1) */
  | { kind: 'pickup'; day: string; item: string; form: string }
  /** version 16: a Forage signature found a berry; a Dream signature gave `n` of the party a heart */
  | { kind: 'forage'; day: string; item: string }
  | { kind: 'dream'; day: string; n: number }
  /** an empty day that cost nothing: the bond held (Endure), the Focus Sash, or a Guard Spec */
  | { kind: 'endure'; day: string; empty: string; how: 'endure' | 'sash' | 'guard' }
  /** a Battle Frontier symbol */
  | { kind: 'symbol'; day: string; facility: string; tier: 'silver' | 'gold' }
  /** a Legend key was used: this legend comes next */
  | { kind: 'summon'; day: string; key: string; form: string }
  /** the Lab brought a fossil back */
  | { kind: 'fossil'; day: string; uid: string; form: string; item: string }
  /** an evolution item used on a Pokemon in My Pokemon */
  | { kind: 'itemevo'; day: string; uid: string; from: string; form: string; item: string }
  /** every league beaten again: the next Rematch rank begins (`lap` 1 is rank two) */
  | { kind: 'lap'; day: string; lap: number }
  /** version 14: the Professor's research reached a rank; a Pokemon reached the last level and stepped aside */
  | { kind: 'research'; day: string; rank: number }
  | { kind: 'master'; day: string; uid: string; form: string }
  /** version 22: a pillar's track filled and its prize (a shard or an egg, your choice) waits in Collect; `n` counts that pillar's tracks */
  | { kind: 'track'; day: string; tag: MarkTag; n: number }

export interface DayResult {
  /** who got the heart of a day well looked after (contest.ts) */
  groomed?: string
  technique?: Technique
  garden?: {
    waterMl?: number
    meal: boolean
    berry?: string
    picnic?: {form:string; hearts:number}
  }
  maxPrize?: MaxChoice
  frontierKey?: string
  day: string
  /** XP before the multiplier */
  base: number
  mult: number
  xp: number
  pillars: number
  pillarTotal: number
  /** habits ticked, and habits there were (not counting last night's measured sleep) */
  done: number
  total: number
  /** enough pillars to count toward momentum */
  counts: boolean
  perfect: boolean
  /** share of the day's XP done, 0..1 */
  share: number
  /** share of the day's habits ticked, 0..1: what wears the wild Pokemon down */
  ticked: number
  ball: Ball
  /** what the day did to the wild Pokemon, and to the gym leader */
  hit: number
  strike: number
  /** coins for showing up */
  pay: number
  /** version 13: a critical hit on the leader, the partner Dynamaxed, today's X item boosts, and what Pickup found */
  crit?: boolean
  max?: 'dynamax' | 'gigantamax'
  boost?: Partial<Record<Tag, number>>
  find?: string
  /** version 22: the berries the day's pillars dropped */
  berries?: string[]
}

export interface DexEntry {
  /** first day it stood in front of you, or was yours */
  first: string
  /** day it first became yours (caught, hatched, or evolved into). Absent = seen only */
  own?: string
  shiny?: true
}

/** The Pokemon in front of you. It stays until it is caught (or, once stakes apply, until it flees). */
export interface Wild {
  form: string
  rarity: Rarity
  hp: number
  max: number
  /** day it appeared */
  from: string
  shiny: boolean
  /** it was caught today (so `hp` is 0 and the next one appears tomorrow) */
  caught: boolean
  /** a Max Repel was used on it (days added to its stay), and days left before it flees (0 = gone by tomorrow) */
  repel?: number
  leavesIn?: number
}

/** Where the trainer stands in the leagues. `index` runs past the end of LEAGUES when every one is beaten. */
export interface LeagueState {
  index: number
  /** who is up, as an index into that league's lineup */
  slot: number
  hp: number
  max: number
  /** the domains the current leader is weak to */
  weak: Tag[]
  /** the partner's type is super effective against the current leader */
  edge: boolean
  /** this league's region is not open yet, so its leaders wait */
  waiting: boolean
  /** regional leagues beaten (the ones that open the next region) */
  beaten: number
  /** HP this leader won back on empty days, which a Revive takes off again */
  slipped: number
  /** Rematch laps finished: 0 on the first journey, 1 once every league has been beaten (the rank shown is lap + 1) */
  lap: number
  /** version 24: they are beaten in a battle and nothing else (`hp` and `weak` say nothing then); `n` is the challenge's number, `tries` how many were made */
  fight: boolean
  /** the level of the best of their team, the same at every try (gymfight.ts); once the journey has begun */
  level?: number
  n: number
  tries: number
}

export interface HallEntry {
  league: number
  /** the Rematch lap it was won on (0 the first time) */
  lap?: number
  day: string
  partner: { form: string; shiny: boolean }
  /** up to five of the most recently fully trained, newest first */
  team: { form: string; shiny: boolean }[]
  stats: Stats
}

/** 0-100 each, an average over the last STAT_DAYS days. null = nothing to measure it with yet. */
export interface Stats {
  hp: number | null
  atk: number | null
  def: number | null
  spa: number | null
  spd: number | null
  spe: number | null
}

/** Everything that adds to a strike, as fractions (0.1 = +10%). They are added, then applied once. */
export interface Power {
  /** +TEAM_BONUS for each member of the team */
  team: number
  /** bond level */
  bond: number
  /** a registered Mega */
  mega: number
  /** an item with no domain of its own (the Life Orb) */
  item: number
  /** version 13: the partner's level */
  level: number
  /** on each kind of work only: its held item, its mastery level, the team members whose nature raised it, and the partner's vitamins */
  domain: Record<Tag, { held: number; mastery: number; nature: number; vitamin: number; /** version 16: the Power signatures, on gym work */ sig: number }>
}

/** One Battle Frontier facility's run, as the screens show it. */
export interface FrontierRun { id: string; cur: number; best: number; wins: number; silver: string | null; gold: string | null }

export interface Quest { id: string; name: string; coins: number; gems: number; done: boolean; have: number; need: number }

/** Each domain in its own unit. Feats read these. */
export interface Notes {
  /** days the code pillar was done */
  codeDays: number
  /** days the morning block was done in full */
  arborDays: number
  /** days the guitar session was done in full */
  guitarDays: number
  workouts: number
  records: number
  clean: number
  owned: number
  /** steps, at most STEPS_GOAL a day, and the days that had a reading */
  steps: number
  stepDays: number
}

/** A reward earned and waiting to be collected. Counted in the wallet only once claimed (or after CLAIM_AUTO days). */
export interface Held { key: string; day: string; title: string; coins: number; gems: number; items: [string, number][]; /** version 16: a Trainer star's perk, ranked up when it is credited */ perk?: string; /** version 15: a choice of two; claimed with the one chosen, else the first pays itself */ choice?: [Option, Option] }

/** This week's boss, as the screens show it. */
export interface BossView {
  week: string
  species: string
  form: string
  rarity: 'R' | 'L'
  mega: boolean
  level: number
  max: number
  hp: number
  /** share of its HP taken so far, and still standing */
  taken: number
  hpLeft: number
  /** how hard the party hits it (0.12 to 1), and what is added to every strike */
  strike: number
  common: number
  tasks: (BossTask & { p: number })[]
  allDone: boolean
  /** days of its week still to come after today */
  daysLeft: number
  throws: number
  throwsLeft: number
  canThrow: boolean
  /** trained members standing behind the partner: what a throw's chance is worked from */
  trained: number
  killed: boolean
  caught: boolean
  fled: boolean
}
/** One day on the Momentum row. `day` is empty for a day before the game began. */
export interface RowDay { day: string; counts: boolean; stone: RowStone | null }

export interface BossPast { week: string; form: string; level: number; taken: number; killed: boolean; caught: boolean }

export interface Game {
  /** the weekly boss: this week's (null when there is none), every earlier one, and how full the party is (a boss needs six) */
  boss: BossView | null
  bossLog: BossPast[]
  bossParty: number
  /** how many of the party behind the partner are fully trained: they make a throw at the boss more likely */
  bossTrained: number
  /** rewards waiting to be collected, oldest first */
  held: Held[]
  partner: Mon
  level: number
  /** XP into the current level, and what the level needs */
  into: number
  need: number
  /** how much of `into` was already there when today began (the rest is today's) */
  intoBeforeToday: number
  /** next level something happens at, and what */
  next: { level: number; what: 'evolve' | 'graduate' | 'master' }
  /** for a partner whose next evolution branches: which way its habits are leaning, percentages that add to about 100 */
  lean: { form: string; tag: string; pct: number }[]
  /** what to draw today: the Mega or Gigantamax form when one is earned */
  display: string
  aura: 'mega' | 'gmax' | null
  asleep: boolean
  /** the Box: caught and not yet raised, oldest first */
  queue: Mon[]
  /** who follows the partner: the one chosen, else the oldest in the Box, else null (an egg) */
  nextUp: string | null
  graduates: Mon[]
  dex: Record<string, DexEntry>
  days: DayResult[]
  today: DayResult
  moveCharge?: number
  /** the multiplier in force today, and how many of the last seven days counted */
  momentum: { days: number; mult: number; /** the seven-day rule's steps in force ([days, multiplier], lowest first), for the screens to draw; null while version 21's ladder was the rule (5 to 9 Nov 2026) */ steps: [number, number][] | null; /** version 23: the multiplier for 0 to 7 good days, one step for each */ ladder?: readonly number[] }
  perfectDays: number
  regions: number
  league: LeagueState
  hall: HallEntry[]
  /** what has been earned and not yet spent */
  wallet: { coins: number; gems: number; coinsToday: number; gemsToday: number; marks: Record<MarkTag, number>; marksToday: Record<MarkTag, number>; bp: number; bpToday: number }
  /** item → how many are held (balls, berries, incense, shards, guards), and the themes owned */
  inv: Record<string, number>
  /** the scene theme in use, '' for the ordinary one */
  theme: string
  /** up to TEAM_SIZE Pokemon standing behind the partner (fully trained ones, or from TEAM_OPEN_FROM any you own), and what the strike is raised by */
  team: Mon[]
  /** the TEAM_SIZE places behind the partner in order, null for one left open on purpose (see TEAM_HOLE); `team` is the same without the gaps */
  teamSlots: (Mon | null)[]
  power: Power
  /** this week's quests (the day's own reward is its pay) */
  quests: { weekly: Quest[] }
  /** this month's ladder: steps reached, XP into the next one, and what the next one hands over */
  season: { month: string; step: number; into: number; need: number; next: { coins?: number; gems?: number; item?: string } }
  /** the egg being kept warm, if there is one: its steps so far and the steps it needs */
  egg: { /** which egg (EGG_KINDS) */ kind: string; have: number; need: number; /** the day it was put in the nursery: its steps count from the day after */ since: string; /** the steps it got on the last day */ today: number; /** the band's average day lately, uncut (version 19), 0 with no reading */ pace: number } | null
  /** version 19: the steps walked since it began, the steps for each Trail Egg, and how many the trail has left */
  trail: { walked: number; every: number; found: number }
  /** for each incense (Full Incense and the domain ones), the three the next wild Pokemon can be chosen from, and the one chosen */
  wish: { options: Record<string, string[]>; chosen: string | null }
  /** last night. `state`: measured by the band, a hand tick because there is no reading yet ('self'), or no band in use ('off') */
  sleep: { band: boolean; state: 'measured' | 'self' | 'off'; score: number | null; xp: number }
  /** today's Mart deals, which are already bought, and what is always on the shelf */
  mart: { deals: Offer[]; bought: string[]; standing: Offer[] }
  /** each domain's level (what its marks were spent on) and what a bond level adds to every strike */
  mastery: Record<MarkTag, number>
  bond: { level: number; mult: number }
  runs: Record<string, { cur: number; best: number }>
  counters: Record<string, number>
  feats: { id: string; day: string }[]
  /** day the Key Stone was earned */
  keyStone: string | null
  /** the Pokemon that fled at the start of today, if one did; and the empty day settled today, if there was one */
  fled: string | null
  slip: { empty: string; leader: number; wild: number; xp: number } | null
  /** each domain counted in its own unit, for life */
  notes: Notes
  /** things about the habit list the game cannot make sense of, in plain words */
  warnings: string[]
  stats: Stats
  moments: Moment[]
  wild: Wild | null
  /** version 13: the Battle Frontier's runs; a Guard Spec standing guard; whether the bond's Endure is ready (and when it will be) */
  frontier: FrontierRun[]
  guard: boolean
  endure: { ready: boolean; from: string | null }
  /** version 13 is in force on the last day */
  v13: boolean
  /** version 14 is in force: berries are food, the Collector keeps a wanted list, party vitamins count, any Pokemon can be fed */
  v14: boolean
  /** version 14: the Professor's research: its rank, the points toward the next, who is on the desk and what they add a day, and what it takes off wild Pokemon */
  research: { rank: number; points: number; need: number; desk: Mon[]; chosen: boolean; perDay: number; today: number; cut: number; /** version 15/16: what a day with a pillar adds, part by part: the desk, the party at half, and Insight on a code day */ parts: { desk: number; party: number; insight: number }
    /** whether the last day studies: 'pillar' it does; 'sleep' only Sleep is done (Sleep alone is not a pillar day, version 15); 'none' no pillar yet */
    counts: 'pillar' | 'sleep' | 'none' }
  /** version 16 is in force on the last day */
  v16: boolean
  /** version 16: the trainer's bond (every heart across every Pokemon owned, never going down), its level, and the hearts the next level takes */
  trainer: { hearts: number; level: number; next: number | null; /** past the last level: Trainer stars earned, the hearts the next takes, and each perk's rank */ stars: number; nextStar: number; ranks: Record<BondPerk, number> }
  /** version 16: each kind of work's signature strength today (partner in full, party at half, at most SIG_CAP), and what the signatures did today */
  sigs: Record<Tag, number>
  sigToday: { insight: number; charm: number; forage: string | null; dream: number }
  /** version 16: which kinds of work today did (a berry pays double to a Pokemon whose kind it is) */
  worked: Record<Tag, boolean>
  /**
   * version 18: the kinds of work with no habit on the Life OS list today (the Woodshed habit archived, say). The screens hide their shop,
   * unfinished feats and Frontier facility, and the boss leaves their task off its card. Nothing is deleted: the habit back on the list brings it all back.
   * Empty before version 18, and while the list is empty (nothing loaded yet).
   */
  shelved: MarkTag[]
  /** version 21: the day's tier (0 chores only, 1 to 3 effortful pillars, 4 a Max day), and what it was made of */
  tier: { v21: boolean; tier: number; effort: number; /** version 22: pillars done, a good night counted beside an effort pillar */ pillars: number; first: boolean; sleepBonus: boolean; bounty: Partial<Record<Tag, number>> }
  /** version 22 is in force on the last day */
  v22: boolean
  /** scenes (core/places.ts) are in force on the last day: only the places you own let their Pokemon turn up, and the Meadow is free */
  scenes: boolean
  /** version 23 (MEGA-OVERHAUL-PLAN.md) is in force on the last day: Momentum is a ladder and the streak puts Mega Stones on its days */
  v23: boolean
  /** version 23: the seven days before today as the Momentum row draws them (oldest first), each with the Mega Stone its good day carries, if any */
  row: RowDay[]
  /** version 23: today's place on the row: whether today is already a good day, the stone it carries, and the stone that would join if today counts */
  ring: { counts: boolean; stone: RowStone | null; next: RowStone | null }
  /** version 24: expeditions (core/trips.ts): how many wait, what earned today's, where you have been, and every one made */
  trips: Trips
  /** version 23: who is a Mega today (before version 23, every Pokemon with a registered Mega) */
  megas: RowStone[]
  /** the journey: teams with a name (gear.ts) */
  presets: Preset[]
  /** the journey: who you are and what stands in your room (room.ts); absent until something is chosen */
  room?: RoomRow
  /** the scenes lived through (story.ts); absent until there is one */
  story?: StoryState
  /** version 22: each pillar's track: pips toward its prize, whether a prize waits in Collect, tracks filled for life, and for the Gym the routines of Strong's split done so far */
  tracks: Record<MarkTag, { pips: number; of: number; ready: boolean; n: number; kit: string[] }>
  /** version 22: the Lab: everyone not in the party researches (strength), the rank, points toward the next, what today added, and what the next three ranks pay */
  lab: { strength: number; members: number; rank: number; points: number; need: number; today: number; next: string[] }
  /** version 22: the second Nursery place, when bought */
  egg2: Game['egg']
  /** version 22: party power against the leader who is up (spec 5.3): the one number every strike and the boss are raised by */
  partyPower: number
  /**
   * version 21: each effortful pillar on the Life OS list, as its tile shows it: the icon its counter reaches for (its shard until a
   * Mega Stone is forged, then its egg, unless aimed by hand), how full the counter is (0 to 1), a choice ready, and a neglect bounty
   * that doing it today would pay (`bounty` is the multiplier, for the Pokedex's detail; the tile shows only that one is on).
   */
  tiles: Partial<Record<'code' | 'fitness' | 'arbor' | 'guitar', { iconId: string; fill: number; ready: boolean; bountyActive: boolean; bounty: number }>>
}

/** Is this kind of work shelved (version 18): no habit for it on the Life OS list today? Its shop, unfinished feats, Frontier facility and boss task are hidden while it is. */
export const isShelved = (game: Pick<Game, 'shelved'>, tag: string): boolean => (game.shelved as string[]).includes(tag)

const FIRST_STAGES = Object.entries(SPECIES).filter(([, r]) => r.s === 1 && !r.f)
const rec = (id: string): SpeciesRec => SPECIES[id]
const stagesOf = (m: Mon): number => rec(m.base).x ?? 1

/** Monday of the week `day` is in. */
function weekOf(day: string): string {
  const dow = new Date(day + 'T12:00:00').getDay() // 0 Sun
  return addDays(day, -((dow + 6) % 7))
}

/** The leader a `gym` moment stands for, or who is up in a league. */
export function leaderOf(league: number, slot: number): Leader | null {
  const l = LEAGUES[league]
  return l ? (lineup(l)[slot] ?? null) : null
}
/** Is this slot one of the league's gyms (it hands over a badge) rather than the Elite Four or Champion? */
export const isGym = (league: number, slot: number): boolean => slot < (LEAGUES[league]?.gyms.length ?? 0)

/** A day with nothing ticked at all (last night's measured sleep is not a tick). */
const emptyDay = (f: DayFacts): boolean => {
  const mine = f.habits.filter((h) => !h.measured)
  return mine.length > 0 && mine.every((h) => !h.done && h.frac === 0)
}

/**
 * Can this Pokemon take a Rare Candy on `day`? The one rule, read by the fold and by every screen that offers a candy, so a button
 * is never shown that the game would ignore.
 *   from V21_FIX   anyone you own with a level still to gain: below fully trained, or fully trained and below the last level
 *   version 21     the fully trained only (below the last level)
 *   version 14     My Pokemon and the fully trained (below the last level)
 *   version 13     My Pokemon
 */
export function canCandy(g: Pick<Game, 'partner' | 'queue' | 'graduates'>, uid: string, day: string): boolean {
  if (day < V13_START) return false
  const inBox = g.queue.find((m) => m.uid === uid), trained = g.graduates.find((m) => m.uid === uid)
  // version 22: level 50 is the end, so a candy is for whoever is not fully trained
  if (v22On(day)) { const m = g.partner.uid === uid ? g.partner : inBox; return Boolean(m) && !m!.graduated && levelOf(m!.xp) < graduateAt(SPECIES[m!.base]?.x ?? 1) }
  if (day >= V21_FIX) {
    const m = g.partner.uid === uid ? g.partner : inBox ?? trained
    if (!m) return false
    return levelOf(m.xp) < (m.graduated ? MAX_LEVEL : graduateAt(SPECIES[m.base]?.x ?? 1))
  }
  const m = (day >= V21_START ? undefined : inBox) ?? (day >= V14_START ? trained : undefined)
  return m !== undefined && levelOf(m.xp) < MAX_LEVEL
}

export function foldGame(facts: DayFacts[], opts: { instant?: boolean } = {}): Game {
  // the journey begins where the facts say it does (core/journey.ts), and not before
  const journey = facts.find((f) => f.journey)?.day
  const v24On = (day: string): boolean => journey !== undefined && day >= journey
  // an adventure begun as a new one: who it began with, and what is open in it (doors.ts). null: everything is
  const fresh = facts[0]?.fresh
  const doors: Set<DoorId> | null = fresh ? new Set() : null
  const shut = (id: DoorId): boolean => doors !== null && !doors.has(id)
  const moments: Moment[] = []
  const dex: Record<string, DexEntry> = {}
  const queue: Mon[] = []
  const graduates: Mon[] = []
  const days: DayResult[] = []
  const hall: HallEntry[] = []
  const uids = new Set<string>()
  let regions = 1
  let perfectDays = 0
  let catches = 0
  let spawns = 0
  /** who follows the partner, when one was chosen by hand */
  let chosenNext: string | null = null
  /** version 14: who is on the Professor's research desk (null: the strongest not in the party), and how far the research is */
  let deskPick: string[] | null = null
  const research = { rank: 0, points: 0, today: 0, counts: 'none' as Game['research']['counts'] }
  let keyStone: string | null = null
  const zeroMarks = (): Record<MarkTag, number> => ({ code: 0, fitness: 0, guitar: 0, arbor: 0, sleep: 0 })
  const wallet = { coins: 0, gems: 0, coinsToday: 0, gemsToday: 0, marks: zeroMarks(), marksToday: zeroMarks(), bp: 0, bpToday: 0 }
  // ── version 13 ──
  let guard = false
  /** a new adventure: the days nothing was done since the one by the camp came */
  let quietStay = 0
  let lastEndure: string | null = null
  const fr: Record<string, { cur: number; best: number; wins: number; last: string; silver: string | null; gold: string | null }> = Object.fromEntries(FACILITIES.map((x) => [x.id, { cur: 0, best: 0, wins: 0, last: '', silver: null, gold: null }]))
  const v13On = (day: string): boolean => day >= V13_START
  const v14On = (day: string): boolean => day >= V14_START
  const v15On = (day: string): boolean => day >= V15_START
  const v16On = (day: string): boolean => day >= V16_START
  const v21On = (day: string): boolean => day >= V21_START
  /** version 21: sliding momentum's step and the week its free rest day was used; the day index each effortful pillar was last done; Ribbons */
  let slide = 0, restWeek = '', v21Begun = false
  const lastDone: Partial<Record<Tag, number>> = {}
  let ribbonFrom: number | null = null, ribbonsGiven = 0
  /** version 21: what each pillar's counter is aimed at, when chosen by hand */
  const aims: Partial<Record<Tag, 'egg' | 'shard'>> = {}
  let dayTier: Game['tier'] = { v21: false, tier: 0, effort: 0, pillars: 0, first: false, sleepBonus: false, bounty: {} }
  /** version 22: each pillar's track, begun on the first day (marks and kit pieces turn into pips) */
  const tracks: Record<MarkTag, { pips: number; n: number; kit: Set<string> }> = Object.fromEntries(MARK_TAGS.map((t) => [t, { pips: 0, n: 0, kit: new Set<string>() }])) as never
  let v22Begun = false, trainerLevelsGiven = 0
  /** version 22: a second Nursery place, bought with coins (7, 9.1) */
  let egg2: { kind: string; have: number; since: string; today?: number } | null = null
  /** version 16: the trainer's bond: every heart across every Pokemon owned, kept at its highest */
  let trainerHearts = 0
  /** version 16: Trainer stars handed out, and how far each perk has been ranked up by them */
  let starsGiven = 0
  const perkRank: Record<BondPerk, number> = { pickup: 0, endure: 0, focus: 0, friends: 0, share: 0 }
  /** Endure comes back sooner for every rank */
  const endureDays = (): number => Math.max(STAR_ENDURE_MIN, ENDURE_DAYS - perkRank.endure)
  /** version 16: the day being folded's habits (a berry pays double on a day its Pokemon's kind of work was done), and what the signatures did today */
  let dayHabits: HabitFact[] = []
  let sigToday: Game['sigToday'] = { insight: 0, charm: 0, forage: null, dream: 0 }
  const heartsOf = (m: Mon): number => (m.together ?? 0) + (m.fed ?? 0)
  const trialMon = (m: Mon): TrialMon => ({ uid: m.uid, form: m.form, base: m.base, origin: m.origin, hearts: heartsOf(m) })
  // ── version 24: expeditions ──
  const trips = { begun: false, bank: 0, n: 0, from: {} as Trips['from'], at: {} as Trips['at'], reach: {} as Trips['at'], log: [] as TripLog[] }
  /** the journey: what the three towns ask for, and what the last night left */
  const towns = Object.fromEntries(TOWN_IDS.map((id) => [id, { done: 0, now: null }])) as Record<TownId, TownState>
  let night: Night | null = null
  /** version 24: second winds (core/trips.ts): what is left, today's, and the days that gave one */
  const wind = { bank: 0, today: 0, days: [] as string[] }
  const bpEarn = (n: number) => { if (v22On(teamDay)) return; wallet.bp += n; wallet.bpToday += n } // version 22: no Battle Points
  const inv: Record<string, number> = {}
  const sold = new Set<string>()
  const runs: Record<string, { cur: number; best: number; last: string }> = {}
  const cn: Record<string, number> = {}
  const feats: { id: string; day: string }[] = []
  const gotFeat = new Set<string>()
  const mastery: Record<MarkTag, number> = zeroMarks()
  let theme = ''
  let teamPick: string[] | null = null
  let wishFor: string | null = null
  const paid = new Set<string>()
  const monthXp: Record<string, number> = {}, monthStep: Record<string, number> = {}
  const weekXp: Record<string, number> = {}, weekDays: Record<string, number> = {}, weekCatch: Record<string, number> = {}
  let egg: { kind: string; have: number; since: string; today?: number } | null = null
  /** version 22 (23 Nov 2026): eggs the player asked to warm while the Nursery was still full, because the egg in it hatches at the end of that same day, after the day's actions are read */
  let warmWish: string[] = []
  let walked = 0, trailFound = 0
  const stepLog: number[] = []
  let chests = 0
  let fledToday: string | null = null
  let slipToday: Game['slip'] = null
  const bump = (k: string, n = 1) => { cn[k] = (cn[k] ?? 0) + n }
  const runDay = (key: string, day: string) => {
    const r = (runs[key] ??= { cur: 0, best: 0, last: '' })
    r.cur = r.last && dayGap(r.last, day) <= 2 ? r.cur + 1 : 1
    r.last = day
    r.best = Math.max(r.best, r.cur)
    cn[`run:${key}`] = r.best
  }
  const earn = (coins: number, gems: number) => {
    wallet.coins += coins; wallet.gems += gems; wallet.coinsToday += coins; wallet.gemsToday += gems
  }
  // ── the weekly boss (boss.ts) ──
  interface BossRun { card: BossCard; from: string; taken: number; /** what the work has dealt, before the cap: more than the cap is kept, so the last task finishes it */ dealt: number; work: number; p: number[]; throws: number; killed: boolean; caught: boolean; fled: boolean; paid: Set<number>; done: Set<number>; strike: number; common: number }
  let boss: BossRun | null = null
  const bossLog: BossPast[] = []
  const bossWeeks = new Set<string>()
  // ── rewards that wait to be collected ──
  const held = new Map<string, Held>()
  /** the Type Plates already dropped (claimed or not), so no win drops one twice */
  const platesGot = new Set<string>()
  /** a claim made before its reward existed (a quest or feat won later the same day): it pays the moment the reward appears */
  const claimedEarly = new Map<string, 0 | 1>() // the key, and which side of a choice was tapped (13 Nov 2026: it was forgotten, so a pick paid the first side)
  /** there is one of each thing to hold: is it here already, in the Bag or with somebody? */
  const heldHere = (id: string): boolean => id in HELD_V22 && ((inv[id] ?? 0) > 0 || [partner, ...queue, ...graduates].some((m) => m.held === id))
  /** pay it into the wallet and the bag (not today's tally: that counted when it was earned) */
  const credit = (h: Held, day: string) => {
    wallet.coins += h.coins; wallet.gems += h.gems
    if (h.perk && h.perk in perkRank && perkRank[h.perk as BondPerk] < STAR_MAX) perkRank[h.perk as BondPerk]++
    for (const [id0, n0] of h.items) {
      // version 22: an item the game no longer has is paid back (a Great Ball for a ball, its price for the rest)
      const conv = v22On(day) ? convertV22(id0, n0) : { items: [[id0, n0]] as [string, number][], coins: 0, gems: 0 }
      wallet.coins += conv.coins; wallet.gems += conv.gems
      for (const [id, n] of conv.items) {
        // version 24: a second of a thing there is only one of (bought while the prize waited) is its price in gems
        if (v24On(day) && heldHere(id)) { wallet.gems += HELD_V22[id] * n; continue }
        inv[id] = (inv[id] ?? 0) + n
        if (id === 'key-stone' && !keyStone) { keyStone = day; moments.push({ kind: 'key', day }) }
      }
    }
  }
  const release = (key: string, day: string, pick = 0) => {
    const h = held.get(key)
    if (!h) return
    held.delete(key)
    credit(h.choice ? { ...h, ...h.choice[pick === 1 ? 1 : 0] } : h, day)
  }
  /** version 15: a reward that is a choice of two waits like any other; unchosen, the first pays itself after CLAIM_AUTO days */
  const holdChoice = (key: string, day: string, title: string, choice: [Option, Option]) => {
    const h: Held = { key, day, title, coins: 0, gems: 0, items: [], choice }
    if (opts.instant) credit({ ...h, ...choice[0] }, day)
    else if (claimedEarly.has(key)) {
      // a choice tapped before the fold reaches the reward (one earned the same day): from version 22 it pays the side that was tapped, not always the first
      const pick = claimedEarly.get(key)
      claimedEarly.delete(key)
      credit({ ...h, ...choice[v22On(day) && pick === 1 ? 1 : 0] }, day)
    } else held.set(key, h)
  }
  /** earned now, collected later: today's tally rises at once, the wallet when it is claimed */
  /** Luxury Balls handed back for the 5 Nov 2026 echo bug */
  let echoRefunds = 0
  const hold = (key: string, day: string, title: string, coins: number, gems: number, items: [string, number][] = []) => {
    if (coins <= 0 && gems <= 0 && !items.length) return
    wallet.coinsToday += coins; wallet.gemsToday += gems
    const h: Held = { key, day, title, coins, gems, items }
    // version 22 (10.6, reversed 12 Nov 2026 at the owner's word): everything waits in Collect again, so there is always something to collect
    // and a reward is never found already sitting in the Bag. Unclaimed, it pays itself after CLAIM_AUTO days, as before.
    if (opts.instant || claimedEarly.delete(key)) credit(h, day)
    else held.set(key, h)
  }
  /** the three the wild Pokemon after this one can be chosen from: of any type, or of one domain's types for a domain incense */
  const wishOptions = (tag: Tag | null): string[] => [0, 1, 2].map((k) => roll(`wish:${spawns + 1}:${tag ?? 'any'}:${k}`, 'any', tag))
  /** the day being folded: the team's rules depend on it (TEAM_OPEN_FROM) */
  let teamDay = ''
  /** who stands on the team: the ones you chose, or the latest fully trained; from TEAM_OPEN_FROM any Pokemon you own can be chosen, and empty places fill with the oldest in My Pokemon */
  const teamNow = (): Mon[] => {
    if (teamDay < TEAM_OPEN_FROM) return (teamPick ? teamPick.flatMap((u) => graduates.filter((m) => m.uid === u)) : graduates.slice(-TEAM_SIZE).reverse()).slice(0, TEAM_SIZE)
    const owned = [...graduates, ...queue]
    const picked = (teamPick ? teamPick.flatMap((u) => owned.filter((m) => m.uid === u)) : graduates.slice(-TEAM_SIZE).reverse()).slice(0, TEAM_SIZE)
    // a list with a hole in it was chosen place by place: nothing fills it here
    if (teamPick?.includes(TEAM_HOLE)) return picked
    const taken = new Set(picked.map((m) => m.uid))
    return [...picked, ...queue.filter((m) => !taken.has(m.uid)).slice(0, TEAM_SIZE - picked.length)]
  }
  /** the places in order, with null for an open one */
  const teamSlotsNow = (): (Mon | null)[] => {
    let slots: (Mon | null)[]
    if (teamDay >= TEAM_OPEN_FROM && teamPick?.includes(TEAM_HOLE)) {
      const owned = [...graduates, ...queue]
      slots = teamPick.flatMap((u): (Mon | null)[] => (u === TEAM_HOLE ? [null] : owned.filter((m) => m.uid === u)))
    } else slots = teamNow()
    return [...slots, ...Array<null>(Math.max(0, TEAM_SIZE - slots.length)).fill(null)].slice(0, TEAM_SIZE)
  }
  /** version 16: the trainer's hearts can only rise: a Pokemon sent away does not take its share back */
  const noteHearts = (day: string) => {
    trainerHearts = Math.max(trainerHearts, [partner, ...queue, ...graduates].reduce((n, m) => n + heartsOf(m), 0))
    // version 22 (8): every TRAINER_HEARTS Trainer hearts is a Trainer level, with no last one; each pays a choice of two (and adds to party power for good)
    if (v22On(day)) {
      while (trainerLevelsGiven < trainerLevelV22(trainerHearts)) { trainerLevelsGiven++; holdChoice(`trainer:${trainerLevelsGiven}`, day, `Trainer level ${trainerLevelsGiven}`, trainerOptions(trainerLevelsGiven)) }
      return
    }
    // past the last trainer level, every STAR_EVERY hearts a Trainer star: a choice of two perks to rank up
    // version 21: no more Trainer stars. Once the whole party is at the last bond level, every RIBBON_EVERY hearts is a Ribbon
    if (v21On(day)) {
      const six = [partner, ...teamNow()]
      if (ribbonFrom === null && six.length >= 1 + TEAM_SIZE && six.every((m) => heartsOf(m) >= HEART_CAP)) ribbonFrom = trainerHearts
      while (ribbonFrom !== null && Math.floor((trainerHearts - ribbonFrom) / RIBBON_EVERY) > ribbonsGiven) {
        ribbonsGiven++
        holdChoice(`ribbon:${ribbonsGiven}`, day, `Ribbon ${ribbonsGiven}`, ribbonOptions(ribbonsGiven, inv))
      }
      return
    }
    while (v16On(day) && starsGiven < starsFor(trainerHearts)) {
      starsGiven++
      holdChoice(`trainer-star:${starsGiven}`, day, `Trainer star ${starsGiven}`, starOptions(starsGiven, perkRank))
    }
  }
  /** the level the five perks are read at: the partner's bond, and from version 16 the trainer's */
  const perkLevel = (day: string): number => (v16On(day) ? trainerLevel(trainerHearts) : bondLevel(heartsOf(partner)))
  /** Is this perk on today? Version 21 has its own ladder (bond.ts PERKS_V21): Focus and Exp. Share are gone, the bounty and Sharing are new. */
  const perkOn = (day: string, p: BondPerk | PerkV21): boolean =>
    // version 22 (8): three perks on the Trainer's hearts: Pickup at 10, Endure at 100, Close bond (+10% XP) at 300
    v22On(day) ? (p === 'pickup' ? trainerHearts >= 10 : p === 'endure' ? trainerHearts >= TRAINER_HEARTS : p === 'friends' ? trainerHearts >= 3 * TRAINER_HEARTS : false) : v21On(day) ? (PERKS_V21 as readonly string[]).includes(p) && hasPerkV21(trainerLevel(trainerHearts), p as PerkV21) : (BOND_PERKS as readonly string[]).includes(p) && hasPerk(perkLevel(day), p as BondPerk)
  /** Hearts for one Pokemon. With Sharing (version 21), what it cannot take past the last bond level goes to the party member with the fewest. */
  const heartsTo = (m: Mon, n: number, day: string) => {
    if (n <= 0) return
    if (!perkOn(day, 'sharing')) { m.fed = (m.fed ?? 0) + n; return }
    const take = Math.max(0, Math.min(n, HEART_CAP - heartsOf(m)))
    m.fed = (m.fed ?? 0) + take
    for (let left = n - take; left > 0; left--) {
      const to = teamNow().filter((x) => x.uid !== m.uid && heartsOf(x) < HEART_CAP).sort((a, b) => heartsOf(a) - heartsOf(b))[0]
      if (!to) break
      to.fed = (to.fed ?? 0) + 1
    }
  }
  /** version 16: each kind of work's signature strength: the partner's in full, the party's at SIG_PARTY, at most SIG_CAP */
  const sigsNow = (): Record<Tag, number> => {
    const out = Object.fromEntries(TAGS.map((t) => [t, 0])) as Record<Tag, number>
    out[signatureOf(partner.form).tag] += sigStrength(bondLevel(heartsOf(partner)), true)
    for (const m of teamNow()) if (m.uid !== partner.uid) out[signatureOf(m.form).tag] += sigStrength(bondLevel(heartsOf(m)), v21On(teamDay) && heartsOf(m) >= HEART_CAP)
    for (const t of TAGS) out[t] = Math.min(SIG_CAP, out[t])
    return out
  }
  /** the fully trained among the team: the only ones that count towards the boss's party of six */
  const trainedTeam = (): Mon[] => teamNow().filter((m) => m.graduated)
  /** version 14: the Professor's research desk: the ones chosen, else the strongest in the Box. Nobody in the party, and never the partner */
  const deskNow = (): Mon[] => {
    const party = new Set([partner.uid, ...teamNow().map((m) => m.uid)])
    const free = [...graduates, ...queue].filter((m) => !party.has(m.uid))
    const worth = (m: Mon) => studyPoints(levelOf(m.xp), (rec(m.form).r ?? 'C') as Rarity, m.shiny)
    const picked = deskPick ? deskPick.flatMap((u) => free.filter((m) => m.uid === u)) : [...free].sort((a, b) => worth(b) - worth(a) || b.xp - a.xp)
    return picked.slice(0, RESEARCH_SLOTS)
  }
  /** version 15: what the party adds to a day's study, at RESEARCH_PARTY of a desk place (nobody on the desk twice, never the partner) */
  const partyStudy = (): number => {
    const onDesk = new Set(deskNow().map((m) => m.uid))
    return Math.round(RESEARCH_PARTY * studyOf(teamNow().filter((m) => !onDesk.has(m.uid) && m.uid !== partner.uid)))
  }
  /** What a day of the desk's study adds (studyPoints in rules.ts) */
  /** version 21: what the desk adds to a day's research, by rarity (a shiny half again), and what a rank costs */
  const deskBonus = (): number => deskNow().reduce((n, m) => n + DESK_BONUS[(rec(m.form).r ?? 'C') as Rarity] * (m.shiny ? 1.5 : 1), 0)
  const rankCost = (day: string): number => (v21On(day) ? RANK_V21 : researchCost(research.rank))
  const studyOf = (desk: Mon[]): number => desk.reduce((n, m) => n + studyPoints(levelOf(m.xp), (rec(m.form).r ?? 'C') as Rarity, m.shiny), 0)
  // ── version 23: the Mega Stones on the Momentum row ──
  /** the stone each good day carries (by the day's index), the good days that reached the streak while no stone was free, and who is a Mega today */
  const rowStone = new Map<number, RowStone>()
  const owedStone = new Set<number>()
  let megaNow = new Map<string, string>()
  /** the stones on the row as this morning found them: what the row shows and who is a Mega today (today's own pass may hand a stone out for tomorrow) */
  let morningStone = new Map<number, RowStone>()
  let v23Begun = false
  /** a Mega only while its stone's day is on the row (version 23); before it, a Pokemon with a registered Mega is one for good */
  const isMega = (m: Mon): boolean => (v23On(teamDay) ? megaNow.has(m.uid) : Boolean(m.megas?.length))
  /** the stones you own: one for each Mega a Pokemon has registered, in a fixed order */
  const stonesOwned = (): RowStone[] => [partner, ...queue, ...graduates]
    .filter((m, k, all) => all.findIndex((x) => x.uid === m.uid) === k)
    .flatMap((m) => (m.megas ?? []).map((form) => ({ uid: m.uid, form, preference:m.preferredMega })))
    .sort((a, b) => (a.uid + a.form < b.uid + b.form ? -1 : 1))
    // Resolve after sorting so the same Pokémon wins the weekly shuffle.
    // nextStone always excludes every other stone of an already active holder.
    .map(({uid,form,preference})=>({uid,form:preference??form}))
  const goodAt = (k: number): boolean => Boolean(days[k]?.counts)
  /** the good days among the seven that end with day index `i` */
  const runAt = (i: number): number => goodRun(goodAt, i)
  /** the next stone in line for days lo to hi (core/v23.ts): the week's order is seeded by the week, so every replay agrees */
  const freeStone = (day: string, lo: number, hi: number): RowStone | null => nextStone(stonesOwned(), rowStone, lo, hi, `megas:${weekOf(day)}`)
  /** Good days that reached the streak take the next free stone, oldest first. One that finds none is owed it, so a stone forged later is worth something at once. */
  const fillOwed = (day: string, lo: number, hi: number): void => fillOwedStones(owedStone, rowStone, stonesOwned(), lo, hi, `megas:${weekOf(day)}`)
  /** version 22 (5.1): the Lab is everyone you own who is not the partner and not in the party */
  const labMembers = (): Mon[] => {
    const party = new Set([partner.uid, ...teamNow().map((m) => m.uid)])
    return [...queue, ...graduates].filter((m) => !party.has(m.uid))
  }
  /** version 22 (5.4): what each is worth to the Lab: its level, more in its last form, half as much again when shiny */
  const labStrength = (): number => labMembers().reduce((n, m) => n + labWorth(levelOf(m.xp) - (m.joined ?? 1) + 1, (rec(m.form).e?.length ?? 0) === 0, m.shiny) * (v23On(teamDay) && megaNow.has(m.uid) ? LAB_MEGA_X : 1), 0)
  /** the Old Charm: always on before version 22, a held item from it (9.4) */
  const oldCharm = (day: string): boolean => (v22On(day) ? partner.held === 'old-charm' : Boolean(inv['old-charm']))
  /** Fully trained Pokemon, counting a partner that was fully trained and leads again (version 14) */
  const trainedCount = (): number => graduates.length + (partner.graduated ? 1 : 0)
  /** the types the partner fights with: its own, and the TMs it carries */
  const typesOf = (m: Mon): (string | undefined)[] => {
    // version 23: a Mega fights as its Mega form while its stone is on the row
    const r = rec((v23On(teamDay) ? megaNow.get(m.uid) : undefined) ?? m.form)
    return [r.t, r.t2, ...(v22On(teamDay) ? [] : (m.moves ?? []).map((id) => tmType(id) ?? undefined))]
  }
  const notes: Notes = { codeDays: 0, arborDays: 0, guitarDays: 0, workouts: 0, records: 0, clean: 0, owned: 0, steps: 0, stepDays: 0 }
  /** how each Pokemon did on each tag over all its days as the partner: its nature */
  const raised = new Map<string, Share>()

  /** the wild Pokemon in front of you, and the one caught today if there was one */
  let wild: Wild | null = null
  let caughtToday: Wild | null = null

  // the league: who is up, and their HP
  /** version 24: teams with a name */
  let presets: Preset[] = []
  /** version 24: the room as it was last left */
  let room: RoomRow | null = null
  const story = freshStory()
  /** version 24: the search for a legend, and the places finished with */
  const quests = noQuests()
  const raid: RaidState = { week: 0, stars: 0, tries: 0, known: [] }
  const placesDone: Partial<Record<Biome, string>> = {}
  /** version 24: the Battle Tower and the Battle Factory */
  const arena = Object.fromEntries(ARENA_IDS.map((id) => [id, freshArena()])) as Record<ArenaId, ArenaState>
  const lg = { index: 0, slot: 0, hp: LEADER_HP, max: LEADER_HP, beaten: 0, slipped: 0, lap: 0, /** version 24: challenges made to this leader */ tries: 0 }
  /** what kind of leader stands in a slot: a gym, the Elite Four, or the Champion */
  const kindAt = (league: number, slot: number): 'gym' | 'elite' | 'champion' => {
    const l = LEAGUES[league]
    return !l || slot < l.gyms.length ? 'gym' : slot >= lineup(l).length - 1 ? 'champion' : 'elite'
  }
  /** a new leader steps up: their HP is set by where they stand (version 13), or the old flat 2,000 */
  const freshLeader = (day: string) => {
    lg.max = v13On(day) ? Math.round(leaderHp(lg.index, kindAt(lg.index, lg.slot), lg.lap)) : LEADER_HP
    lg.hp = lg.max
    lg.tries = 0
  }

  const see = (form: string, day: string, shiny: boolean, own = true) => {
    if (!dex[form]) dex[form] = { first: day }
    if (own && !dex[form].own) dex[form].own = day
    if (shiny) dex[form].shiny = true
  }
  /** Species and day name a Pokemon, so a choice made on it still finds it if an earlier day is ticked late. */
  const make = (base: string, origin: Mon['origin'], day: string, shiny = false): Mon => {
    let uid = `${base}.${day}`
    for (let n = 2; uids.has(uid); n++) uid = `${base}.${day}.${n}`
    uids.add(uid)
    return { uid, base, form: base, xp: 0, shiny, origin, from: day, path: [base] }
  }
  const owned = () => new Set([partner.base, ...queue.map((m) => m.base), ...graduates.map((m) => m.base)])
  /** Regions only ever open: enough trained partners, and the league before it beaten. */
  /** `beaten`: the league is enough. The leaders ahead stand at levels that ask for a trained team by themselves; asking for two finished ones as well only kept
   *  somebody with one strong partner waiting for weeks (tools/long-road.mjs). Earlier histories keep the older rule, and nothing that is open closes. */
  const reopen = (day: string, beaten = false) => {
    const n = regionsOpen(beaten ? Infinity : trainedCount(), lg.beaten)
    if (n > regions) {
      regions = n
      moments.push({ kind: 'region', day, n })
    }
  }

  /** One first-stage species from the open regions. New lines first; repeats only when there is nothing new. */
  const roll = (seed: string, want: 'any' | 'U' | 'R' | 'L', lure: Tag | null = null): string => {
    const r = rng(seed)
    const open = regions
    let rarity: string = want
    if (want === 'any') {
      const x = r() * (CATCH_WEIGHTS.C + CATCH_WEIGHTS.U + CATCH_WEIGHTS.R)
      rarity = x < CATCH_WEIGHTS.C ? 'C' : x < CATCH_WEIGHTS.C + CATCH_WEIGHTS.U ? 'U' : 'R'
    }
    const have = owned()
    // nothing new of that rarity in the open regions: try the neighbouring ones before repeating
    const chain: Record<string, string[]> = { C: ['C', 'U', 'R'], U: ['U', 'C', 'R'], R: ['R', 'U', 'C'], L: ['L', 'R', 'U', 'C'] }
    // scenes: from SCENES_START only a place you own lets its Pokemon turn up (the Meadow always; a Legendary is met wherever it comes)
    const gated = scenesOn(teamDay)
    const placeOpen = (id: string, x: string) => !gated || x === 'L' || biomeOfForm(id) === FREE_PLACE || (inv[sceneItem(biomeOfForm(id))] ?? 0) > 0
    const pools = chain[rarity].map((x) => FIRST_STAGES.filter(([id, s]) => (s.g ?? 9) <= open && s.r === x && placeOpen(id, x)))
    // a lure: its domain's types first, new species before repeats
    const ts = lure ? lureTypes(lure) : []
    const lured = lure ? pools.map((p) => p.filter(([, s]) => ts.includes(s.t) || (s.t2 !== undefined && ts.includes(s.t2)))) : []
    for (const pool of [...lured.map((p) => p.filter(([id]) => !have.has(id))), ...lured, ...pools.map((p) => p.filter(([id]) => !have.has(id))), ...pools])
      if (pool.length) return pool[Math.floor(r() * pool.length)][0]
    return START_SPECIES
  }

  let partner = make(fresh && SPECIES[fresh] ? fresh : START_SPECIES, 'starter', facts[0]?.day ?? '')
  partner.started = partner.from
  see(partner.form, partner.from, false)
  /** how the partner did on each tag since its last evolution: picks the branch */
  let stage = emptyShare()

  const branchScores = (m: Mon): number[] => {
    const score = (tag: string): number =>
      tag === 'balanced' ? Math.min(ratio(stage, 'code'), ratio(stage, 'fitness'), ratio(stage, 'guitar'))
      : tag === 'health' ? -1 // waits for the health tracker
      : ratio(stage, tag as Tag)
    return (rec(m.form).bt ?? []).map(score)
  }
  const pickBranch = (m: Mon, day: string): { form: string; tag?: string; picked?: true } => {
    const r = rec(m.form)
    const evos = r.e ?? []
    // a branch was chosen by hand: that is the one
    if (m.pick && evos.includes(m.pick)) return { form: m.pick, picked: true }
    if (evos.length === 1 || !r.bt) return { form: evos[0] }
    const scores = branchScores(m)
    const best = Math.max(...scores)
    const tied = evos.map((_, i) => i).filter((i) => scores[i] === best)
    const i = tied[Math.floor(rng(`branch:${m.uid}:${day}`)() * tied.length)]
    return { form: evos[i], tag: r.bt[i] }
  }

  /** Best domain up, worst domain down; nothing to tell them apart is one of the five that change nothing. */
  const natureOf = (m: Mon): Mon['nature'] => {
    const sh = raised.get(m.uid)
    const on = NATURE_STATS.filter((st) => sh && sh[NATURE_DOMAIN[st]].max > 0)
    if (!sh || !on.length) return { name: NATURES.spe.spe }
    const r = (st: NatureStat) => ratio(sh, NATURE_DOMAIN[st])
    const up = on.reduce((a, b) => (r(b) > r(a) ? b : a))
    const down = on.reduce((a, b) => (r(b) < r(a) ? b : a))
    if (r(up) === r(down)) return { name: NATURES[up][up] }
    return { name: NATURES[up][down], up: NATURE_DOMAIN[up], down: NATURE_DOMAIN[down] }
  }

  /** The partner has stepped aside: the one chosen, else the oldest in the Box, else an egg so the loop never stalls. `over` is the XP it had past the line. */
  const nextPartner = (day: string, over: number) => {
    // version 22 (5.2): the first of the party still being raised steps up, else the oldest in the Lab; its place in the party is left open
    const fromParty = v22On(day) ? teamNow().find((m) => !m.graduated && queue.some((q) => q.uid === m.uid)) : undefined
    if (fromParty) {
      queue.splice(queue.findIndex((q) => q.uid === fromParty.uid), 1)
      if (teamPick) teamPick = teamPick.map((u) => (u === fromParty.uid ? TEAM_HOLE : u))
    }
    const at = chosenNext ? queue.findIndex((m) => m.uid === chosenNext) : -1
    partner = fromParty ?? (at >= 0 ? queue.splice(at, 1)[0] : queue.shift()) ?? make(roll(`egg:${day}:${graduates.length}`, 'any'), 'starter', day)
    chosenNext = null
    partner.started = day
    partner.xp += over
    see(partner.form, day, partner.shiny)
    stage = emptyShare()
    moments.push({ kind: 'partner', day, uid: partner.uid, form: partner.form, origin: partner.origin })
  }

  /** Version 15: every MILESTONE_EVERY levels, a choice of two rewards, for each such level `m` has reached past `from`. */
  const levelGifts = (m: Mon, from: number, day: string) => {
    if (!v15On(day)) return
    for (let lv = from + 1; lv <= levelOf(m.xp); lv++) {
      if (lv % MILESTONE_EVERY !== 0) continue
      const key = `level:${m.uid}:${lv}`
      holdChoice(key, day, `${nameOf(m.form)} reached Lv ${lv}`, v22On(day) ? milestoneOptionsV22(key, lv) : milestoneOptions(key, lv, inv))
    }
  }

  const gain = (xp: number, day: string) => {
    const before = levelOf(partner.xp)
    const who = partner.uid
    partner.xp += xp
    for (;;) {
      const r = rec(partner.form)
      const stages = stagesOf(partner)
      const level = levelOf(partner.xp)
      const evo = evolveAt(stages, r.s)
      // an Everstone keeps the form (version 13): it goes on levelling and evolves the day the stone comes off
      const stone = partner.held === 'everstone' && v13On(day)
      if (evo !== null && level >= evo && r.e?.length && !stone) {
        const to = pickBranch(partner, day)
        earn(0, GEMS.evolve)
        moments.push({ kind: 'evolve', day, uid: partner.uid, from: partner.form, form: to.form, ...(to.tag ? { tag: to.tag } : {}), ...(to.picked ? { picked: true as const } : {}) })
        partner.form = to.form
        partner.path.push(to.form)
        delete partner.pick
        delete partner.megas // a Mega belongs to the form it has just left
        delete partner.show
        see(to.form, day, partner.shiny)
        stage = emptyShare()
        continue
      }
      // version 14: a fully trained Pokemon leading again goes on to the last level, and there it steps aside for the next
      if (partner.graduated && v14On(day)) {
        if (level < MAX_LEVEL) break
        const over = partner.xp - xpForLevel(MAX_LEVEL)
        partner.xp = xpForLevel(MAX_LEVEL)
        if (partner.held) { inv[partner.held] = (inv[partner.held] ?? 0) + 1; delete partner.held }
        graduates.push(partner)
        moments.push({ kind: 'master', day, uid: partner.uid, form: partner.form })
        if (lastGiftOn(day) && partner.uid === who) levelGifts(partner, before, day) // paid before the next one takes its place
        nextPartner(day, over)
        continue
      }
      const grad = graduateAt(stages)
      if (level >= grad) {
        const over = partner.xp - xpForLevel(grad)
        partner.xp = xpForLevel(grad)
        partner.graduated = day
        partner.nature = natureOf(partner)
        if (partner.held) { inv[partner.held] = (inv[partner.held] ?? 0) + 1; delete partner.held }
        graduates.push(partner)
        earn(0, GEMS.graduate)
        moments.push({ kind: 'graduate', day, uid: partner.uid, form: partner.form })
        reopen(day)
        if (lastGiftOn(day) && partner.uid === who) levelGifts(partner, before, day)
        nextPartner(day, over)
        continue
      }
      break
    }
    if (partner.uid === who && levelOf(partner.xp) > before) {
      moments.push({ kind: 'level', day, uid: partner.uid, form: partner.form, level: levelOf(partner.xp) })
      levelGifts(partner, before, day)
    }
  }

  /** Version 21: a Pokemon of a line already yours (not a shiny) is not a second copy: it gives the one you have DUPE_HEARTS. Returns that one, or null when it is new. */
  const twinOf = (mon: Mon, day: string): Mon | null => {
    if (!v21On(day) || mon.shiny) return null
    const twin = [partner, ...queue, ...graduates].find((m) => m.base === mon.base) ?? null
    if (twin) twin.fed = (twin.fed ?? 0) + Math.max(0, Math.min(DUPE_HEARTS, HEART_CAP - heartsOf(twin)))
    return twin
  }
  /** the one of its line already here, when the last catch by the camp was a second copy */
  let lastTwin: Mon | null = null
  /** The wild Pokemon is caught: into the Box, and the next one appears tomorrow. */
  const catchWild = (w: Wild, day: string, shiny: boolean, ball: Ball, how: 'perfect' | 'worn' | 'ball', thrown?: string): Mon => {
    const { mon, twin } = keep(w.form, day, shiny, ball, how, thrown)
    lastTwin = twin
    caughtToday = { ...w, hp: 0, shiny, caught: true }
    wild = null
    return mon
  }
  const badgesNow = (): number => moments.filter((m) => m.kind === 'gym' && isGym(m.league, m.slot)).length
  /** A Pokemon caught, wherever it stood (by the camp, or on a trip): into the Box, or hearts for the one of its line you have. */
  const keep = (form: string, day: string, shiny: boolean, ball: Ball, how: 'perfect' | 'worn' | 'ball', thrown?: string): { mon: Mon; twin: Mon | null } => {
    const mon = make(form, 'catch', day, shiny)
    mon.ball = ball
    if (v24On(day)) { mon.joined = joinLevel(badgesNow()); mon.xp = xpForLevel(mon.joined) }
    const twin = twinOf(mon, day)
    if (!twin) queue.push(mon)
    catches++
    see(mon.form, day, shiny)
    earn(0, GEMS.catch + (shiny ? GEMS.shiny : 0))
    weekCatch[weekOf(day)] = (weekCatch[weekOf(day)] ?? 0) + 1
    moments.push({ kind: 'catch', day, uid: mon.uid, form: mon.form, shiny, n: catches, how, ...(twin ? { dupe: twin.uid } : {}), ...(thrown ? { thrown } : {}) })
    if (shiny) bump('shiny')
    if (rec(mon.form).r === 'L') bump('legend')
    return { mon, twin }
  }
  /** The leader who is up has been beaten: what they hand over, and who steps up next. */
  /** `opens`: a champion beaten in a fight made under the rule of written-down teams opens the next region there and then (goGym). */
  const leaderFalls = (day: string, opens = false): void => {
    const v13 = v13On(day), v21 = v21On(day), v22 = v22On(day)
    const l = LEAGUES[lg.index]
    const gym = isGym(lg.index, lg.slot)
    const champ = kindAt(lg.index, lg.slot) === 'champion'
    earn(0, v21 ? (gym ? LEADER_GEMS_V21.gym : LEADER_GEMS_V21.elite) : gym ? GEMS.gym : GEMS.elite)
    // a badge is won once; a Rematch win pays Battle Points instead, and a Rematch Champion a Legend key
    if (gym && lg.lap === 0) bump('badges')
    // the Elite Four and the Champions hand over a Type Plate, once each, never a badge
    if (!gym && lg.lap === 0 && !v22) {
      const plate = plateFor(`${lg.index}:${lg.slot}`, platesGot)
      if (plate) {
        platesGot.add(plate)
        hold(`elite:${lg.index}:${lg.slot}`, day, `${lineup(l)[lg.slot].name}: ${PLATES[plate].name}`, 0, 0, [[plate, 1]])
      }
    }
    // version 22 (10.1): every Champion hands over a Legend key, on the first lap as well as on the Rematch
    if (lg.lap > 0 || (v22 && champ)) {
      bpEarn(REMATCH_BP * (champ ? 5 : 1))
      if (champ) {
        const key = v22 ? championKey(lg.lap, lg.index) : REMATCH_KEYS[((lg.lap - 1) * LEAGUES.length + lg.index) % REMATCH_KEYS.length]
        hold(`rematch:${lg.lap}:${lg.index}`, day, lg.lap > 0 ? `Rematch: ${l.name} Champion` : `${l.name} Champion`, 0, 0, [[key, 1]])
        if (lg.lap > 0) bump('rematch')
      }
    }
    moments.push({ kind: 'gym', day: day, league: lg.index, slot: lg.slot })
    lg.slot++
    lg.slipped = 0
    if (lg.slot < lineup(l).length) freshLeader(day)
    if (lg.slot >= lineup(l).length) {
      earn(0, v21 ? LEADER_GEMS_V21.league : GEMS.league)
      moments.push({ kind: 'league', day: day, league: lg.index })
      hall.push({
        league: lg.index, lap: lg.lap, day: day, partner: { form: partner.form, shiny: partner.shiny },
        team: graduates.slice(-5).reverse().map((m) => ({ form: m.form, shiny: m.shiny })),
        stats: statsOf(facts.slice(0, facts.findIndex((x) => x.day === day) + 1)),
      })
      if (l.region !== null && lg.lap === 0) lg.beaten++
      lg.index++
      lg.slot = 0
      if (lg.index < LEAGUES.length) freshLeader(day)
      else if (!v13) lg.hp = LEADER_HP
      reopen(day, opens)
    }
  }
  /**
   * Training for one who is not the partner. The level it is fully trained at is the partner's to reach: anyone else stops just short of it. One who has been
   * there goes on learning from fights at half the pace, up to the last: leaders do not come down to meet you, so there is always further to train. Returns what it learned.
   */
  const teach = (m: Mon, xp: number, pace = TRAINED_XP): number => {
    const was = m.xp
    m.xp = Math.max(was, Math.min(m.graduated ? xpForLevel(MAX_LEVEL) : xpForLevel(graduateAt(stagesOf(m))) - 1, was + (m.graduated ? Math.round(xp * pace) : xp)))
    return m.xp - was
  }
  /** What a fight teaches those who went, once. */
  /** `taught`: for a fight not won, what one at that level takes from it. Without it, half of what a win pays, as it always was. */
  /** A fight seen through and not won pays for the damage done in it; walking out pays nothing. `from`: the share of its HP a lone foe came with. */
  const byDamage = (end: Battle, from = 1) => (lv: number): number => (end.over === 'left' ? 0 : lossXp(end.foes.map((f) => ({ lv: f.lv, max: f.max, hp: f.hp + (1 - from) * f.max })), lv))
  /** A wild one not caught, or a raid: leaving pays nothing and being beaten pays by the damage. A wild one that went off by itself still pays half: you saw it through. */
  const byPatience = (end: Battle, from = 1) => (lv: number): number => (end.over === 'fled' ? Math.round(LOSS_PART * xpWon(end.foes.map((f) => ({ lv: Math.min(f.lv, lv + LOSS_REACH) })))) : byDamage(end, from)(lv))
  const learn = (line: TripLog, squad: Mon[], end: Battle, day: string, taught?: (lv: number) => number) => {
    /** what each held as it went in */
    const held = (uid: string) => end.team.find((f) => f.uid === uid)?.gear
    // training: whoever stood in the fight learns the most, the rest of the squad half; a fight not won teaches half, and one never begun nothing
    const won = end.over === 'won' || end.over === 'caught'
    const lvOf = (uid: string) => end.team.find((f) => f.uid === uid)?.lv ?? 1
    line.xp = taught ? Math.max(0, ...line.fought.map((u) => taught(lvOf(u)))) : Math.round(xpWon(end.foes) * (won ? 1 : end.over === 'left' && end.turn < 2 ? 0 : 0.5))
    for (const m of squad) {
      const fought = line.fought.includes(m.uid), full = taught ? taught(lvOf(m.uid)) : line.xp, xp = Math.round((fought ? full : Math.round(full / 2)) * (held(m.uid) === 'lucky-egg' ? EGG_XP : 1))
      if (won && fought) m.fed = (m.fed ?? 0) + Math.max(0, Math.min(held(m.uid) === 'soothe-bell' ? BELL_HEARTS : 1, HEART_CAP - heartsOf(m)))
      if (m.uid === partner.uid) gain(xp, day)
      else teach(m, xp)
    }
    noteHearts(day)
  }
  /**
   * A gym leader's challenge. It must be the leader who is up, in the order the challenges were made: one sent twice, or made on two devices at once, is
   * the first of them. They stand there with the team that is written down for them (gymfight.ts), whatever the record says of its levels; only a fight made
   * under the older rule keeps the levels it was fought at. Whether their region was open is asked before the fight, not here, so a later correction never takes a badge back.
   */
  const goGym = (t: TripRecord, squad: Mon[], day: string) => {
    const g = readGymNumber(t.n)!, team = leaderTeam(g.league, g.slot)
    if (t.way !== 0 || t.pace || g.lap !== lg.lap) return
    if (t.foes.length !== team.length || t.foes.some((f, k) => f.form !== team[k])) return
    // a day before the journey, corrected since, may have taken back a leader who had fallen when this fight was made: the player stood here, so whoever was
    // before them had been beaten, and is beaten still. Otherwise one unticked habit would strand every badge won after it
    const ahead = ((): number => { let n = 0; for (let l = lg.index, k = lg.slot; n <= GYM_GAP; n++) { if (l === g.league && k === g.slot) return n; if (++k >= lineup(LEAGUES[l]).length) { l++; k = 0 } if (l >= LEAGUES.length) break } return -1 })()
    if (ahead < 0 || (ahead === 0 && g.tries < lg.tries)) return
    const fair = !g.old && !g.flat
    for (let n = 0; n < ahead; n++) leaderFalls(day, fair)
    trips.bank--
    lg.tries = g.tries + 1
    const end = replay(setupOf(g.old ? t : { ...t, foes: gymFoes(g) }, true), t.acts, () => 0), foe = end.foes[end.fi], won = end.over === 'won'
    const line: TripLog = {
      day, n: t.n, place: t.place, kind: 'trainer', how: end.over ?? 'left', squad: t.squad.map((e) => e.uid), form: foe.form, lv: foe.lv, fought: end.team.filter((f) => f.fought).map((f) => f.uid), xp: 0,
      gym: { best: Math.max(...t.squad.map((e) => e.lv)), league: g.league, slot: g.slot, down: end.foes.filter((f) => f.hp <= 0).length, of: end.foes.length, left: Math.max(0, foe.hp) / foe.max },
    }
    trips.log.push(line)
    for (const f of end.foes.slice(0, end.fi + 1)) see(SPECIES[f.form]?.f ?? f.form, day, false, false)
    learn(line, squad, end, day, won || !fair ? undefined : byDamage(end))
    if (won) leaderFalls(day, fair) // and a loss changes nothing about them
  }
  /**
   * Version 24: a trip, as the ledger recorded it. The battle is run again here from its choices, and this is the only place it pays.
   * A trip already made stands even if a habit behind it is unticked later: the count goes below nothing and the next ones pay it back.
   */
  /** the hearts a ball comes with (a Friend Ball's), for whoever came home in it */
  const ballHearts = (m: Mon, ball: string | null) => { const n = ball ? BALLS[ball]?.hearts ?? 0 : 0; if (n) m.fed = (m.fed ?? 0) + Math.max(0, Math.min(n, HEART_CAP - heartsOf(m))) }
  /** A run has come this far: the prizes for it, once each, and what a run won to its end leaves in the hall. */
  const farther = (k: ArenaKey, s: ArenaState, wins: number, day: string) => {
    for (const p of ARENA_PRIZES) if (wins >= p.at && s.best < p.at) {
      // something to hold that is here already is paid as its price
      const items = prizeOf(k.id, p), spare = items.filter(([id]) => heldHere(id))
      hold(`arena:${k.id}:${p.at}`, day, `${ARENAS[k.id].name}: ${p.at} in a row`, 0, p.gems + spare.reduce((n, [id, x]) => n + HELD_V22[id] * x, 0), items.filter((x) => !spare.includes(x)))
    }
    s.best = Math.max(s.best, wins)
    if (wins < ROUNDS) return
    s.clears++
    if (s.clears === 2) hold(`arena:${k.id}:gold`, day, `${ARENAS[k.id].name}: gold`, 0, HALL_GOLD, [['comet-shard', 1]])
  }
  const runOver = (s: ArenaState) => { s.run++; s.round = 0; s.squad = null; s.offer = []; delete s.used; delete s.pack; delete s.pot }
  const isMine = (e: Entrant): boolean => !e.lit && [partner, ...queue, ...graduates].some((m) => m.uid === e.uid && (m.form === e.form || m.megas?.includes(e.form)) && (e.megas ?? []).every((f) => m.megas?.includes(f)))
  /**
   * A fight in a Frontier hall. It must be the run and the round that is next. The first one costs the trip; a loss, or walking out, ends the run.
   * Nobody learns or is hurt outside: everyone fights at one level, and a rented Pokemon is not anybody's.
   */
  const goArena = (t: TripRecord, day: string) => {
    const k = readArenaNumber(t.n), s = k && arena[k.id]
    if (!k || !s || t.pace || k.run !== s.run || k.round !== s.round || shut('frontier')) return
    if (roams(k.id)) { goHall(t, k, s, day); return }
    if (t.way !== 0 || t.use) return
    const foes = arenaFoes(k, hallTier(s))
    if (t.foes.length !== foes.length || t.foes.some((f, i) => f.form !== foes[i].form || f.lv !== foes[i].lv)) return
    if (t.squad.some((e) => e.hp !== undefined || e.st) || !arenaSquadOk(k.id, s, t.squad, isMine)) return
    if (k.round === 0) trips.bank--
    const end = replay(setupOf(t, true), t.acts, () => 0), foe = end.foes[end.fi], won = end.over === 'won'
    const line: TripLog = { day, n: t.n, place: t.place, kind: 'trainer', how: end.over ?? 'left', squad: [], form: foe.form, lv: foe.lv, fought: [], xp: 0, arena: k }
    for (const f of end.foes.slice(0, end.fi + 1)) see(f.form, day, false, false)
    trips.log.push(line)
    if (won) { line.coins = ARENA_COINS; earn(ARENA_COINS, 0) }
    const wins = k.round + (won ? 1 : 0)
    farther(k, s, wins, day)
    if (won && wins < ROUNDS && k.id === 'dome') { s.used = { ...s.used }; for (const e of t.squad) s.used[e.uid] = (s.used[e.uid] ?? 0) + 1 }
    if (won && wins < ROUNDS) { s.round = wins; s.squad = t.squad; s.offer = k.id === 'factory' ? foes.map((f) => tradeIn(f, k)) : []; return }
    runOver(s)
  }
  /** The Pike and the Pyramid: a room, of which a fight may be one. What it did to the three goes with them into the next. */
  const goHall = (t: TripRecord, k: ArenaKey, s: ArenaState, day: string) => {
    if (typeof t.way !== 'number' || (t.use?.length && (k.id !== 'pyramid' || !s.squad))) return
    const line = (how: TripLog['how'], more: Partial<TripLog['arena']> & object = {}): TripLog => { const l: TripLog = { day, n: t.n, place: t.place, kind: 'trainer', how, squad: [], fought: [], xp: 0, arena: { ...k, ...more } }; trips.log.push(l); return l }
    const pays = (l: TripLog, n: number) => { if (n > 0) { l.coins = n; earn(n, 0) } }
    // climbing out: everything found there stays, the pot comes with you
    if (t.acts[0] === 'out') { if (k.id === 'pyramid' && s.round > 0 && t.foes.length === 0) { pays(line('left', { out: s.pot ?? 0 }), s.pot ?? 0); runOver(s) } return }
    const now = s.squad ? prepared(s, t.use) : { squad: t.squad, pack: [] }, room = roomOf(k, t.way, hallTier(s))
    if (!now || !room || !wornSame(t.squad, s.squad ? now.squad : null) || (!s.squad && !arenaSquadOk('tower', s, t.squad, isMine)) || t.squad.every((e) => e.hp === 0)) return
    if (t.foes.length !== room.foes.length || t.foes.some((f, i) => f.form !== room.foes[i].form || f.lv !== room.foes[i].lv)) return
    if (k.round === 0) trips.bank--
    if (!room.foes.length) {
      const q = quietRoom(room.kind as RoomKind, t.squad, k)
      pays(line('found', { room: room.kind, halls: q.halls }), q.coins)
      s.squad = q.squad; s.round = k.round + q.halls
      farther(k, s, s.round, day)
      return
    }
    const end = replay(setupOf(t, true), t.acts, () => 0), foe = end.foes[end.fi], won = end.over === 'won', pot = (s.pot ?? 0) + (won ? potOf(room.kind) : 0)
    for (const f of end.foes.slice(0, end.fi + 1)) see(f.form, day, false, false)
    const l = line(end.over ?? 'left', { room: room.kind, ...(won && room.finds.length ? { finds: room.finds } : {}) }), top = k.round === ROUNDS - 1
    l.form = foe.form; l.lv = foe.lv
    if (k.id === 'pike') { if (won) pays(l, ARENA_COINS) } else if (!won || top) { const out = won ? pot : Math.floor(pot * POT_KEPT); l.arena!.out = out; pays(l, out) }
    farther(k, s, k.round + (won ? 1 : 0), day)
    if (!won || top) { runOver(s); return }
    s.round = k.round + 1; s.squad = wornBy(t.squad, end.team)
    if (k.id === 'pyramid') { s.pack = [...now.pack, ...room.finds].slice(0, PACK_MAX); s.pot = pot }
  }
  /** A legend in its lair (quests.ts). It is the search's own legend, once its signs are found; what is taken off it stays off, and only a ball ends it. */
  const goLair = (t: TripRecord, squad: Mon[], day: string) => {
    const k = readLairNumber(t.n), q = quests.now
    if (!k || !q || k.quest !== q.id || k.tries < q.tries || q.signs < q.need || t.way !== 0 || t.pace || t.place !== q.place || t.foes.length !== 1 || t.foes[0].form !== q.form) return
    trips.bank--
    q.tries = k.tries + 1
    const shiny = rng(`lair:${q.id}:${q.form}`)() < 1 / SHINY_ODDS_WORN
    const end = replay(setupOf(t, false), t.acts, (id) => (id === 'poke-ball' ? TRIP_BALLS : inv[id] ?? 0)), foe = end.foes[0]
    for (const id of end.spent) if (id !== 'poke-ball') inv[id] = Math.max(0, (inv[id] ?? 0) - 1)
    const line: TripLog = { day, n: t.n, place: t.place, kind: 'rare', how: end.over ?? 'left', squad: t.squad.map((e) => e.uid), form: foe.form, lv: foe.lv, fought: end.team.filter((f) => f.fought).map((f) => f.uid), xp: 0, lair: { quest: q.id, left: 0 }, ...(shiny ? { shiny: true } : {}) }
    trips.log.push(line)
    bump('trips')
    for (const m of squad) m.trips = (m.trips ?? 0) + 1
    see(q.form, day, false, false)
    if (end.over === 'caught') {
      const { mon, twin } = keep(q.form, day, shiny, ballClass(end.thrown ?? 'poke-ball'), 'ball', end.thrown ?? undefined)
      mon.thrown = end.thrown ?? undefined
      ballHearts(twin ?? mon, end.thrown)
      line.uid = (twin ?? mon).uid
      quests.done.push({ id: q.id, key: q.key, form: q.form, place: q.place, from: q.from, day, tries: q.tries, uid: line.uid })
      quests.now = null
    } else { q.hp = Math.max(LAIR_LEAST, Math.min(q.hp, foe.hp / foe.max)); line.lair!.left = q.hp }
    learn(line, squad, end, day, k.old || end.over === 'caught' || end.over === 'won' ? undefined : byDamage(end, t.hp ?? 1))
  }
  /** The Max Den (raid.ts): this week's giant at the next star, once for each try. A win pays its star and teaches you that kind's giant form. */
  const trials = noTrials()
  /** A leader's challenge. The next one made, by three of yours at the level everyone has there, made the way it asks; won once. */
  const goTrial = (t: TripRecord, squad: Mon[], day: string) => {
    const k = readTrialNumber(t.n), foes = k && trialFoes(k.id)
    if (!k || !foes || t.place !== TRIALS[k.id].place || t.edges.length || k.tries !== trials.tries % 10_000 || trials.won[k.id] || badgesNow() < TRIAL_BADGES || t.way !== 0 || t.pace || t.use || squad.length !== 3) return
    if (t.squad.some((e) => e.lv !== TRIAL_LV || e.hp !== undefined || e.st || e.mood || !isMine(e)) || t.foes.length !== foes.length || t.foes.some((f, i) => f.form !== foes[i].form || f.lv !== foes[i].lv)) return
    if (!TRIALS[k.id].ok(squad.map(trialMon), { winners: winnersOf(trials) })) return
    trips.bank--
    trials.tries++
    const end = replay(setupOf({ ...t, foes }, true), t.acts, () => 0), foe = end.foes[end.fi], won = end.over === 'won'
    const line: TripLog = { day, n: t.n, place: t.place, kind: 'trainer', how: end.over ?? 'left', squad: t.squad.map((e) => e.uid), form: foe.form, lv: foe.lv, fought: end.team.filter((f) => f.fought).map((f) => f.uid), xp: 0, trial: k.id }
    trips.log.push(line)
    for (const f of end.foes.slice(0, end.fi + 1)) see(f.form, day, false, false)
    if (!won) return
    trials.won = { ...trials.won, [k.id]: { day, by: line.squad } }
    const nth = Object.keys(trials.won).length, p = trialPrize(nth)
    hold(`trial:${k.id}`, day, `${TRIALS[k.id].who.name}: ${TRIALS[k.id].name}`, p.coins, p.gems, p.items)
  }
  const goRaid = (t: TripRecord, squad: Mon[], day: string) => {
    const k = readRaidNumber(t.n), week = weekOfRaid(day)
    if (shut('boss')) return
    if (raid.week !== week) { raid.week = week; raid.stars = 0; raid.tries = 0 }
    if (!k || k.week !== week || k.star !== raid.stars || k.tries < raid.tries || t.way !== 0 || t.pace || t.foes.length !== 1 || t.foes[0].form !== raidFoe(k, 1).form) return
    // only what has been beaten here, and is fully trained, takes its own giant form
    if (t.squad.some((e) => e.giga && !(raid.known.includes(e.form) && SPECIES[e.form]?.gm === e.giga && squad.find((m) => m.uid === e.uid)?.graduated))) return
    trips.bank--
    raid.tries = k.tries + 1
    const end = replay(setupOf(t, true), t.acts, () => 0), foe = end.foes[0], won = end.over === 'won'
    const line: TripLog = { day, n: t.n, place: t.place, kind: 'trainer', how: end.over ?? 'left', squad: t.squad.map((e) => e.uid), form: foe.form, lv: foe.lv, fought: end.team.filter((f) => f.fought).map((f) => f.uid), xp: 0, raid: { week, star: k.star } }
    trips.log.push(line)
    bump('trips')
    for (const m of squad) m.trips = (m.trips ?? 0) + 1
    see(giantOf(week), day, false, false)
    if (won) {
      const p = raidPrize(k)
      raid.stars++; raid.tries = 0
      if (!raid.known.includes(giantOf(week))) { raid.known.push(giantOf(week)); see(foe.form, day, false, false) }
      hold(`raid:${week}:${k.star}`, day, `${nameOf(giantOf(week))}, ${k.star + 1} ${k.star ? 'stars' : 'star'}`, p.coins, p.gems, p.items)
    }
    learn(line, squad, end, day, won || !t.fair ? undefined : byDamage(end))
  }
  /** A favour is done: thanks in Collect, once, and the next is asked in the morning. The fifth in a town is remembered. */
  const favourDone = (f: Favour, day: string) => {
    const t = towns[f.town]
    t.done++; t.last = day; t.now = null
    hold(`favour:${favourId(f)}`, day, `${TOWNS[f.town].who.name}, with thanks`, f.coins, 0, f.items)
    if (t.done === FRIEND_AT) { t.gift = day; hold(`town:${f.town}`, day, `${TOWNS[f.town].name} will not forget it`, 0, 10, [['rare-candy', 3]]) }
  }
  const favourTrip = (l: TripLog, squad: Mon[], day: string) => {
    if (!l.place) return
    const types = squad.filter((m) => l.fought.includes(m.uid)).flatMap((m) => [rec(m.form).t, rec(m.form).t2 ?? ''])
    for (const id of TOWN_IDS) { const f = towns[id].now; if (!f) continue; f.have = Math.min(f.need, f.have + favourStep(f, { place: l.place, kind: l.kind, won: l.how === 'won' || l.how === 'caught', types })); if (f.kind !== 'give' && f.have >= f.need) favourDone(f, day) }
  }
  /** What a place asks (quests.ts): walked, a trainer beaten, half of who lives there met. The last of the three pays, once. */
  const askPlace = (b: Biome, day: string) => {
    if (placesDone[b]) return
    const at = trips.log.filter((l) => l.place === b && !l.gym && !l.arena && !l.lair && !l.raid && !l.trial && l.kind !== 'here'), folk = placeFolk(b).filter((id) => (SPECIES[id].g ?? 9) <= regions)
    if (!placeDone(placeState(b, at.length, at.filter((l) => l.kind === 'trainer' && l.how === 'won').length, folk, (id) => Boolean(dex[id])))) return
    placesDone[b] = day
    hold(`place:${b}`, day, `${ROUTES[b].name}, all of it`, 0, PLACE_GEMS, [[stoneAt(b), 1]])
    if (PLACE_IDS.every((x) => placesDone[x])) hold('place:all', day, 'The whole region', 0, REGION_GEMS, [['comet-shard', 2]])
  }
  const goTrip = (to: string | undefined, day: string) => {
    const t = readTrip(to)
    // a number already used is the same trip again, or two devices at once: the first stands. A number skipped is a trip that a correction to an
    // earlier day has made void: the ones after it still happened, so they are never held up by it
    if (t && isArenaTrip(t.n)) { goArena(t, day); return }
    if (!t || (!isGymTrip(t.n) && !isLairTrip(t.n) && !isRaidTrip(t.n) && !isTrialTrip(t.n) && (t.n < trips.n || t.n > trips.n + TRIP_GAP))) return
    const all = [partner, ...queue, ...graduates]
    if (new Set(t.squad.map((e) => e.uid)).size !== t.squad.length) return
    const squad = t.squad.flatMap((e) => all.find((m) => m.uid === e.uid) ?? [])
    if (!squad.length) return
    if (isGymTrip(t.n)) { goGym(t, squad, day); return }
    if (isLairTrip(t.n)) { goLair(t, squad, day); return }
    if (isRaidTrip(t.n)) { goRaid(t, squad, day); return }
    if (isTrialTrip(t.n)) { goTrial(t, squad, day); return }
    // which kind of way it was depends only on its number and its place, so any world gives the same answer
    const lead = t.way === 'here' ? null : leadsOf(t.place, t.n, { regions, badges: 0, own: () => false, best: 1 }, t.pace === 'far')[t.way]
    const kind = lead?.kind ?? 'here'
    if (kind !== 'find' && t.foes.length === 0) return
    trips.n = t.n + 1
    trips.bank--
    if (t.pace) wind.bank--
    trips.at[t.place] = (trips.at[t.place] ?? 0) + 1
    const shut = PLACE_IDS.filter((b) => !placeOpen(b, inv, trips.reach))
    trips.reach[t.place] = (trips.reach[t.place] ?? 0) + (t.pace === 'roads' ? SCOUT : 1)
    const opened = shut.filter((b) => placeOpen(b, inv, trips.reach))
    bump('trips')
    const line: TripLog = { day, n: t.n, place: t.place, kind, how: 'found', squad: t.squad.map((e) => e.uid), fought: [], xp: 0, ...(t.pace ? { pace: t.pace } : {}), ...(opened.length ? { found: opened } : {}) }
    trips.log.push(line)
    if (opened.length) moments.push({ kind: 'road', day, id: opened[0], all: opened, from: t.place })
    // a trip to where the legend lives finds the next sign of it, whatever else it was for
    if (quests.now && kind !== 'here' && t.place === quests.now.place && quests.now.signs < quests.now.need) line.sign = ++quests.now.signs
    for (const m of squad) m.trips = (m.trips ?? 0) + 1
    if (kind === 'find') {
      if (lead!.item) { inv[lead!.item] = (inv[lead!.item] ?? 0) + (lead!.n ?? 1); line.item = lead!.item; line.count = lead!.n ?? 1 }
      if (lead!.coins) { earn(lead!.coins, 0); line.coins = lead!.coins }
      askPlace(t.place, day)
      favourTrip(line, squad, day)
      return
    }
    const end = replay(setupOf(t, kind === 'trainer'), t.acts, (id) => (id === 'poke-ball' ? TRIP_BALLS : inv[id] ?? 0))
    const foe = end.foes[0], won = end.over === 'won' || end.over === 'caught'
    line.how = end.over ?? 'left'
    line.form = foe.form
    line.lv = foe.lv
    line.fought = end.team.filter((f) => f.fought).map((f) => f.uid)
    for (const f of end.foes) see(f.form, day, false, false)
    // three plain balls come with the trip; anything better, and every berry, comes out of the Bag
    for (const id of end.spent) if (id !== 'poke-ball') inv[id] = Math.max(0, (inv[id] ?? 0) - 1)
    if (kind === 'trainer') { if (won) { line.coins = Math.round((60 + Math.max(...end.foes.map((f) => f.lv)) * 4) * (end.team.some((f) => f.gear === 'amulet-coin') ? COIN_MULT : 1)); earn(line.coins, 0); bump('trainers') } }
    else if (kind === 'here') {
      const w: Wild | null = wild
      // the one it fought must be the one that stands there now. When it has gone (caught by a day's habits, or a fight kept overnight), nothing is
      // caught a second time and nothing is taken off its successor
      if (w && !w.caught && w.form === foe.form && (t.since === undefined || t.since === w.from)) {
        if (end.over === 'caught') { const mon = catchWild(w, day, w.shiny, ballClass(end.thrown ?? 'poke-ball'), 'ball', end.thrown ?? undefined); mon.thrown = end.thrown ?? undefined; line.uid = (lastTwin ?? mon).uid; ballHearts(lastTwin ?? mon, end.thrown) }
        // it stays by the camp: what the fight took off it stays off
        else w.hp = Math.max(1, Math.round(w.hp - Math.max(0, (t.hp ?? 1) - foe.hp / foe.max) * w.max))
      } else if (end.over === 'caught') { const c = caughtToday as Wild | null; if (!(c && c.form === foe.form && (t.since === undefined || t.since === c.from))) line.how = 'fled' }
    } else {
      const shiny = shinyAt(t.place, t.n, t.way as number, t.pace === 'far')
      if (shiny) line.shiny = true
      if (end.over === 'caught') {
        const { mon, twin } = keep(foe.form, day, shiny, ballClass(end.thrown ?? 'poke-ball'), 'ball', end.thrown ?? undefined)
        mon.thrown = end.thrown ?? undefined
        ballHearts(twin ?? mon, end.thrown)
        line.uid = (twin ?? mon).uid
      }
    }
    learn(line, squad, end, day, !t.fair || won ? undefined : kind === 'trainer' ? byDamage(end) : byPatience(end, t.hp ?? 1))
    favourTrip(line, squad, day)
    if (kind !== 'here') askPlace(t.place, day)
  }

  /** What a feat hands over. The Key Stone also starts the Mega road. */
  const grant = (r: Reward, day: string, key: string, title: string) => {
    hold(key, day, title, Math.round((r.coins ?? 0) * (r.coins && inv['amulet-coin'] ? AMULET_MULT : 1)), r.gems ?? 0, Object.entries(r.items ?? {}))
  }
  const evalFeats = (day: string) => {
    cn.workouts = notes.workouts; cn.records = notes.records; cn.owned = notes.owned
    cn.perfect = perfectDays; cn.grads = trainedCount()
    cn['run:any'] = Math.max(0, ...Object.keys(runs).map((k) => runs[k].best))
    cn.dex = Object.keys(dex).filter((id) => dex[id].own && !SPECIES[id]?.f).length
    cn.hearts = Math.max(0, ...[partner, ...queue, ...graduates].map((m) => (m.together ?? 0) + (m.fed ?? 0)))
    for (const ft of FEATS) {
      if (gotFeat.has(ft.id) || !featLive(ft, day) || (cn[ft.key] ?? 0) < ft.n) continue
      gotFeat.add(ft.id)
      feats.push({ id: ft.id, day })
      const reward = featReward(ft, day)
      grant(reward, day, `feat:${ft.id}`, ft.name)
      moments.push({ kind: 'feat', day, id: ft.id, name: ft.name, coins: reward.coins ?? 0, gems: reward.gems ?? 0, items: Object.keys(reward.items ?? {}) })
    }
  }

  /**
   * Something done by hand in the Pokedex: buying, throwing, feeding, equipping, choosing.
   * Whatever does not apply is ignored, so a stale tap costs nothing. None of it gives XP.
   */
  const spend = (u: { item: string; uid: string; what: string; to?: string }, day: string) => {
    const item = u.item === 'berry' ? 'oran-berry' : u.item === 'incense' ? 'full-incense' : u.item
    const today = days[days.length - 1]
    switch (u.what) {
      case 'buy': {
        const named = u.to && (u.to === 'mart' || u.to === 'rare' || isMarkTag(u.to)) ? (u.to as ShopId) : undefined
        const hit = offerFor(named, item, day, dealsFor(inv))
        if (!hit) return
        const { shop, offer } = hit
        if (shut('dewfall')) return
        if (shop === 'mart' && !v22On(day) && sold.has(`${day}:${item}`)) return
        if (ONCE.has(item) && (inv[item] || partner.held === item || (v24On(day) && [...queue, ...graduates].some((m) => m.held === item)))) return
        const marks = isMarkTag(shop) ? wallet.marks[shop] : shop === 'bp' ? wallet.bp : 0
        if ((offer.coins ?? 0) > wallet.coins || (offer.gems ?? 0) > wallet.gems || (offer.marks ?? 0) > marks) return
        // version 21: an egg only while fewer than EGG_WAIT_MAX wait, so eggs never pile up unhatched
        if (v21On(day) && isEgg(item) && EGG_IDS.reduce((n, k) => n + (inv[k] ?? 0), 0) >= EGG_WAIT_MAX) return
        wallet.coins -= offer.coins ?? 0; wallet.gems -= offer.gems ?? 0
        if (isMarkTag(shop)) wallet.marks[shop] -= offer.marks ?? 0
        if (shop === 'bp') wallet.bp -= offer.marks ?? 0
        if (shop === 'mart') sold.add(`${day}:${item}`)
        if (item === 'chest') {
          // opened on the spot: the same chest always holds the same thing, on every device
          chests++
          bump('chests')
          let x = rng(`chest:${chests}`)() * 100
          const got = CHEST.find((c) => (x -= c.odds) < 0) ?? CHEST[0]
          wallet.coins += got.coins ?? 0
          if (got.item) inv[got.item] = (inv[got.item] ?? 0) + (got.n ?? 1)
          moments.push({ kind: 'chest', day, n: chests, coins: got.coins ?? 0, item: got.item ?? '', count: got.n ?? 0 })
          return
        }
        inv[item] = (inv[item] ?? 0) + 1
        return
      }
      // ── version 24 ──
      case 'equip': {
        // anyone may hold an item; there is one of each, so it comes off whoever had it, or out of the Bag
        const all = [partner, ...queue, ...graduates], m = all.find((x) => x.uid === u.uid), to = u.to ?? ''
        if (!v24On(day) || !m || (m.held ?? '') === to) return
        const holder = to ? all.find((x) => x.held === to) : undefined
        if (to && (!(to in HELD_V22) || !(holder || inv[to]))) return
        if (m.held) inv[m.held] = (inv[m.held] ?? 0) + 1
        delete m.held
        if (holder) delete holder.held
        else if (to) inv[to]--
        if (to) m.held = to
        return
      }
      case 'quest': {
        // a Legend key begins the search; with no key named, the one under way is put down and its key comes back
        if (!v24On(day) || shut('quests')) return
        if (!item) { if (quests.now) { inv[quests.now.key] = (inv[quests.now.key] ?? 0) + 1; quests.now = null } return }
        if (quests.now || !inv[item] || !u.to || !keyForms(item).includes(u.to)) return
        inv[item]--
        quests.now = startQuest(quests.begun++, item, u.to, day)
        return
      }
      case 'favour': {
        // berries handed over in a town: only what is asked for, only when there are enough
        const f = v24On(day) ? TOWN_IDS.map((id) => towns[id].now).find((x) => x && favourId(x) === u.to) : undefined
        if (!f || f.kind !== 'give' || (inv[f.item!] ?? 0) < f.need) return
        inv[f.item!] -= f.need
        f.have = f.need
        favourDone(f, day)
        return
      }
      case 'story': {
        // a scene lived through (story.ts): once, and what somebody gave you in it
        const g = v24On(day) ? takeScene(story, u.item, u.to, day, badgesNow()) : null
        if (!g) return
        for (const [x, n] of g.items ?? []) inv[x] = (inv[x] ?? 0) + n
        wallet.coins += g.coins ?? 0; wallet.gems += g.gems ?? 0
        return
      }
      case 'room': {
        // for show only (room.ts): the last one that can be read stands
        if (v24On(day)) room = readRoom(u.to) ?? room
        return
      }
      case 'preset': {
        const p = readPreset(u.to)
        if (!v24On(day) || !p) return
        presets = presets.filter((x) => x.i !== p.i)
        if (p.uids.length) presets.push(p)
        presets.sort((a, b) => a.i - b.i)
        return
      }
      case 'grow': {
        // a Pokemon trained on trips has the level to evolve: it does when you say so (the partner still does it by itself)
        const m = [...queue, ...graduates].find((x) => x.uid === u.uid)
        if (!v24On(day) || !m || !u.to) return
        const at = evolveAt(stagesOf(m), rec(m.form).s)
        if (at === null || levelOf(m.xp) < at || !rec(m.form).e?.includes(u.to)) return
        moments.push({ kind: 'evolve', day, uid: m.uid, from: m.form, form: u.to })
        m.form = u.to
        m.path.push(u.to)
        delete m.pick
        delete m.megas
        delete m.show
        see(u.to, day, m.shiny)
        earn(0, GEMS.evolve)
        return
      }
      case 'kit': {
        const m = [partner, ...queue, ...graduates].find((x) => x.uid === u.uid)
        if (!v24On(day) || !m) return
        const all = knows(m.form, levelOf(m.xp)), kit = [...new Set((u.to ?? '').split(','))].filter((id) => all.includes(id)).slice(0, 4)
        if (kit.length) m.kit = kit
        return
      }
      case 'nick': {
        const m = [partner, ...queue, ...graduates].find((x) => x.uid === u.uid)
        if (!v24On(day) || !m) return
        const name = (u.to ?? '').replace(/\s+/g, ' ').trim().slice(0, 14)
        if (name) m.nick = name
        else delete m.nick
        return
      }
      case 'aim': {
        // version 21: what a pillar's counter reaches for on its tile
        if (!v21On(day) || !isMarkTag(item) || (u.to !== 'egg' && u.to !== 'shard')) return
        aims[item] = u.to
        return
      }
      case 'warm': {
        // version 19: with two kinds of egg waiting, the one to put in the Nursery is chosen; its steps count from the next day
        if (day < V19_START || !(inv[item] > 0) || !(v22On(day) ? inNursery(item) : isEgg(item))) return
        // version 22: a fossil goes in like an egg, and a second place can be bought
        if (egg && !(v22On(day) && inv[NURSERY_PLACE] && !egg2)) {
          // the egg in the place may hatch at the end of this very day: keep the wish, and the day's end puts this one in the place it frees
          if (v22On(day)) warmWish.push(item)
          return
        }
        inv[item]--
        if (egg) egg2 = { kind: item, have: 0, since: day }
        else egg = { kind: item, have: 0, since: day }
        return
      }
      case 'throw': {
        const w: Wild | null = wild
        const b = BALLS[item]
        if (!b || !inv[item] || !w) return
        const r = rec(w.form)
        const hp = Math.round(throwHp(item, { types: [r.t, r.t2], from: w.from, owned: Boolean(dex[w.form]?.own) }, day) * (v13On(day) && partner.held === 'wide-lens' ? 1.25 : 1))
        inv[item]--
        const took = Math.min(w.hp, hp)
        w.hp -= took
        if (today) today.hit += took
        if (w.hp <= 0) {
          const mon = catchWild(w, day, false, ballClass(item), 'ball', item)
          mon.thrown = item
          if (b.hearts) mon.fed = (mon.fed ?? 0) + b.hearts
        } else if (day === ECHO_BUG_DAY && item === 'luxury-ball') {
          // the echo bug (lib/eventkey.ts) showed these as catches: the ball comes back, once, to Collect
          echoRefunds++
          hold(`makegood:${ECHO_BUG_DAY}:${echoRefunds}`, day, 'Luxury Ball back: that catch was a display bug', 0, 0, [[item, 1]])
        }
        return
      }
      case 'repel': {
        const w: Wild | null = wild
        if (item !== 'max-repel' || !inv[item] || !w || w.caught || w.repel) return
        inv[item]--
        w.repel = REPEL_DAYS
        return
      }
      case 'revive': {
        if (item !== 'revive' || !inv[item] || v24On(day) || lg.slipped <= 0 || !leaderOf(lg.index, lg.slot)) return
        inv[item]--
        const back = Math.min(lg.slipped, lg.hp - 1)
        lg.hp -= back
        lg.slipped -= back
        return
      }
      case 'feed': {
        const hearts = BERRY_HEARTS[item] ?? 0
        if (!hearts || !inv[item]) return
        // version 14: any Pokemon you own can be fed (a party member's bond adds to every strike), and never past the last bond level
        const m = v14On(day) && u.uid ? [partner, ...queue, ...graduates].find((x) => x.uid === u.uid) : partner
        if (!m || (v14On(day) && heartsOf(m) >= HEART_CAP)) return
        inv[item]--
        // version 16: twice the hearts on a day its own kind of work was done
        // version 22: one of the six berries is 2 hearts, or 5 for the Pokemon whose favourite it is (the berry of its first type's kind of work)
        const gain = berryGain(item, m.form, day, v16On(day) && didWork(signatureOf(m.form).tag, dayHabits))
        m.fed = (m.fed ?? 0) + (v16On(day) ? Math.min(gain, HEART_CAP - heartsOf(m)) : gain)
        noteHearts(day)
        return
      }
      case 'train': {
        const tag = u.to ?? ''
        if (!isMarkTag(tag) || mastery[tag] >= MASTERY_MAX) return
        const cost = masteryCost(mastery[tag])
        if (wallet.marks[tag] < cost) return
        wallet.marks[tag] -= cost
        mastery[tag]++
        bump('mastery')
        return
      }
      case 'wish': {
        // any incense: Full Incense offers three of any type, a domain incense three of that domain's types
        const tag = item === 'full-incense' ? null : (LURES[item] ?? undefined)
        if (tag === undefined || wishFor || !inv[item] || !u.to || !wishOptions(tag).includes(u.to)) return
        inv[item]--
        wishFor = u.to
        return
      }
      case 'hold': {
        const to = u.to ?? ''
        if (to && !((v22On(day) ? to in HELD_V22 : HELD[to]) && (inv[to] || partner.held === to))) return
        if (partner.held) { inv[partner.held] = (inv[partner.held] ?? 0) + 1; delete partner.held }
        if (to) { inv[to]--; partner.held = to }
        return
      }
      case 'move': {
        const ids = [...new Set((u.to ?? '').split(',').filter((id) => tmType(id) && inv[id]))].slice(0, TM_SLOTS)
        if (ids.length) partner.moves = ids
        else delete partner.moves
        return
      }
      case 'attune': {
        if (!v23On(day)) return
        const m=[partner,...queue,...graduates].find(x=>x.uid===u.uid)
        if (!m?.megas || m.megas.length<2) return
        if (u.to==='auto') delete m.preferredMega
        else if (u.to && m.megas.includes(u.to)) m.preferredMega=u.to
        return
      }
      case 'facet': {
        // version 24: one shard set in one place of one stone. A place already filled takes nothing, so the same tap twice, or two devices, is one shard
        const at = readFacet(u.to), m = [partner, ...queue, ...graduates].find((x) => x.uid === u.uid)
        if (!v24On(day) || !at || !m || !(rec(m.form).m ?? []).includes(at.mega) || m.megas?.includes(at.mega)) return
        if (!facetTakes(at.mega, at.place, u.item) || m.facets?.[at.mega]?.[at.place] || (inv[u.item] ?? 0) < 1) return
        inv[u.item]--
        const set = [...(m.facets?.[at.mega] ?? emptyFacets())]
        set[at.place] = { kind: u.item, day }
        m.facets = { ...m.facets, [at.mega]: set }
        return
      }
      case 'unfacet': {
        // taken back whole, any time before the forging
        const at = readFacet(u.to), m = [partner, ...queue, ...graduates].find((x) => x.uid === u.uid), was = at && m?.facets?.[at.mega]?.[at.place]
        if (!v24On(day) || !at || !m || !was) return
        inv[was.kind] = (inv[was.kind] ?? 0) + 1
        const set = m.facets![at.mega].map((f, i) => (i === at.place ? null : f))
        const rest = { ...m.facets }
        if (set.some(Boolean)) rest[at.mega] = set
        else delete rest[at.mega]
        if (Object.keys(rest).length) m.facets = rest
        else delete m.facets
        return
      }
      case 'forge': {
        const m = [partner, ...queue, ...graduates].find((x) => x.uid === u.uid)
        if (!keyStone || !m || !u.to) return
        // version 22 (6.2): a fully trained Best Friend, three shards of three colours and the Forge's fee in coins
        if (v22On(day) && (!m.graduated || heartsOf(m) < HEART_CAP || wallet.coins < FORGE_COINS)) return
        const megas = rec(m.form).m ?? []
        if (!megas.includes(u.to) || m.megas?.includes(u.to)) return
        if (v13On(day)) {
          // version 13: three shards of three different colours, and the X or Y is yours
          // version 23: the stone's own recipe (core/v23.ts), a Comet fitting any place; before it, three shards of three different colours
          // version 24: a stone whose three facets are set is forged from them, and nothing more leaves the Bag. (Naming three shards at once, as the old
          // altar did, still works; whatever had been set in the stone then goes back in the Bag, so no shard is lost between the two)
          const set = v24On(day) ? m.facets?.[u.to] : undefined, built = !u.item && facetsFull(set) ? set : null
          const use = built ? [] : v23On(day) ? forgeRecipe(inv, u.item, recipeOf(u.to)) : forgeFair(inv, u.item || undefined)
          if (!use) return
          for (const id of use) inv[id]--
          if (set) {
            if (!built) for (const f of set) if (f) inv[f.kind] = (inv[f.kind] ?? 0) + 1
            const rest = { ...m.facets }
            delete rest[u.to]
            if (Object.keys(rest).length) m.facets = rest
            else delete m.facets
          }
          if (v24On(day)) m.forged = { ...m.forged, [u.to]: { day, parts: built ? [...built] : use.map((kind) => ({ kind, day })) } }
          if (v22On(day)) wallet.coins -= FORGE_COINS
        } else {
          const shard = forgeShard(megas.length, megas.indexOf(u.to), m.nature?.up, inv)
          if (!shard) return
          inv[shard] -= FORGE_COST
        }
        m.megas = [...(m.megas ?? []), u.to]
        see(u.to, day, m.shiny)
        bump('megas')
        moments.push({ kind: 'mega', day, uid: m.uid, form: u.to })
        return
      }
      case 'transfer': {
        // version 14: nobody is sold. The Box is the Professor's, and the ones he studies earn research (see 'study')
        if (v14On(day)) return
        const i = queue.findIndex((m) => m.uid === u.uid)
        if (i < 0) return
        const [gone] = queue.splice(i, 1)
        if (chosenNext === gone.uid) chosenNext = null
        const coins = SELL[rec(gone.form).r ?? 'C'] ?? SELL.C
        earn(coins, 0)
        moments.push({ kind: 'transfer', day, form: gone.form, coins })
        return
      }
      case 'claim': {
        // a reward collected by hand; one that is not waiting (or was never earned) is ignored
        if (!u.to) return
        if (held.has(u.to)) release(u.to, day, u.item === '1' ? 1 : 0)
        else claimedEarly.set(u.to, u.item === '1' ? 1 : 0)
        return
      }
      case 'boss-throw': {
        // a ball at the boss: only once it is weak enough, three in a week, and never a sure thing
        const b = boss
        // version 21: no throws. A beaten boss joins you
        if (v21On(day) || !b || b.caught || b.fled || b.throws >= THROWS || !BALLS[item] || !inv[item]) return
        const hpLeft = 1 - b.taken
        if (hpLeft > THROW_AT + 1e-9) return
        inv[item]--
        b.throws++
        const chance = catchChance(item, trainedTeam().length, cardDone(b.card, b.p), hpLeft, b.strike) + (v13On(day) && partner.held === 'zoom-lens' ? 0.05 : 0)
        if (rng(`boss-catch:${b.card.week}:${b.throws}`)() < chance) {
          const shiny = rng(`boss-shiny:${b.card.week}`)() < 1 / BOSS_SHINY
          const mon = make(b.card.species, 'catch', day, shiny)
          mon.thrown = item
          queue.push(mon)
          catches++
          see(mon.form, day, shiny)
          b.caught = true
          earn(0, BOSS_CATCH_GEMS)
          bump('bosses')
          // a catch is a catch: it counts for the week's quest and for the legendary feat like a wild one does
          weekCatch[weekOf(day)] = (weekCatch[weekOf(day)] ?? 0) + 1
          if (rec(mon.form).r === 'L') bump('legend')
          if (shiny) bump('shiny')
          moments.push({ kind: 'boss', day, week: b.card.week, form: b.card.form, level: b.card.level, what: 'catch', shiny, uid: mon.uid })
        } else {
          moments.push({ kind: 'boss', day, week: b.card.week, form: b.card.form, level: b.card.level, what: 'miss', n: b.throws })
          if (b.throws >= THROWS) b.fled = true
        }
        return
      }
      case 'team': {
        const ids = (u.to ?? '').split(',').filter((id) => (id === TEAM_HOLE && day >= TEAM_OPEN_FROM) || graduates.some((m) => m.uid === id) || (day >= TEAM_OPEN_FROM && queue.some((m) => m.uid === id)))
        teamPick = ids.filter((id, i) => id === TEAM_HOLE || ids.indexOf(id) === i).slice(0, TEAM_SIZE)
        return
      }
      case 'theme': {
        // a scene is locked by choosing it: one you own, or the Meadow (always yours). Choosing nothing lets Today follow the wild Pokemon again.
        if (!u.to || inv[u.to] || (scenesOn(day) && placeOfScene(u.to) === FREE_PLACE)) theme = u.to ?? ''
        return
      }
      case 'next': {
        // choosing who is next is free, and can be changed as often as you like
        if (queue.some((m) => m.uid === u.uid)) chosenNext = u.uid
        return
      }
      case 'show': {
        // which registered form to draw. Changes nothing but the picture
        const m = [partner, ...queue].find((x) => x.uid === u.uid)
        if (m && u.to && (u.to === 'base' || m.megas?.includes(u.to))) m.show = u.to
        return
      }
      case 'branch': {
        const m = [partner, ...queue].find((x) => x.uid === u.uid)
        if (m && u.to && (rec(m.form).e?.length ?? 0) > 1 && rec(m.form).e!.includes(u.to)) {
          m.pick = u.to
          moments.push({ kind: 'use', day, uid: m.uid, form: m.form, what: 'branch', to: u.to })
        }
        return
      }
      // ── version 13 ──
      case 'boost':
        // X items and Dire Hits are used before the day's strike, in the day itself (see the leader below)
        return
      case 'guard': {
        if (!v13On(day) || item !== 'guard-spec' || !inv[item] || guard) return
        inv[item]--
        guard = true
        return
      }
      case 'honey': {
        if (!v13On(day) || item !== 'honey' || !inv[item] || wishFor) return
        inv[item]--
        wishFor = roll(`honey:${day}:${spawns}`, 'R')
        return
      }
      case 'summon': {
        if (!v13On(day) || !LEGEND_KEYS[item] || !inv[item] || wishFor) return
        const form = summonForm(item, cn.summons ?? 0, v23On(day) ? u.to : undefined)
        if (!form || !SPECIES[form]) return
        inv[item]--
        bump('summons')
        wishFor = form
        moments.push({ kind: 'summon', day, key: item, form })
        return
      }
      case 'fossil': {
        const f = FOSSILS[item]
        if (v22On(day) || !v13On(day) || !f || !inv[item] || wallet.coins < REVIVE_COST || !SPECIES[f.species]) return
        inv[item]--
        wallet.coins -= REVIVE_COST
        const mon = make(f.species, 'fossil', day)
        queue.push(mon)
        see(mon.form, day, false)
        bump('fossils')
        moments.push({ kind: 'fossil', day, uid: mon.uid, form: mon.form, item })
        return
      }
      case 'evolve': {
        const e = EVO_ITEMS[item]
        const m = queue.find((x) => x.uid === u.uid)
        if (!v13On(day) || !e || !inv[item] || !m) return
        const into = (rec(m.form).e ?? []).find((f) => SPECIES[f] && (e.types.includes(rec(f).t) || (rec(f).t2 !== undefined && e.types.includes(rec(f).t2!))) && (!u.to || u.to === f))
        if (!into) return
        inv[item]--
        moments.push({ kind: 'itemevo', day, uid: m.uid, from: m.form, form: into, item })
        m.form = into
        m.path.push(into)
        delete m.pick
        see(into, day, m.shiny)
        earn(0, GEMS.evolve)
        bump('itemevos')
        return
      }
      case 'candy': {
        // version 14: a fully trained Pokemon takes a candy too, up to the last level
        // version 21: a candy only for the fully trained (levels are the partner's journey)
        // version 21.1: any Pokemon you own that still has a level to gain, the partner too (canCandy is the one rule, read by the screens as well)
        const m = [partner, ...queue, ...graduates].find((x) => x.uid === u.uid)
        if (item !== 'rare-candy' || !inv[item] || !m || !canCandy({ partner, queue, graduates }, m.uid, day)) return
        inv[item]--
        const to = xpForLevel(levelOf(m.xp) + 1)
        // the partner's level is its journey: it evolves, or finishes its training, on the spot
        if (m.uid === partner.uid && day >= V21_FIX) gain(Math.max(0, to - partner.xp), day)
        else m.xp = Math.max(m.xp, to)
        return
      }
      case 'vitamin': {
        const tag = VITAMINS[item]
        const m = u.uid ? [partner, ...queue, ...graduates].find((x) => x.uid === u.uid) : partner
        if (!v13On(day) || !tag || !inv[item] || !m || (m.vits?.[tag] ?? 0) >= VITAMIN_MAX) return
        inv[item]--
        m.vits = { ...(m.vits ?? {}), [tag]: (m.vits?.[tag] ?? 0) + 1 }
        bump('vitamins')
        return
      }
      case 'sell': {
        const t = TREASURE[item]
        if (v22On(day) || !v13On(day) || !t || !inv[item]) return
        const n = Math.max(1, Math.min(inv[item], Number.parseInt(u.to ?? '1', 10) || 1))
        inv[item] -= n
        // version 14: the Collector pays double for what is on today's wanted list
        const price = v14On(day) ? treasurePrice(item, day) : t[1]
        earn(price * n, 0)
        bump('sold', price * n)
        return
      }
      case 'study': {
        // version 14: who the Professor studies. 'auto' gives the desk back to the strongest in the Box
        if (!v14On(day)) return
        if (u.to === 'auto') { deskPick = null; return }
        const ids = (u.to ?? '').split(',').filter((id) => id && id !== partner.uid && [...graduates, ...queue].some((m) => m.uid === id))
        deskPick = [...new Set(ids)].slice(0, RESEARCH_SLOTS)
        return
      }
      case 'lead': {
        const i = queue.findIndex((x) => x.uid === u.uid)
        // version 14: a fully trained Pokemon can lead again, to go on to the last level
        const g = i < 0 && v14On(day) && !v22On(day) ? graduates.findIndex((x) => x.uid === u.uid && levelOf(x.xp) < MAX_LEVEL) : -1
        if (i < 0 && g < 0) return
        const [next] = i >= 0 ? queue.splice(i, 1) : graduates.splice(g, 1)
        if (partner.graduated) graduates.push(partner)
        else queue.unshift(partner)
        partner = next
        if (chosenNext === next.uid) chosenNext = null
        partner.started ??= day
        stage = emptyShare()
        moments.push({ kind: 'use', day, uid: partner.uid, form: partner.form, what: 'lead' })
        return
      }
    }
  }

  const leagueOpen = (): boolean => {
    const l = LEAGUES[lg.index]
    return !shut('gym') && Boolean(l) && (lg.lap > 0 || l.region === null || l.region <= regions)
  }

  /** The task that stood for the most of the boss's HP: its colour is the shard a kill pays. */
  const hardest = (card: BossCard): BossTask => card.tasks.reduce((a, t) => (t.share > a.share ? t : a), card.tasks[0])
  /** A boss whose week is over: it goes into the log, and if it was not caught it has left. */
  const closeBoss = (day: string) => {
    const b = boss
    if (!b) return
    bossLog.push({ week: b.card.week, form: b.card.form, level: b.card.level, taken: b.taken, killed: b.killed, caught: b.caught })
    if (!b.caught) moments.push({ kind: 'boss', day, week: b.card.week, form: b.card.form, level: b.card.level, what: 'left' })
    boss = null
  }

  /** What the strike is raised by right now. */
  /** version 21: a Mega is worth MEGA_PER_BOND per bond level of its Pokemon as partner, half that from the party */
  const megaPower = (): number => (partner.megas?.length ? MEGA_PER_BOND * bondLevel(heartsOf(partner)) : 0) + teamNow().filter((m) => m.uid !== partner.uid && m.megas?.length).reduce((n, m) => n + 0.5 * MEGA_PER_BOND * bondLevel(heartsOf(m)), 0)
  const powerOf = (v13 = false, v14 = false, v16 = false, v21 = false): Power => {
    const members = teamNow()
    const domain = {} as Power['domain']
    for (const t of TAGS) domain[t] = { held: heldBonus(partner.held, t), mastery: isMarkTag(t) ? MASTERY_STEP * mastery[t] : 0, nature: TEAM_NATURE * members.filter((m) => m.nature?.up === t).length, vitamin: v13 && isMarkTag(t) ? VITAMIN_STEP * ((partner.vits?.[t] ?? 0) + (v14 ? PARTY_VITAMIN * members.reduce((n, m) => n + (m.vits?.[t] ?? 0), 0) : 0)) : 0, sig: 0 }
    if (v16) domain.fitness.sig = SIG_POWER * sigsNow().fitness
    const bond = bondLevel(heartsOf(partner))
    return {
      // version 16: a party member's bond works through its signature instead
      team: members.reduce((sum, m) => sum + TEAM_BONUS + (v16 ? 0 : BOND_PARTY * bondLevel(heartsOf(m))) + (v13 ? TEAM_LEVEL * levelOf(m.xp) : 0), 0),
      bond: BOND_STEP * bond,
      // version 13: a forged stone is worth more the closer the two of you are
      mega: v21 ? megaPower() : partner.megas?.length ? MEGA_BONUS + (v13 ? MEGA_BOND * bond : 0) : 0,
      item: heldCommon(partner.held),
      level: v13 ? LEVEL_POWER * levelOf(partner.xp) : 0,
      domain,
    }
  }

  /** version 22: party power against a foe of this type (spec 5.3): the six, the Trainer's levels */
  const powerV22 = (foeType: string): number => partyPower([partner, ...teamNow().filter((m) => m.uid !== partner.uid)].map((m): Fighter => ({
    level: Math.min(levelOf(m.xp), 50), hearts: heartsOf(m), bond: bondLevel(heartsOf(m)), beats: beats(typesOf(m), foeType), mega: isMega(m), partner: m.uid === partner.uid, belt: m.uid === partner.uid && partner.held === 'expert-belt',
  })), trainerHearts)

  let display = partner.form
  let aura: Game['aura'] = null
  let asleep = false
  let momentum: Game['momentum'] = { days: 0, mult: 1, steps: MOMENTUM_OLD_STEPS }
  /** the partner, and its XP, as today began: what the bar showed before anything was ticked */
  let dayStart = { uid: partner.uid, xp: partner.xp }

  /** what has been done in a new adventure, as its doors count it */
  const earnedNow = (): Earned => {
    const own = 1 + queue.length + graduates.length
    return {
      caught: own - 1, company: own, trips: trips.n, favours: towns.dewfall.done, badges: badgesNow(),
      shards: SHARD_KINDS.some((s) => (inv[s] ?? 0) > 0) || keyStone ? 1 : 0, keys: quests.begun > 0 || Object.keys(LEGEND_KEYS).some((k) => (inv[k] ?? 0) > 0) ? 1 : 0,
    }
  }
  const openDoor = (id: DoorId, day: string) => {
    doors!.add(id)
    if (id === 'nursery') inv[FIRST_EGG] = (inv[FIRST_EGG] ?? 0) + 1
    if (id === 'dewfall') towns.dewfall.now ??= askFor('dewfall', 0, PLACE_IDS.filter((b) => placeOpen(b, inv, trips.reach)), day)
    moments.push({ kind: 'door', day, id })
  }
  /** the village does not wait for the morning: it opens with the first catch */
  const village = (day: string) => { if (shut('dewfall') && earnedDoor('dewfall', earnedNow())) openDoor('dewfall', day) }
  /**
   * An adventure that rested goes on as it was left: whatever counts the days since something is moved on by the days it was away, so nothing ran out,
   * left or was broken while another was played.
   */
  const wake = (away: number) => {
    const on = (d: string): string => (d ? addDays(d, away) : d)
    if (wild) wild.from = on(wild.from)
    for (const r of Object.values(runs)) r.last = on(r.last)
    for (const r of Object.values(fr)) r.last = on(r.last)
    for (const h of held.values()) h.day = on(h.day)
    if (lastEndure) lastEndure = on(lastEndure)
  }

  facts.forEach((f, i) => {
    teamDay = f.day
    // Only an explicit switch pauses timers. A gap in an older history
    // still counts as real time, including for Battle Frontier streaks.
    if (i && f.rested && f.rested > 0) wake(f.rested)
    if (doors && i > 0) { const id = nextDoor(doors, earnedNow()); if (id) openDoor(id, f.day) }
    // version 23: today's Megas are the stones on the days of the row (the seven before today); the first day of it gives the good days already on the row their stones
    if (v23On(f.day)) {
      if (!v23Begun) {
        v23Begun = true
        for (let k = Math.max(0, i - 7); k < i; k++) if (goodAt(k) && runAt(k) >= STONE_STREAK) owedStone.add(k)
        fillOwed(f.day, i - 7, i - 1)
      }
      megaNow = new Map()
      morningStone = new Map(rowStone)
      const holders = [partner, ...queue, ...graduates]
      for (let k = Math.max(0, i - 7); k < i; k++) {
        const st = rowStone.get(k)
        if (st && holders.some((m) => m.uid === st.uid && m.megas?.includes(st.form))) megaNow.set(st.uid, st.form)
      }
    } else megaNow = new Map()
    const v13 = v13On(f.day)
    const v22 = v22On(f.day)
    wallet.coinsToday = 0; wallet.gemsToday = 0; wallet.marksToday = zeroMarks(); wallet.bpToday = 0
    caughtToday = null
    fledToday = null
    slipToday = null
    dayHabits = f.habits
    sigToday = { insight: 0, charm: 0, forage: null, dream: 0 }
    const stakes = f.day >= STAKES_FROM
    for (const h of [...held.values()]) if (dayGap(h.day, f.day) >= CLAIM_AUTO) release(h.key, f.day)
    // a month-end review pays a Comet Shard, one for each made today
    for (let r = 0; r < (f.reviews ?? 0); r++) {
      bump('reviews')
      hold(`review:${cn.reviews}`, f.day, 'Month reviewed', 0, REVIEW_GEMS, [[COMET_SHARD, 1]])
      moments.push({ kind: 'review', day: f.day, n: cn.reviews })
    }

    // ── stakes: what two days ago cost, settled now ──
    // A day can still be ticked until the end of the next day, so an empty day is only
    // settled once that grace is over, and only the work still in progress pays for it.
    const gone = facts[i - 2]
    // version 13: the bond's Endure (one empty day a week), the Focus Sash, or a Guard Spec standing guard: the day costs nothing
    // in a new adventure an empty day costs nothing at all, and nothing has to be spent to make it so
    const shield = !(stakes && !fresh && gone && gone.day >= STAKES_FROM && dayGap(gone.day, f.day) === 2 && emptyDay(gone)) || !v13 ? null
      : partner.held === 'focus-sash' ? 'sash' as const
        : (f.day >= V21_FIX ? perkOn(f.day, 'endure') : hasPerk(perkLevel(f.day), 'endure')) && (!lastEndure || dayGap(lastEndure, f.day) >= endureDays()) ? 'endure' as const
          : guard ? 'guard' as const : null
    if (shield && gone) {
      if (shield === 'endure') lastEndure = f.day
      if (shield === 'guard') guard = false
      moments.push({ kind: 'endure', day: f.day, empty: gone.day, how: shield })
    } else if (stakes && !fresh && gone && gone.day >= STAKES_FROM && dayGap(gone.day, f.day) === 2 && emptyDay(gone)) {
      let leader = 0, wildBack = 0
      const lead = leaderOf(lg.index, lg.slot)
      if (lead && leagueOpen() && !v24On(f.day)) { leader = Math.min(SLIP.leader, lg.max - lg.hp); lg.hp += leader; lg.slipped += leader } // version 24: nothing wears a leader, so there is nothing to win back
      const w: Wild | null = wild
      if (w && !w.caught) { wildBack = Math.min(v22 ? SLIP_WILD_TICKS : SLIP.wild, w.max - w.hp); w.hp += wildBack }
      // only into the level being worked on: a level reached, an evolution and a graduation stay
      const floor = levelOf(partner.xp) <= 1 ? 0 : xpForLevel(levelOf(partner.xp))
      const xpLost = Math.floor((partner.xp - floor) * SLIP.xp)
      partner.xp -= xpLost
      slipToday = { empty: gone.day, leader, wild: wildBack, xp: xpLost }
      moments.push({ kind: 'slip', day: f.day, ...slipToday })
    }
    dayStart = { uid: partner.uid, xp: partner.xp }

    const pillarTotal = f.habits.filter((h) => h.pillar).length
    const doneAll = f.habits.filter((h) => h.pillar && (h.frac >= 1 || h.done))
    // version 15: Sleep alone does not make a day. With no other pillar done, the day has none (a night's rest still pays its XP)
    const pillars = v15On(f.day) && !doneAll.some((h) => h.tag !== 'sleep') ? 0 : doneAll.length
    const needed = Math.min(PILLARS_FOR_A_DAY, pillarTotal)
    const counts = needed > 0 && pillars >= needed
    // a perfect day is everything you can still do today: last night's measured sleep pays XP, but cannot spoil it
    const yours = f.habits.filter((h) => !h.measured)
    const done = yours.filter((h) => h.done).length
    const total = yours.length
    const perfect = total > 0 && done === total
    const ticked = total > 0 ? done / total : 0
    // version 21: the day's tier, from the effortful pillars done (Sleep is a bonus on a day of work, chores the floor)
    const v21 = v21On(f.day)
    const effort = f.habits.filter((h) => h.pillar && EFFORT_TAGS.includes(h.tag))
    const effortDone = effort.filter((h) => h.done || h.frac >= 1)
    const E = effortDone.length
    const chores = yours.filter((h) => !h.pillar)
    const choreShare = chores.length ? chores.filter((h) => h.done).length / chores.length : 0
    // version 22: the tier is the pillars done, a good night one of them beside an effort pillar (spec section 2)
    const p22 = v22 ? pillarsOf(f.habits) : null
    const tier = v22 ? tierOf(f.habits) : !v21 || E === 0 ? 0 : E === effort.length && choreShare >= MAX_DAY_CHORES ? 4 : Math.min(3, E)
    const sleepBonus = v21 && E > 0 && f.habits.some((h) => h.tag === 'sleep' && h.measured === true && h.done)
    // the neglect bounty: a pillar done after two or more idle days pays its own XP and counter more (from the Trainer's 40 hearts)
    const bounty: Partial<Record<Tag, number>> = {}
    // version 22: no neglect bounty, no comeback: a pillar pays the same whenever it is done
    if (v21 && !v22 && perkOn(f.day, 'bounty')) for (const h of effortDone) { const last = lastDone[h.tag]; const m = bountyMult(last === undefined ? i : i - last - 1); if (m > 1) bounty[h.tag] = m }
    for (const h of effortDone) lastDone[h.tag] = i
    dayTier = { v21, tier, effort: E, pillars: p22 ? p22.done.length : E, first: v21 && E > 0, sleepBonus, bounty }

    // momentum looks back, so the multiplier is known the moment the day starts
    const back = days.slice(Math.max(0, i - MOMENTUM_WINDOW), i)
    const mDays = back.filter((d) => d.counts).length
    // version 21's first day: nothing that was under way jumps. Momentum starts at the step nearest the old multiplier, and the Lab's
    // points are scaled to the flat rank so the dial keeps its fill (23 of 500 is 69 of 1,500)
    if (v21 && !v21Begun) {
      v21Begun = true
      const old = momentumMult(mDays)
      slide = MOMENTUM_STEPS.reduce((best, x, k) => (Math.abs(x - old) < Math.abs(MOMENTUM_STEPS[best] - old) ? k : best), 0)
      research.points = Math.round((research.points * RANK_V21) / researchCost(research.rank))
    }
    // version 21: momentum slides: a day of MOMENTUM_PILLARS effortful pillars up a step, any other day down one, but for one free day a week
    // version 21.1: the seven days again, the top step at six of them (what the Life OS card draws; RULES-V21.md, the fixes)
    const windowOn = f.day >= V21_FIX
    const ladder = v23On(f.day)
    const mult = ladder ? momentumLadder(mDays) : windowOn ? momentumWindow(mDays) : v21 ? MOMENTUM_STEPS[slide] : momentumMult(mDays)
    momentum = { days: mDays, mult, steps: windowOn ? MOMENTUM_WINDOW_STEPS : v21 ? null : MOMENTUM_OLD_STEPS, ...(ladder ? { ladder: MOMENTUM_LADDER } : {}) }
    if (v21 && !windowOn) {
      if (E >= MOMENTUM_PILLARS) slide = Math.min(MOMENTUM_STEPS.length - 1, slide + 1)
      else if (restWeek !== weekOf(f.day)) restWeek = weekOf(f.day)
      else slide = Math.max(0, slide - 1)
    }

    // version 22's first day: nothing earned is lost. The kit pieces held are the Gym track's pips, and every other pillar's marks turn into pips (one for three, at most six); the marks are then spent
    if (v22 && !v22Begun) {
      v22Begun = true
      for (const piece of Object.keys(GEAR_FOR)) if ((inv[piece] ?? 0) > 0) { tracks.fitness.kit.add(GEAR_FOR[piece]); inv[piece] = 0 }
      for (const t of MARK_TAGS) { if (t !== 'fitness') tracks[t].pips = Math.min(TRACK_LEN - 1, Math.floor(wallet.marks[t] / 3)); wallet.marks[t] = 0 }
      // everything the game no longer has is paid back: a Great Ball for a ball, a Tamato Berry for a berry, its price for the rest (the partner's held item too)
      const back = (id: string, n: number) => { const c = convertV22(id, n); wallet.coins += c.coins; wallet.gems += c.gems; for (const [i, k] of c.items) inv[i] = (inv[i] ?? 0) + k }
      if (partner.held && !(partner.held in HELD_V22)) { const h = partner.held; delete partner.held; back(h, 1) }
      for (const id of Object.keys(inv)) { const n = inv[id]; if (!n || keptV22(id)) continue; delete inv[id]; back(id, n) }
      for (const m of [partner, ...queue, ...graduates]) delete m.moves
      // Battle Points are gone: two gems each. The Lab starts its points again (the rank is kept); the Trainer's levels begin where the hearts already are
      wallet.gems += wallet.bp * 2; wallet.bp = 0
      // the Lab keeps its rank and its share of the way to the next one (904 of 1,500 is 60% of a rank, whatever a rank now costs)
      research.points = Math.round((research.points / RANK_V21) * labCost(research.rank))
      trainerLevelsGiven = trainerLevelV22(trainerHearts)
      // the wild Pokemon in front of you keeps the same share of its HP, now counted in ticks
      if (wild && !wild.caught) { const left = wild.hp / wild.max; wild.max = WILD_TICKS[wild.rarity]; wild.hp = Math.max(1, Math.round(wild.max * left)) }
    }

    // dozing: nothing at all on the last two days, and nothing yet today
    const dry = days.length >= SLEEP_AFTER && days.slice(-SLEEP_AFTER).every((d) => d.pillars === 0)
    if (v22) {
      // version 22 (6.1): a work day is one heart for the partner (two with a Soothe Bell); berries, a Trail Egg and a duplicate are the rest
      if (E > 0) { partner.together = (partner.together ?? 0) + 1; if (partner.held === 'soothe-bell') heartsTo(partner, 1, f.day) }
    } else if (v21) {
      // version 21: the partner's hearts are the tier's, the first pillar's, and a good night's (the day together is one of them)
      if (E > 0) {
        partner.together = (partner.together ?? 0) + 1
        heartsTo(partner, DAY_HEARTS[tier] + FIRST_PILLAR.hearts + (sleepBonus ? SLEEP_BONUS.hearts : 0) + (partner.held === 'shell-bell' ? 1 : 0) - 1, f.day)
      }
    } else {
      if (pillars > 0) partner.together = (partner.together ?? 0) + 1
      // version 13: a heart for every pillar done as partner, not one a day (the days together are still counted on their own), and one more with a Shell Bell
      if (v13 && pillars > 0) partner.fed = (partner.fed ?? 0) + (pillars - 1) + (partner.held === 'shell-bell' ? 1 : 0)
    }
    // version 16: a party member grows closer on a day that counts and did its own kind of work
    if (v16On(f.day) && !v22 && pillars > 0) for (const m of teamNow()) if (m.uid !== partner.uid && heartsOf(m) < HEART_CAP && didWork(signatureOf(m.form).tag, f.habits)) m.fed = (m.fed ?? 0) + 1
    noteHearts(f.day)
    asleep = dry && pillars === 0

    // version 16: the signatures as they stand today; Flow pays routine habits more
    const sigs = v16On(f.day) && !v22 ? sigsNow() : null
    const flow = sigs ? SIG_FLOW * sigs.routine : 0
    const base = f.habits.reduce((s, h) => s + h.worth * h.frac * (h.tag === 'routine' ? 1 + flow : 1) * (h.pillar ? (bounty[h.tag] ?? 1) : 1), 0)
    const full = f.habits.reduce((s, h) => s + h.worth, 0)
    // version 13: best friends (bond level 4) earn a tenth more. From version 16 the five perks are the trainer's
    const bondNow = perkLevel(f.day)
    const technique = chosen(f,days.at(-1))
    if (technique?.charge) {
      const {monday,shard,moves} = weeklyMoves(days,f.day)
      if (!moves.has(technique.move) && moves.size===MOVES.length-1) {
        hold('moves:'+monday, f.day, 'All three moves', 0, 0, [[shard,1]])
      }
    }
    const xp = (technique?.move === 'focus' ? technique.amount : 0) + Math.round(base * mult * (v21 && !v22 ? DAY_XP_MULT[tier] : 1) * (v13 && perkOn(f.day, 'friends') ? FRIENDS_XP + STAR_FRIENDS * perkRank.friends : 1))
    let mine = raised.get(partner.uid)
    if (!mine) raised.set(partner.uid, (mine = emptyShare()))
    for (const h of f.habits) {
      stage[h.tag].got += h.worth * h.frac
      stage[h.tag].max += h.worth
      mine[h.tag].got += h.worth * h.frac
      mine[h.tag].max += h.worth
    }
    // the field notes: each domain in its own unit
    if (f.habits.some((h) => h.tag === 'code' && h.pillar && h.frac >= 1)) notes.codeDays++
    if (f.habits.some((h) => h.tag === 'arbor' && h.frac >= 1)) notes.arborDays++
    if (f.habits.some((h) => h.tag === 'guitar' && h.frac >= 1)) notes.guitarDays++
    notes.workouts += f.marks?.workouts ?? 0
    notes.records += f.marks?.records ?? 0
    notes.clean += f.marks?.clean ?? 0
    notes.owned += f.marks?.owned ?? 0
    // Strong: each routine in the split drops its own piece of gear; one of all seven turns into a Red Shard
    for (const routine of f.marks?.gear ?? []) {
      const piece = GEAR[routine]
      if (!piece) continue
      if (v22) { if (tracks.fitness.kit.has(routine)) continue; tracks.fitness.kit.add(routine) } // a routine already done on this track adds no pip
      else inv[piece] = (inv[piece] ?? 0) + 1
      moments.push({ kind: 'gear', day: f.day, item: piece })
    }
    while (!v22 && GEAR_ITEMS.every((g) => (inv[g] ?? 0) > 0)) {
      for (const g of GEAR_ITEMS) inv[g]--
      bump('sets')
      earn(0, GEMS.kit)
      // every third full set is a Red Shard; the others pay Iron, so a set is never nothing
      const shard = cn.sets % KIT_SHARD_EVERY === 0
      if (shard) inv['red-shard'] = (inv['red-shard'] ?? 0) + 1
      else { wallet.marks.fitness += KIT_IRON; wallet.marksToday.fitness += KIT_IRON }
      moments.push({ kind: 'kit', day: f.day, n: cn.sets, shard })
    }
    if (typeof f.body?.steps === 'number') {
      notes.steps += Math.max(0, Math.min(STEPS_GOAL, f.body.steps))
      notes.stepDays++
    }
    // each domain's own unit-day pays one mark, and counts toward feats and runs
    const did = (t: Tag): boolean => f.habits.some((h) => h.tag === t && (h.frac >= 1 || h.done))
    const unit: Record<MarkTag, boolean> = {
      code: did('code'), fitness: did('fitness') || (f.marks?.workouts ?? 0) > 0, guitar: did('guitar'), arbor: did('arbor'),
      sleep: v21 ? sleepBonus : f.habits.some((h) => h.tag === 'sleep' && h.measured === true && h.done),
    }
    for (const t of MARK_TAGS) {
      if (!unit[t]) continue
      bump(`days:${t}`)
      runDay(t, f.day)
      const n = bounty[t] ?? 1
      if (!v22) { wallet.marks[t] += n; wallet.marksToday[t] += n }
    }
    // version 22: a pillar's track. The Gym's pips are the routines of Strong's split done (above); every other pillar's pip is a day done (Sleep: a good night on a work day).
    // Seven pips is a prize in Collect, its shard or its egg, and the track starts again (Sleep has no shard: its egg).
    if (v22) for (const t of MARK_TAGS) {
      const tr = tracks[t]
      if (t === 'fitness') tr.pips = tr.kit.size
      else if (unit[t]) tr.pips++
      if (tr.pips < TRACK_LEN) continue
      tr.pips = 0; tr.kit.clear(); tr.n++
      bump('tracks')
      const prize = trackPrize(t)
      const title = `${t === 'fitness' ? 'Gym' : t === 'code' ? 'Code' : t === 'arbor' ? 'Arbor' : t === 'guitar' ? 'Guitar' : 'Sleep'} track ${tr.n}`
      if (Array.isArray(prize)) holdChoice(`track:${t}:${tr.n}`, f.day, title, prize)
      else hold(`track:${t}:${tr.n}`, f.day, title, prize.coins, prize.gems, prize.items)
      moments.push({ kind: 'track', day: f.day, tag: t, n: tr.n })
    }
    if (counts) runDay('work', f.day)
    if (pillarTotal > 0 && pillars >= Math.min(3, pillarTotal)) runDay('work3', f.day)
    const extra = (t: MarkTag, n: number) => { if (v22) return; wallet.marks[t] += n; wallet.marksToday[t] += n }
    extra('fitness', MARK_RECORD * (f.marks?.records ?? 0))
    // a day of 10,000 steps pays an Iron mark of its own, whatever else the day was
    if (typeof f.body?.steps === 'number' && f.body.steps >= STEPS_GOAL) { extra('fitness', 1); bump('walk') }
    extra('guitar', MARK_OWNED * (f.marks?.owned ?? 0))
    // a deep night (90 or more) pays a second Bell
    if (unit.sleep && (f.body?.sleepScore ?? 0) >= SLEEP_DEEP) extra('sleep', 1)
    // 90 minutes or more of deep sleep pays a Bell of its own, whatever the score
    if (f.day >= DEEP_SLEEP_FROM && typeof f.body?.sleepScore === 'number' && (f.body.deepMin ?? 0) >= DEEP_SLEEP_MIN && (!v21 || sleepBonus)) { extra('sleep', 1); bump('deep') }

    const share = full > 0 ? base / full : 0
    const ball = ballFor(ticked)
    const amulet = (v22 ? partner.held === 'amulet-coin' : inv['amulet-coin']) ? AMULET_MULT : 1
    // coins for showing up: the best bar the day's ticks reached
    const pay = v21 ? (tier > 0 ? DAY_COINS[tier] : (CHORE_COINS.find((c) => choreShare >= c.share)?.coins ?? 0)) : [...DAILY_PAY].reverse().find((t) => ticked >= t.share)?.coins ?? 0
    // two days running at the streak bar adds a little on top
    const prevDay = days[days.length - 1]
    const streak = !v21 && pay > 0 && ticked >= PAY_STREAK.share && prevDay && prevDay.ticked >= PAY_STREAK.share ? PAY_STREAK.coins : 0
    hold(`pay:${f.day}`, f.day, streak ? 'Showing up, again' : 'Showing up', Math.round((pay + streak) * amulet), 0)
    if (v21 && !v22 && E > 0) earn(0, DAY_GEMS[tier] + FIRST_PILLAR.gems)
    const result: DayResult = { day: f.day, base: Math.round(base), mult, xp, pillars, pillarTotal, done, total, counts, perfect, share, ticked, ball, hit: 0, strike: 0, pay }
    if (technique) result.technique = technique
    if (v23On(f.day) && !shut('dewfall') && (f.body?.waterMl !== undefined || f.body?.foodLogged !== undefined)) {
      result.garden = { waterMl:f.body.waterMl, meal:f.body.foodLogged===1 }
    }
    days.push(result)
    if (f.care && v24On(f.day)) {
      // contests (contest.ts): each part looked after is a day toward its ribbons, and a day with all of it is a heart for the partner
      for (const c of caredFor(f.care)) bump(contestKey(c))
      if (wellKept(f.care) && heartsOf(partner) < HEART_CAP) { partner.fed = (partner.fed ?? 0) + 1; result.groomed = partner.form; noteHearts(f.day) }
    }
    if (v24On(f.day)) {
      // what was left overnight is kept up to TRIP_BANK; a day's own trips are never cut
      trips.bank = Math.min(TRIP_BANK, trips.begun ? Math.max(0, trips.bank) : TRIP_WELCOME)
      wind.bank = trips.begun ? Math.max(0, Math.min(WIND_BANK, wind.bank)) : WIND_WELCOME
      // what the night left. It asks nothing of how you slept; a good night only adds to it
      if (trips.begun) {
        const reach = PLACE_IDS.filter((b) => placeOpen(b, inv, trips.reach))
        night = nightFind(f.day, reach.flatMap((place) => placeFolk(place).filter((id) => (SPECIES[id].g ?? 9) <= regions && !dex[id]).map((form) => ({ form, place }))), f.body?.sleepScore ?? null)
        if (night.form) see(night.form, f.day, false, false)
        if (night.item) inv[night.item] = (inv[night.item] ?? 0) + (night.n ?? 1)
        if (night.kind === 'coins') earn(night.n ?? 0, 0)
        if (night.well) inv[night.well] = (inv[night.well] ?? 0) + 1
      }
      for (const id of TOWN_IDS) if (!townShut(doors, id)) towns[id].now ??= askFor(id, towns[id].done, PLACE_IDS.filter((b) => placeOpen(b, inv, trips.reach)), f.day)
      trips.begun = true
      trips.from = tripsOf(f)
      trips.bank += sumTrips(trips.from)
      wind.days = wind.days.filter((d) => d > addDays(f.day, -7))
      wind.today = windOf(f, wind.days.length)
      if (wind.today) { wind.days.push(f.day); wind.bank += wind.today }
    }
    // version 22: every pillar done drops a berry of its own kind (the Pokemon that like it best take it for 5 hearts); chores at three-quarters drop Tamato
    if (v22 && p22) {
      const drops = [...p22.effort.map((t) => BERRY_OF[t]), ...(p22.sleep ? [BERRY_OF.sleep] : []), ...(choreShare >= MAX_DAY_CHORES ? [BERRY_OF.routine] : [])]
      for (const b of drops) inv[b] = (inv[b] ?? 0) + 1
      if (drops.length) result.berries = drops
    }

    // ── how much: the partner's XP ──
    gain(xp, f.day)
    if (v13 && xp > 0) {
      // bond level 5: everyone in the party still being raised gets a share; an Exp. Share held gives the next one up a fifth
      // version 14: everyone below the last level, the fully trained as well, and never past it
      const v14d = v14On(f.day)
      if (perkOn(f.day, 'share')) for (const m of teamNow()) if ((v14d ? levelOf(m.xp) < MAX_LEVEL : !m.graduated) && m.uid !== partner.uid) m.xp = v14d ? Math.min(xpForLevel(MAX_LEVEL), m.xp + Math.round(xp * (SHARE_XP + STAR_SHARE * perkRank.share))) : m.xp + Math.round(xp * SHARE_XP)
      if (partner.held === 'exp-share' && !v21) {
        const next = (chosenNext && queue.find((m) => m.uid === chosenNext)) || queue[0]
        if (next) next.xp += Math.round(xp * 0.2)
      }
    }
    // version 14: on a day with a pillar the Professor studies whoever is on the desk; each rank takes HP off every wild Pokemon to come, and pays
    research.today = 0
    research.counts = (v21 ? E > 0 : pillars > 0) ? 'pillar' : doneAll.some((h) => h.tag === 'sleep') ? 'sleep' : 'none'
    const study = () => {
      if (v22) {
        // version 22 (5.4): a day's research is the pillars done times (the base and the Lab's strength); every rank pays, and there is no last one
        research.today = p22!.done.length > 0 && !shut('lab') ? Math.round(p22!.done.length * (LAB_BASE + labStrength())) : 0
        research.points += research.today
        while (research.points >= labCost(research.rank)) {
          research.points -= labCost(research.rank)
          research.rank++
          const r = labReward(research.rank)
          const key = `research:${research.rank}`, title = `Research rank ${research.rank}`
          if (r.choice) { holdChoice(key, f.day, title, r.choice); hold(`${key}:more`, f.day, title, 0, 0, r.items) } else hold(key, f.day, title, r.coins, 0, r.items)
          moments.push({ kind: 'research', day: f.day, rank: research.rank })
        }
        return
      }
      if (!(v14On(f.day) && (v21 ? E > 0 : pillars > 0))) return
      // version 15: the party studies too, at a share of a desk place, so research runs before there is anyone to spare for the desk
      // version 21: the day's tier decides it, the first pillar adds, the desk adds by rarity and a good night a share more
      research.today = v21 ? Math.round((DAY_RESEARCH[tier] + FIRST_PILLAR.research) * (1 + deskBonus()) * (sleepBonus ? 1 + SLEEP_BONUS.research : 1)) : studyOf(deskNow()) + (v15On(f.day) ? partyStudy() : 0)
      // version 16: Insight studies on a code day
      if (sigs && didWork('code', f.habits)) { sigToday.insight = Math.round(SIG_INSIGHT * sigs.code); research.today += sigToday.insight }
      research.points += research.today
      while (research.points >= rankCost(f.day)) {
        research.points -= rankCost(f.day)
        research.rank++
        const r = v21 ? researchRewardV21(research.rank) : researchReward(research.rank)
        hold(`research:${research.rank}`, f.day, `Research rank ${research.rank}`, r.coins ?? 0, r.gems ?? 0, r.items)
        moments.push({ kind: 'research', day: f.day, rank: research.rank })
      }
    }
    // version 20: the day's study waits for the day's own actions (below), so a desk set today counts today
    if (f.day < V20_START) study()

    // ── how many: the wild Pokemon ──
    // stakes: one that has stayed its days is gone by morning, and the next one stands in its place
    // (in a new adventure it waits out the days you did nothing)
    if (fresh && i > 0 && emptyDay(facts[i - 1])) quietStay++
    if (stakes && wild && !wild.caught && dayGap(wild.from, f.day) >= WILD_STAY[wild.rarity] + (wild.repel ?? 0) + quietStay) {
      moments.push({ kind: 'flee', day: f.day, form: wild.form, rarity: wild.rarity })
      fledToday = wild.form
      bump('fled')
      wild = null
    }
    if (!wild) {
      spawns++
      const want = spawns % LEGENDARY_EVERY_WILD === 0 ? 'L' : 'any'
      // incense: the one that was chosen turns up
      const form = wishFor ?? roll(`wild:${f.day}`, want)
      wishFor = null
      const rarity = (rec(form).r ?? 'C') as Rarity
      // version 14: what the Professor has learnt takes some of its HP off before it is met
      // version 22: a fixed HP in ticks by rarity; nothing the Lab has learnt takes any off
      const wildHp = v22 ? WILD_TICKS[rarity] : Math.round(WILD_HP[rarity] * (v14On(f.day) ? 1 - researchCut(research.rank) : 1))
      wild = { form, rarity, hp: wildHp, max: wildHp, from: f.day, shiny: false, caught: false }
      quietStay = 0
      see(form, f.day, false, false)
      moments.push({ kind: 'appear', day: f.day, form, rarity })
    }
    const w: Wild = wild
    // version 16: Charm takes more off on a guitar day
    const charm = !v22 && sigs && didWork('guitar', f.habits) ? Math.round(SIG_CHARM * sigs.guitar) : 0
    // version 22: every habit ticked takes one HP off, and a perfect day catches it
    result.hit = v22 ? (perfect ? w.hp : Math.min(w.hp, done)) : perfect ? w.hp : Math.min(w.hp, Math.round(wildHit(ticked, BALL_MULT[ball]) * (v13 && partner.held === 'quick-claw' ? 1.25 : 1)) + charm)
    if (!perfect && charm > 0) sigToday.charm = Math.min(charm, result.hit)
    if (technique?.move === 'pursuit') {
      const extra = Math.min(w.hp - result.hit, technique.amount)
      technique.amount = extra
      result.hit += extra
    }
    w.hp -= result.hit
    if (w.hp <= 0) {
      const shiny = perfect ? rng(`shiny:${f.day}`)() < 1 / SHINY_ODDS : rng(`shiny-worn:${f.day}`)() < 1 / ((v22 ? partner.held === 'lucky-egg' : inv['lucky-egg']) ? SHINY_ODDS_WORN / 2 : SHINY_ODDS_WORN)
      catchWild(w, f.day, shiny, ball, perfect ? 'perfect' : 'worn') // the next one appears tomorrow morning
    }
    if (perfect) { perfectDays++; earn(0, GEMS.perfect) }

    // ── what kind: the gym leader ──
    // version 13: every league beaten, so the Rematch begins: Kanto again, one rank up
    if (v13 && lg.index >= LEAGUES.length) {
      lg.lap++
      lg.index = 0
      lg.slot = 0
      lg.slipped = 0
      freshLeader(f.day)
      moments.push({ kind: 'lap', day: f.day, lap: lg.lap })
    }
    // version 13: today's X items and Dire Hits, used before the day's work
    const boost: Partial<Record<Tag, number>> = {}
    let critAdd = 0
    if (v13) for (const u of f.uses ?? []) {
      if (u.what !== 'boost' || !inv[u.item]) continue
      const b = BOOST[u.item]
      if (b) { inv[u.item]--; boost[b.tag] = Math.max(boost[b.tag] ?? 0, b.add) }
      else if (DIRE_HIT[u.item]) { inv[u.item]--; critAdd = Math.max(critAdd, DIRE_HIT[u.item]) }
    }
    if (Object.keys(boost).length) result.boost = boost
    const megaDay = !v21 && !partner.megas?.length && mDays >= MOMENTUM_WINDOW && pillarTotal > 0 && pillars === pillarTotal
    const leader = leaderOf(lg.index, lg.slot)
    if (technique?.move === 'rush' && v24On(f.day)) {
      // version 24: no day's work reaches a leader. Rush trains the three behind the partner instead, a third of it each
      const each = Math.round(technique.amount / RUSH_TEAM)
      technique.amount = teamNow().filter((m) => m.uid !== partner.uid).slice(0, RUSH_TEAM).reduce((n, m) => n + teach(m, each, 1), 0)
    } else if (technique?.move === 'rush' && (!leader || !leagueOpen())) technique.amount = 0
    if (leader && leagueOpen()) {
      const weak = weakDomains(leader.type)
      const edge = beats(typesOf(partner), leader.type)
      // the team, the bond, a Mega, the held item, mastery and natures are all added, then applied once (see Power)
      const pw = powerOf(v13, v14On(f.day), v16On(f.day), v21)
      // version 13: the partner's level, a Mega for the day, and an Expert Belt against a leader its type beats
      const common = pw.team + pw.bond + pw.mega + pw.item + pw.level + (v13 && megaDay ? MEGA_DAY : 0) + (v13 && edge && partner.held === 'expert-belt' ? 0.2 : 0) + (partner.held && PLATES[partner.held]?.type === leader.type ? PLATE_BONUS : 0)
      let strike = 0
      // version 22: each pillar done hits for 100 (150 where the leader is weak), times the party's power; the tier multiplies it below. No chores, no X items, no criticals.
      if (v22) strike = leaderHit(p22!.done, weak, powerV22(leader.type))
      else for (const h of f.habits) {
        // version 21: on a day with no effortful pillar the night does not hit (Sleep is a bonus on a day of work)
        if (v21 && E === 0 && h.tag === 'sleep') continue
        const d = pw.domain[h.tag]
        strike += h.worth * h.frac * (weak.includes(h.tag) ? WEAK_MULT : 1) * (edge ? ADVANTAGE_MULT : 1) * (1 + common + d.held + d.mastery + d.nature + d.vitamin + d.sig + (boost[h.tag] ?? 0))
      }
      if (v13 && strike > 0) {
        // a critical hit: the bond's Focus (level 3), the Scope Lens, and today's Dire Hit
        const chance = v22 ? 0 : (perkOn(f.day, 'focus') ? CRIT_BASE + STAR_FOCUS * perkRank.focus : 0) + (partner.held === 'scope-lens' ? 0.1 : 0) + critAdd
        if (chance > 0 && rng(`crit:${f.day}`)() < chance) { strike *= CRIT_MULT; result.crit = true; bump('crits') }
        // a perfect day Dynamaxes the partner; one with a Gigantamax form hits harder still
        if (v21) {
          // version 21: the tier multiplies the strike; a Max day is the Dynamax (a G-Max form only changes the picture)
          strike *= DAY_HIT_MULT[tier]
          if (tier === 4) { result.max = rec(partner.form).gm ? 'gigantamax' : 'dynamax'; bump('dynamax') }
        } else if (perfect) {
          const g = Boolean(rec(partner.form).gm)
          strike *= g ? GIGANTAMAX : DYNAMAX
          result.max = g ? 'gigantamax' : 'dynamax'
          bump('dynamax')
        }
      }
      if (technique?.move === 'rush' && !v24On(f.day)) {
        technique.amount = Math.min(Math.max(0, lg.hp - Math.round(strike)), technique.amount)
        strike += technique.amount
      }
      // version 24: they fall in a battle, never to the day's work, which trains you instead
      if (!v24On(f.day)) {
        result.strike = Math.min(lg.hp, Math.round(strike))
        lg.hp -= result.strike
        if (lg.hp <= 0) leaderFalls(f.day)
      }
    }

    // ── the week, the season, quests ──
    const wk = weekOf(f.day)
    weekXp[wk] = (weekXp[wk] ?? 0) + Math.round(base)
    if (counts) weekDays[wk] = (weekDays[wk] ?? 0) + 1
    // the season: every SEASON_STEP XP of the month's work is a step, and the step hands something over
    const ym = f.day.slice(0, 7)
    monthXp[ym] = (monthXp[ym] ?? 0) + Math.round(base)
    while (!v22 && (monthStep[ym] ?? 0) < Math.floor(monthXp[ym] / SEASON_STEP)) { // version 22: the level milestones are the ladder
      const step = (monthStep[ym] = (monthStep[ym] ?? 0) + 1)
      const r = seasonReward(step)
      hold(`season:${ym}:${step}`, f.day, `Season step ${step}`, r.coins ?? 0, r.gems ?? 0, r.item ? [[r.item, 1]] : [])
      moments.push({ kind: 'season', day: f.day, step, coins: r.coins ?? 0, gems: r.gems ?? 0, item: r.item ?? '' })
    }

    // ── the weekly boss: the card's work, taken off its HP ──
    if (boss && (!f.boss || f.boss.card.week !== boss.card.week)) closeBoss(f.day)
    if (f.boss && !boss && !bossWeeks.has(f.boss.card.week)) {
      const card = f.boss.card
      bossWeeks.add(card.week)
      boss = { card, from: f.day, taken: 0, dealt: 0, work: 0, p: card.tasks.map(() => 0), throws: 0, killed: false, caught: false, fled: false, paid: new Set(), done: new Set(), strike: 0, common: 0 }
      see(card.form, f.day, false, false)
      moments.push({ kind: 'boss', day: f.day, week: card.week, form: card.form, level: card.level, what: 'appear' })
    }
    if (boss && f.boss) {
      const b: BossRun = boss
      const members = [partner, ...teamNow()]
      const party: Member[] = members.map((m) => ({ level: levelOf(m.xp), rarity: rec(m.base).r ?? 'C', mega: isMega(m) }))
      const pw = powerOf()
      const type = rec(b.card.form).t
      const edges = members.filter((m) => beats(typesOf(m), type)).length
      // version 21: the card is its HP. Power (a Mega by bond, a type edge, the Rocky Helmet) multiplies the work, and a Max day's counts more
      b.strike = v21 ? 1 : strikeOf(party, b.card)
      b.common = v22 ? powerV22(type) * BOSS_POWER + (partner.held === 'rocky-helmet' ? 0.1 : 0) : v21 ? megaPower() + BOSS_EDGE_V21 * edges + (partner.held === 'rocky-helmet' ? 0.2 : 0) : pw.team + pw.bond + pw.mega + pw.item + TYPE_EDGE * edges + (v13 && partner.held === 'rocky-helmet' ? 0.2 : 0)
      const work = cardWork(b.card, f.boss.p)
      const moved = work - b.work
      if (v21 && !b.caught) {
        // a Max day's progress counts more: on every task, or (MAX_DAY_BOSS.effortOnly) on the effortful ones only
        const boosted = tier === 4 ? b.card.tasks.reduce((n, t, k) => n + (MAX_DAY_BOSS.effortOnly && !EFFORT_TASKS.includes(t.kind) ? 0 : t.share * Math.max(0, Math.min(1, f.boss!.p[k] ?? 0) - Math.min(1, b.p[k] ?? 0))), 0) : 0
        b.dealt = Math.max(0, b.dealt + (moved + boosted * (MAX_DAY_BOSS.mult - 1)) * (1 + b.common))
        b.taken = Math.min(1, b.dealt)
      } else if (!v21 && !b.caught && !b.fled) {
        // progress takes HP (and work undone gives it back); a day with none lets it heal
        if (Math.abs(moved) > 1e-9) b.dealt += b.strike * (1 + b.common) * moved
        else if (f.day > b.from && !b.killed) b.dealt -= BOSS_HEAL
        b.dealt = Math.max(0, b.dealt)
        // the last of its HP only falls once every task is done; what was dealt past the cap still counts then
        b.taken = Math.min(cardDone(b.card, f.boss.p) ? 1 : KILL_CAP, b.dealt)
      }
      b.work = work
      b.p = f.boss.p
      // a finished task pays in its own kind
      b.card.tasks.forEach((t, k) => {
        if ((b.p[k] ?? 0) < 1 || b.done.has(k)) return
        b.done.add(k)
        const tag = BOSS_TAG[t.kind]
        // version 22: there are no marks; a finished task pays coins, whatever its kind
        if (isMarkTag(tag) && !v22) { wallet.marks[tag] += BOSS_TASK_MARKS; wallet.marksToday[tag] += BOSS_TASK_MARKS }
        else hold(`boss:${b.card.week}:task${k}`, f.day, 'Boss task done', BOSS_TASK_COINS, 0)
      })
      ;(v21 ? BOSS_MILESTONES_V21 : BOSS_MILESTONES).forEach((m, k) => {
        if (b.taken + 1e-9 < m.at || b.paid.has(k)) return
        b.paid.add(k)
        hold(`boss:${b.card.week}:${Math.round(m.at * 100)}`, f.day, `Boss at ${Math.round((1 - m.at) * 100)}% HP`, m.coins ?? 0, m.gems ?? 0, m.items ?? [])
      })
      if (v21 && b.taken >= 1 - 1e-9 && !b.killed) {
        // version 21: beaten, it joins you (or, a second of a line already yours, gives that one hearts), with gems and its shard
        b.killed = true
        b.caught = true
        const shard = isMarkTag(BOSS_TAG[hardest(b.card).kind]) ? MARKS[BOSS_TAG[hardest(b.card).kind] as MarkTag].shard : undefined
        hold(`boss:${b.card.week}:kill`, f.day, 'Boss beaten', 0, BOSS_WIN_GEMS_V21, shard && !v22 ? [[shard, 1]] : [])
        const shiny = rng(`boss-shiny:${b.card.week}`)() < 1 / BOSS_SHINY
        const mon = make(b.card.species, 'catch', f.day, shiny)
        // version 22 (13 Nov 2026, the owner's word): a beaten boss joins as the form it was fought as, at level 1: a Gengar, not a Gastly. Its line is still its base
        // (rarity, stages, the twin rule), so it has nothing to evolve into, is fully trained at the line's level, and forges its Mega like any Gengar. A Mega boss joins as the form it is a Mega of.
        if (v22) { const own = b.card.mega ? (rec(b.card.form).f ?? b.card.species) : b.card.form; mon.form = own; mon.path = [own] }
        const twin = twinOf(mon, f.day)
        if (!twin) queue.push(mon)
        catches++
        see(mon.form, f.day, shiny)
        bump('bosskills'); bump('bosses')
        weekCatch[weekOf(f.day)] = (weekCatch[weekOf(f.day)] ?? 0) + 1
        if (rec(mon.form).r === 'L') bump('legend')
        if (shiny) bump('shiny')
        moments.push({ kind: 'boss', day: f.day, week: b.card.week, form: b.card.form, level: b.card.level, what: 'kill' })
        moments.push({ kind: 'boss', day: f.day, week: b.card.week, form: b.card.form, level: b.card.level, what: 'catch', shiny, uid: twin ? twin.uid : mon.uid })
      }
      if (!v21 && b.taken >= 1 - 1e-9 && !b.killed) {
        b.killed = true
        const shard = isMarkTag(BOSS_TAG[hardest(b.card).kind]) ? MARKS[BOSS_TAG[hardest(b.card).kind] as MarkTag].shard : undefined
        hold(`boss:${b.card.week}:kill`, f.day, 'Boss beaten', 0, BOSS_KILL_GEMS, [...(shard ? [[shard, 1] as [string, number]] : []), ['rare-egg', 1] as [string, number]])
        bump('bosskills')
        moments.push({ kind: 'boss', day: f.day, week: b.card.week, form: b.card.form, level: b.card.level, what: 'kill' })
      }
    }

    /** the week's quests, paid as soon as they are met: before the day's own actions as well as after, so what was won this evening can be collected this evening */
    const payQuests = () => {
      if (v22) return // version 22: the boss card is the week's quest
      const met: Record<string, boolean> = { 'five-days': (weekDays[wk] ?? 0) >= WEEK_DAYS, catch: (weekCatch[wk] ?? 0) >= 1 }
      for (const q of WEEKLY_QUESTS) {
        if (!met[q.id] || paid.has(`${wk}:${q.id}`)) continue
        paid.add(`${wk}:${q.id}`)
        const coins = Math.round((q.coins ?? 0) * amulet)
        hold(`quest:${wk}:${q.id}`, f.day, q.name, coins, q.gems ?? 0)
        moments.push({ kind: 'quest', day: f.day, id: q.id, name: q.name, coins, gems: q.gems ?? 0 })
      }
    }
    // ── version 13: Pickup, and the Battle Frontier ──
    if (v13 && (v22 ? p22!.effort.length > 0 : pillars > 0) && perkOn(f.day, 'pickup')) {
      const chance = v22 ? Math.min(0.9, (0.3 + 0.05 * trainerLevelV22(trainerHearts)) * (partner.held === 'lucky-punch' ? 2 : 1)) : Math.min(0.95, (PICKUP_BASE + PICKUP_STEP * (bondNow - 1) + STAR_PICKUP * perkRank.pickup) * (partner.held === 'lucky-punch' ? 2 : 1))
      if (rng(`pickup:${f.day}`)() < chance) {
        const tier = Math.min(PICKUP_TIERS, Math.floor(lg.index / 2) + lg.lap)
        const found = v22 ? pickupFindV22(`pickup-item:${f.day}`, tier) : pickupFind(`pickup-item:${f.day}`, tier)
        // version 22 (9.3): a find is coins, or something that is used as it is
        if (found === 'coins') { earn(PICKUP_COINS[tier], 0); result.find = 'coin' } else { inv[found] = (inv[found] ?? 0) + 1; result.find = found }
        bump('pickups')
        moments.push({ kind: 'pickup', day: f.day, item: result.find ?? found, form: partner.form })
      }
    }
    // version 16: Forage finds a berry on an Arbor morning; Dream gives the party hearts after a good night
    if (sigs) {
      if (sigs.arbor > 0 && didWork('arbor', f.habits) && rng(`forage:${f.day}`)() < Math.min(0.9, SIG_FORAGE * sigs.arbor)) {
        const berry = rng(`forage-berry:${f.day}`)() < 0.7 ? 'oran-berry' : 'sitrus-berry'
        inv[berry] = (inv[berry] ?? 0) + 1
        sigToday.forage = berry
        moments.push({ kind: 'forage', day: f.day, item: berry })
      }
      if (sigs.sleep > 0 && didWork('sleep', f.habits)) {
        const who = [partner, ...teamNow().filter((m) => m.uid !== partner.uid)].filter((m) => heartsOf(m) < HEART_CAP).slice(0, dreamHearts(sigs.sleep))
        for (const m of who) m.fed = (m.fed ?? 0) + 1
        if (who.length) { sigToday.dream = who.length; moments.push({ kind: 'dream', day: f.day, n: who.length }) }
      }
      noteHearts(f.day)
    }
    if (v13 && !shut('frontier')) {
      const won: Record<string, boolean> = { tower: counts, code: unit.code, fitness: unit.fitness, guitar: unit.guitar, arbor: unit.arbor, sleep: unit.sleep, perfect: v22 ? tier === 4 : perfect }
      for (const fac of FACILITIES) {
        if (!won[fac.win]) continue
        const r = fr[fac.id]
        r.cur = fac.gap === 0 || (r.last && dayGap(r.last, f.day) <= fac.gap) ? r.cur + 1 : 1
        r.last = f.day
        r.wins++
        r.best = Math.max(r.best, r.cur)
        bpEarn(bpFor(r.cur, fac.gap === 0))
        const reach = fac.gap === 0 ? r.wins : r.cur
        if (reach >= fac.silver && !r.silver) {
          r.silver = f.day
          bpEarn(SILVER_BP)
          hold(`symbol:${fac.id}:silver`, f.day, `${fac.name}: Silver Symbol`, 0, SILVER_GEMS, [[fac.silverItem, 1]])
          bump('symbols')
          moments.push({ kind: 'symbol', day: f.day, facility: fac.id, tier: 'silver' })
        }
        if (reach >= fac.gold && !r.gold) {
          r.gold = f.day
          bpEarn(GOLD_BP)
          hold(`symbol:${fac.id}:gold`, f.day, `${fac.name}: Gold Symbol`, 0, GOLD_GEMS, [[fac.goldKey, 1]])
          bump('golds')
          moments.push({ kind: 'symbol', day: f.day, facility: fac.id, tier: 'gold' })
        }
      }
    }

    // an egg: one kept warm at a time. Before version 19 only the Mystery Egg existed and went in at once; now a lone kind goes in at once,
    // and with two kinds waiting the player chooses (`warm`). An egg put in today does not count today's steps.
    const v19day = f.day >= V19_START
    // version 22 (7): a fossil goes in the Nursery like an egg, and a second place can be bought. A lone kind waiting goes in at once; with two kinds the player chooses (`warm`).
    const nurseryIds = v22 ? NURSERY_IDS : EGG_IDS
    const loneKind = (): string | null => {
      const waiting = nurseryIds.filter((k) => (inv[k] ?? 0) > 0)
      return v19day ? (waiting.length === 1 ? waiting[0] : null) : (inv['rare-egg'] ? 'rare-egg' : null)
    }
    const stepsToday = (): number => Math.max(0, v19day ? (f.body?.steps ?? 0) : Math.min(STEPS_GOAL, f.body?.steps ?? 0))
    /** one place: fill it, or count today's steps, or hatch what is in it (an egg put in today does not count today's steps) */
    const tendNursery = (slot: typeof egg): typeof egg => {
      if (!slot) { const lone = loneKind(); if (!lone) return null; inv[lone]--; return { kind: lone, have: 0, since: f.day } }
      if (slot.since !== f.day) { slot.today = stepsToday(); slot.have += slot.today }
      if (slot.have < eggNeed(slot.kind, slot.since, oldCharm(f.day))) return slot
      const fossil = FOSSILS[slot.kind]
      if (fossil) {
        // version 22: walking brings a fossil back to life
        const mon = make(fossil.species, 'fossil', f.day)
        queue.push(mon)
        see(mon.form, f.day, false)
        bump('fossils')
        moments.push({ kind: 'fossil', day: f.day, uid: mon.uid, form: mon.form, item: slot.kind })
        return null
      }
      bump('hatched')
      const kind = EGG_KINDS[slot.kind] ?? EGG_KINDS['rare-egg']
      const want = kind.want === 'mix' ? (rng(`${slot.kind}:rarity:${f.day}`)() < WORK_EGG_RARE ? 'R' : 'U') : kind.want
      const mon = make(roll(slot.kind === 'rare-egg' ? `rare-egg:${f.day}` : `${slot.kind}:${f.day}`, want, kind.work ?? null), 'egg', f.day)
      if (kind.hearts && v19day) mon.fed = (mon.fed ?? 0) + kind.hearts
      const twin = twinOf(mon, f.day)
      if (!twin) queue.push(mon)
      see(mon.form, f.day, false)
      moments.push({ kind: 'hatch', day: f.day, uid: mon.uid, form: mon.form, egg: slot.kind, ...(twin ? { dupe: twin.uid } : {}) })
      return null
    }
    // hatch first: a place that today's steps already finish hatches now, before the day's actions, so they can reach the Pokemon that hatched
    const finishes = (slot: typeof egg): boolean => Boolean(slot && slot.since !== f.day && slot.have + stepsToday() >= eggNeed(slot.kind, slot.since, oldCharm(f.day)))
    let early1 = false, early2 = false
    if (hatchFirstOn(f.day)) {
      if (finishes(egg)) { egg = tendNursery(egg); early1 = true }
      if (v22 && inv[NURSERY_PLACE] && finishes(egg2)) { egg2 = tendNursery(egg2); early2 = true }
    }

    payQuests()
    evalFeats(f.day)
    for (const u of f.uses ?? []) {
      if (u.what === 'technique') continue
      if (u.what === 'trip') { if (v24On(f.day)) { goTrip(u.to, f.day); village(f.day); payQuests(); evalFeats(f.day) } continue }
      // Only the first valid choice survives a replay or a second device.
      if (u.what === 'harvest') {
        const garden=result.garden
        if (!garden || !(Number(garden.waterMl)>0) || garden.berry || !u.to || !Object.values(BERRY_OF).includes(u.to)) continue
        garden.berry=u.to
        inv[u.to]=(inv[u.to]??0)+1
        continue
      }
      if (u.what === 'picnic') {
        const garden=result.garden
        if (!garden?.meal || garden.picnic) continue
        const guest=[partner,...queue,...graduates].find(m=>m.uid===u.uid)
        if (!guest) continue
        const hearts=Math.min(2, Math.max(0,HEART_CAP-heartsOf(guest)))
        if(!hearts) continue
        guest.fed=(guest.fed??0)+hearts
        garden.picnic={form:guest.form,hearts}
        noteHearts(f.day)
        continue
      }
      if (u.what === 'maxcast') {
        if (!v23On(f.day) || tier!==4 || result.maxPrize || u.uid!==partner.uid) continue
        const prize = maxChoices(partner.form).find(p=>p.name===u.to)
        if (!prize) continue
        result.maxPrize = prize
        hold('maxcast:'+f.day, f.day, prize.name, prize.coins, 0, [[prize.item,prize.count]])
        continue
      }
      if (u.what === 'exhibition') {
        if (!v23On(f.day) || !u.to) continue
        const {monday,moves} = weeklyMoves(days,f.day)
        if (moves.size!==MOVES.length || days.slice(-7).some(d=>d.day>=monday && d.frontierKey)) continue
        if (!FACILITIES.some(fac=>prizes({id:fac.id,...fr[fac.id]}).includes(u.to!))) continue
        result.frontierKey=u.to
        hold('exhibition:'+monday, f.day, 'Frontier exhibition', 0, 0, [[u.to,1]])
        continue
      }
      spend(u, f.day)
      payQuests()
      evalFeats(f.day)
    }
    // version 23: a good day that has made the streak takes the next free stone for the row it will be on tomorrow (a stone forged today fills the oldest day still owed one)
    if (v23On(f.day)) {
      if (counts && runAt(i) >= STONE_STREAK) owedStone.add(i)
      fillOwed(f.day, i - 6, i)
    }
    if (f.day >= V20_START) study()
    // version 21.1: whoever leads at the end of the day's actions evolves today if its level is already there (a Rare Candy given in the Box, then led)
    if (f.day >= V21_FIX) gain(0, f.day)

    // version 19: walking finds a Trail Egg for every TRAIL_EGG_STEPS steps, all of them (the egg's own count is not cut any more); it waits in Collect
    const reading = typeof f.body?.steps === 'number' ? Math.max(0, f.body.steps) : null
    if (reading !== null) stepLog.push(reading)
    if (reading !== null && f.day >= V19_START) {
      walked += reading
      while (walked >= TRAIL_EGG_STEPS * (trailFound + 1)) { trailFound++; hold(`trail:${trailFound}`, f.day, 'The trail left an egg', 0, 0, [['trail-egg', 1]]) }
    }
    if (!early1) egg = tendNursery(egg)
    if (v22 && inv[NURSERY_PLACE] && !early2) egg2 = tendNursery(egg2)
    if (!egg && egg2) { egg = egg2; egg2 = null }
    // version 22: what was asked for while the Nursery was full goes into the place the day's hatch has just freed (its steps count from tomorrow)
    for (const k of warmWish) {
      if (!(inv[k] > 0)) continue
      const slot = { kind: k, have: 0, since: f.day }
      if (!egg) { inv[k]--; egg = slot } else if (v22 && inv[NURSERY_PLACE] && !egg2) { inv[k]--; egg2 = slot }
    }
    warmWish = []

    payQuests()
    // feats last, so everything the day did is counted
    evalFeats(f.day)

    // temporary forms, for whoever is the partner at the end of the day
    display = partner.form
    aura = null
    const r = rec(partner.form)
    const show = (form: string, what: 'mega' | 'gmax') => {
      display = form
      if (!dex[form]) moments.push({ kind: 'form', day: f.day, uid: partner.uid, form, what })
      see(form, f.day, partner.shiny)
    }
    if (v23On(f.day)) {
      // version 23: drawn as its Mega while its stone is on the row, unless the plain form was asked for
      const mf = megaNow.get(partner.uid)
      if (mf && partner.show !== 'base') { aura = 'mega'; show(mf, 'mega') }
    } else if (partner.megas?.length) {
      // registered for good: drawn every day, unless the plain form was asked for
      if (partner.show !== 'base') {
        aura = 'mega'
        show(partner.show && partner.megas.includes(partner.show) ? partner.show : partner.megas[0], 'mega')
      }
    } else if (megaDay) {
      // full momentum and every pillar done today: Mega on its own, for the day
      aura = 'mega'
      if (r.m?.length) {
        // X for a week led by the gym, Y for one led by code or guitar
        const week = emptyShare()
        for (const d of facts.slice(Math.max(0, i - MOMENTUM_WINDOW), i))
          for (const h of d.habits) { week[h.tag].got += h.worth * h.frac; week[h.tag].max += h.worth }
        const fit = ratio(week, 'fitness') >= Math.max(ratio(week, 'code'), ratio(week, 'guitar'))
        show(r.m.length > 1 && !fit ? r.m[1] : r.m[0], 'mega')
      }
    }
    if (v21 ? tier === 4 : perfect) {
      aura = 'gmax'
      if (r.gm) show(r.gm, 'gmax')
    }
  })

  const last = days[days.length - 1]
  /** version 21: each effortful pillar on the last day's list, as its Life OS tile shows it (core/rules.ts EFFORT_TAGS; GAME_REDESIGN.md section 11) */
  const tilesNow = (): Game['tiles'] => {
    const out: Game['tiles'] = {}
    if (!last || !v21On(last.day)) return out
    const lastFacts = facts[facts.length - 1]
    const anyMega = [partner, ...queue, ...graduates].some((m) => m.megas?.length)
    for (const t of ['code', 'fitness', 'arbor', 'guitar'] as const) {
      if (!lastFacts.habits.some((h) => h.pillar && h.tag === t)) continue
      if (v22On(last.day)) {
        // version 22: the tile is the pillar's track (seven pips); a full one waits in Collect as a choice
        const aim = aims[t] ?? (anyMega ? 'egg' : 'shard')
        const waiting = [...held.keys()].some((k) => k.startsWith(`track:${t}:`))
        out[t] = { iconId: aim === 'egg' || !MARKS[t].shard ? workEgg(t) : MARKS[t].shard!, fill: waiting ? 1 : tracks[t].pips / TRACK_LEN, ready: waiting, bountyActive: false, bounty: 1 }
        continue
      }
      const aim = aims[t] ?? (anyMega ? 'egg' : 'shard')
      const iconId = aim === 'egg' || !MARKS[t].shard ? workEgg(t) : MARKS[t].shard!
      const doneToday = lastDone[t] === facts.length - 1
      const idle = lastDone[t] === undefined ? facts.length : facts.length - 1 - (lastDone[t] as number) - 1
      const m = !doneToday && perkOn(last.day, 'bounty') ? bountyMult(idle) : 1
      out[t] = { iconId, fill: Math.min(1, wallet.marks[t] / COUNTER_V21), ready: wallet.marks[t] >= COUNTER_V21, bountyActive: m > 1, bounty: m }
    }
    return out
  }
  /** This week's boss as the screens show it: only while the last day is still inside its week. */
  const bossView = (): BossView | null => {
    const b = boss
    if (!b || !last || weekOf(last.day) !== b.card.week) return null
    const max = b.card.level * BOSS_HP_PER_LEVEL
    const hpLeft = Math.max(0, 1 - b.taken)
    return {
      week: b.card.week, species: b.card.species, form: b.card.form, rarity: b.card.rarity, mega: b.card.mega, level: b.card.level,
      max, hp: Math.round(hpLeft * max), taken: b.taken, hpLeft, strike: b.strike, common: b.common,
      tasks: b.card.tasks.map((t, k) => ({ ...t, p: b.p[k] ?? 0 })), allDone: cardDone(b.card, b.p),
      daysLeft: Math.max(0, 6 - dayGap(b.card.week, last.day)),
      throws: b.throws, throwsLeft: Math.max(0, THROWS - b.throws),
      // version 21: no throws (a beaten boss joins you)
      canThrow: !v21On(last.day) && !b.caught && !b.fled && b.throws < THROWS && hpLeft <= THROW_AT + 1e-9,
      trained: trainedTeam().length, killed: b.killed, caught: b.caught, fled: b.fled,
    }
  }
  // the quests as they stand today
  const lastFacts = facts[facts.length - 1]
  const wkNow = last ? weekOf(last.day) : ''
  const progress: Record<string, [number, number]> = { 'five-days': [weekDays[wkNow] ?? 0, WEEK_DAYS], catch: [weekCatch[wkNow] ?? 0, 1] }
  const quest = (key: string) => (q: (typeof WEEKLY_QUESTS)[number]): Quest => ({
    id: q.id, name: q.name, coins: q.coins ?? 0, gems: q.gems ?? 0, done: paid.has(`${key}:${q.id}`),
    have: Math.min(progress[q.id][0], progress[q.id][1]), need: progress[q.id][1],
  })
  const team = teamNow()
  const leaderNow = leaderOf(lg.index, lg.slot)
  // a pillar the game takes for a chore: its domain was never set
  const warnings = (lastFacts?.habits ?? [])
    .filter((h) => h.pillar && h.tag === 'routine')
    .map((h) => `${h.name ?? h.id} is a pillar with no domain, so it counts as a chore for the gym leaders, branching and natures. Set its domain in Life OS.`)
  let shown: Wild | null = caughtToday ?? wild
  if (last && last.day >= STAKES_FROM) {
    const sw = shown as Wild | null
    if (sw && !sw.caught) shown = { ...sw, leavesIn: Math.max(0, WILD_STAY[sw.rarity] + (sw.repel ?? 0) - 1 - dayGap(sw.from, last.day)) }
  }

  const level = levelOf(partner.xp)
  const stages = stagesOf(partner)
  const evo = evolveAt(stages, rec(partner.form).s)
  const canEvolve = evo !== null && Boolean(rec(partner.form).e?.length)
  const floor = level <= 1 ? 0 : xpForLevel(level)
  // today's share of the bar: from where the partner stood this morning, but never below this level's floor
  const before = dayStart.uid === partner.uid ? dayStart.xp : 0

  // which way a branching partner is leaning, so the choice its habits are making can be seen
  const pr = rec(partner.form)
  let lean: Game['lean'] = []
  if (canEvolve && pr.bt && (pr.e?.length ?? 0) > 1) {
    const scores = branchScores(partner).map((s) => Math.max(0, s))
    const sum = scores.reduce((a, b) => a + b, 0)
    lean = pr.e!.map((form, k) => ({ form, tag: pr.bt![k], pct: Math.round(sum > 0 ? (scores[k] / sum) * 100 : 100 / pr.e!.length) }))
    if (partner.pick) lean = lean.map((x) => ({ ...x, pct: x.form === partner.pick ? 100 : 0 }))
    lean.sort((a, b) => b.pct - a.pct)
  }

  const bondLvl = bondLevel((partner.together ?? 0) + (partner.fed ?? 0))
  // version 23: the Momentum row (the seven days before today, oldest first), today's ring, and who is a Mega today
  const lastIdx = days.length - 1
  const row: RowDay[] = Array.from({ length: 7 }, (_, n) => {
    const k = lastIdx - 7 + n
    const d = k >= 0 ? days[k] : undefined
    return { day: d?.day ?? '', counts: Boolean(d?.counts), stone: (d && morningStone.get(k)) || null }
  })
  const ring = ((): Game['ring'] => {
    const stone = rowStone.get(lastIdx) ?? null
    let next: RowStone | null = null
    if (last && v23On(last.day) && !stone) {
      let before = 0
      for (let k = Math.max(0, lastIdx - 6); k < lastIdx; k++) if (goodAt(k)) before++
      if (before + 1 >= STONE_STREAK) next = freeStone(last.day, lastIdx - 6, lastIdx)
    }
    return { counts: Boolean(days[lastIdx]?.counts), stone, next }
  })()
  const megasToday: RowStone[] = last && v23On(last.day)
    ? [...megaNow].map(([uid, form]) => ({ uid, form }))
    : [partner, ...queue, ...graduates].filter((m, k, all) => m.megas?.length && all.findIndex((x) => x.uid === m.uid) === k).map((m) => ({ uid: m.uid, form: (m.megas as string[])[0] }))
  return {
    partner,
    level,
    into: partner.xp - floor,
    intoBeforeToday: Math.min(partner.xp, Math.max(floor, before)) - floor,
    need: xpForLevel(level + 1) - floor,
    next: canEvolve ? { level: evo as number, what: 'evolve' } : partner.graduated ? { level: MAX_LEVEL, what: 'master' } : { level: graduateAt(stages), what: 'graduate' },
    lean,
    display,
    aura,
    asleep,
    queue,
    nextUp: (chosenNext && queue.some((m) => m.uid === chosenNext) ? chosenNext : queue[0]?.uid) ?? null,
    graduates,
    dex,
    days,
    today: last ?? { day: '', base: 0, mult: 1, xp: 0, pillars: 0, pillarTotal: 0, done: 0, total: 0, counts: false, perfect: false, share: 0, ticked: 0, ball: 'poke', hit: 0, strike: 0, pay: 0 },
    momentum,
    perfectDays,
    regions,
    league: {
      index: lg.index, slot: lg.slot, hp: !leaderNow ? 0 : last && v24On(last.day) ? lg.max : lg.hp, max: lg.max,
      weak: leaderNow && !(last && v24On(last.day)) ? weakDomains(leaderNow.type) : [],
      edge: leaderNow ? beats(typesOf(partner), leaderNow.type) : false,
      waiting: Boolean(leaderNow) && !leagueOpen(),
      beaten: lg.beaten,
      slipped: last && v24On(last.day) ? 0 : lg.slipped,
      lap: lg.lap,
      fight: Boolean(last && v24On(last.day)),
      ...(last && v24On(last.day) ? { level: gymLevel(lg.index, lg.slot, lg.lap) } : {}),
      n: gymNumber({ league: Math.min(lg.index, LEAGUES.length - 1), slot: lg.slot, lap: lg.lap, tries: lg.tries }),
      tries: lg.tries,
    },
    hall,
    wallet,
    held: [...held.values()].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)),
    inv,
    theme,
    team,
    teamSlots: teamSlotsNow(),
    power: powerOf(Boolean(last && v13On(last.day)), Boolean(last && v14On(last.day)), Boolean(last && v16On(last.day)), Boolean(last && v21On(last.day))),
    quests: last ? { weekly: WEEKLY_QUESTS.map(quest(wkNow)) } : { weekly: [] },
    season: (() => {
      const ym = last ? last.day.slice(0, 7) : ''
      const xp = monthXp[ym] ?? 0, step = monthStep[ym] ?? 0
      return { month: ym, step, into: xp - step * SEASON_STEP, need: SEASON_STEP, next: seasonReward(step + 1) }
    })(),
    egg: egg ? (() => {
      const e = egg as { kind: string; since: string; today?: number; have: number }
      const need = eggNeed(e.kind, e.since, oldCharm(last?.day ?? e.since))
      const recent = stepLog.slice(-14)
      return { kind: e.kind, since: e.since, today: e.today ?? 0, have: Math.min(e.have, need), need, pace: recent.length ? Math.round(recent.reduce((n, x) => n + x, 0) / recent.length) : 0 }
    })() : null,
    trail: { walked, every: TRAIL_EGG_STEPS, found: trailFound },
    wish: { options: Object.fromEntries(['full-incense', ...Object.keys(LURES)].map((id) => [id, wishOptions(id === 'full-incense' ? null : LURES[id])])), chosen: wishFor },
    sleep: (() => {
      const h = lastFacts?.habits.find((x) => x.id === SLEEP_HABIT && x.tag === 'sleep')
      return { band: facts.some((f) => f.habits.some((x) => x.measured) || typeof f.body?.sleepScore === 'number'), state: h?.measured ? 'measured' as const : h?.selfReported ? 'self' as const : 'off' as const, score: typeof lastFacts?.body?.sleepScore === 'number' ? lastFacts.body.sleepScore : null, xp: h ? Math.round(h.worth * h.frac) : 0 }
    })(),
    mart: last && v22On(last.day) ? { deals: [], bought: [], standing: MART_V22 } : { deals: last ? martDeals(last.day, dealsFor(inv)) : [], bought: last ? [...sold].filter((k) => k.startsWith(last.day + ':')).map((k) => k.slice(11)) : [], standing: STANDING },
    mastery: { ...mastery },
    bond: { level: bondLvl, mult: 1 + BOND_STEP * bondLvl },
    runs: Object.fromEntries(Object.entries(runs).map(([k, r]) => [k, { cur: last && dayGap(r.last, last.day) <= 2 ? r.cur : 0, best: r.best }])),
    counters: cn,
    feats,
    keyStone,
    fled: fledToday,
    slip: slipToday,
    boss: bossView(),
    bossLog,
    // version 13: the boss comes once the party is six, whoever stands in it; the fully trained still make a throw more likely
    bossParty: 1 + (last && v13On(last.day) ? teamNow().length : trainedTeam().length),
    bossTrained: trainedTeam().length,
    notes,
    warnings,
    stats: statsOf(facts),
    moments,
    wild: shown,
    frontier: FACILITIES.map((x) => {
      const r = fr[x.id]
      const alive = x.gap === 0 || (last && r.last && dayGap(r.last, last.day) <= x.gap)
      return { id: x.id, cur: alive ? r.cur : 0, best: r.best, wins: r.wins, silver: r.silver, gold: r.gold }
    }),
    guard,
    endure: { ready: !lastEndure || !last || dayGap(lastEndure, last.day) >= endureDays(), from: lastEndure ? addDays(lastEndure, endureDays()) : null },
    v13: Boolean(last && v13On(last.day)),
    v14: Boolean(last && v14On(last.day)),
    research: { rank: research.rank, points: research.points, need: last && v22On(last.day) ? labCost(research.rank) : last && v21On(last.day) ? RANK_V21 : researchCost(research.rank), desk: last && v22On(last.day) ? [] : deskNow(), chosen: deskPick !== null, perDay: studyOf(deskNow()) + (last && v15On(last.day) ? partyStudy() : 0), today: research.today, cut: last && v22On(last.day) ? 0 : researchCut(research.rank), counts: research.counts, parts: { desk: studyOf(deskNow()), party: last && v15On(last.day) ? partyStudy() : 0, insight: last && v16On(last.day) ? Math.round(SIG_INSIGHT * sigsNow().code) : 0 } },
    v16: Boolean(last && v16On(last.day)),
    trainer: { hearts: trainerHearts, level: last && v22On(last.day) ? trainerLevelV22(trainerHearts) : trainerLevel(trainerHearts), next: last && v22On(last.day) ? (trainerLevelV22(trainerHearts) + 1) * TRAINER_HEARTS : TRAINER_LEVELS.find((n) => trainerHearts < n) ?? null, stars: starsGiven, nextStar: nextStarAt(trainerHearts), ranks: { ...perkRank } },
    sigs: sigsNow(),
    sigToday,
    worked: Object.fromEntries(TAGS.map((t) => [t, didWork(t, lastFacts?.habits ?? [])])) as Record<Tag, boolean>,
    shelved: lastFacts?.live ? MARK_TAGS.filter((t) => !lastFacts.live!.includes(t)) : [],
    tier: dayTier,
    v22: Boolean(last && v22On(last.day)),
    ...(last && v22On(last.day) ? {moveCharge:chargeOf(facts[facts.length-1])} : {}),
    v23: Boolean(last && v23On(last.day)),
    scenes: Boolean(last && scenesOn(last.day)),
    row,
    ring,
    trips: {
      arena, trials, doors: doors && doorsOf(doors, earnedNow()),
      on: Boolean(last && v24On(last.day)), bank: Math.max(0, trips.bank), n: trips.n, from: trips.from, at: trips.at, reach: trips.reach, wind: { bank: Math.max(0, wind.bank), today: wind.today, week: wind.days.length }, open: PLACE_IDS.filter((b) => placeOpen(b, inv, trips.reach)),
      best: Math.max(...[partner, ...queue, ...graduates].map((m) => levelOf(m.xp))), badges: badgesNow(),
      edges: edgesOf(facts[facts.length - 1]), log: trips.log, quests, towns, night, done: placesDone, raid: last && weekOfRaid(last.day) !== raid.week ? { ...raid, week: weekOfRaid(last.day), stars: 0, tries: 0 } : raid,
    },
    megas: megasToday,
    presets: presets.map((p) => ({ ...p, uids: p.uids.filter((id) => uids.has(id)) })),
    ...(Object.keys(story.done).length ? { story } : {}),
    ...(room ? { room: settleRoom(room, { moments, dex, notes, days, mons: [partner, ...queue, ...graduates], trips: { log: trips.log, quests, done: placesDone, towns } }, facts) } : {}),
    partyPower: powerV22(leaderNow?.type ?? ''),
    lab: { strength: labStrength(), members: labMembers().length, rank: research.rank, points: research.points, need: labCost(research.rank), today: research.today, next: [1, 2, 3].map((k) => labReward(research.rank + k).title) },
    egg2: egg2 ? (() => {
      const e = egg2 as { kind: string; since: string; today?: number; have: number }
      const need = eggNeed(e.kind, e.since, oldCharm(last?.day ?? e.since))
      return { kind: e.kind, since: e.since, today: e.today ?? 0, have: Math.min(e.have, need), need, pace: 0 }
    })() : null,
    tracks: Object.fromEntries(MARK_TAGS.map((t) => [t, { pips: tracks[t].pips, of: TRACK_LEN, ready: [...held.keys()].some((k) => k.startsWith(`track:${t}:`)), n: tracks[t].n, kit: [...tracks[t].kit] }])) as Game['tracks'],
    tiles: tilesNow(),
  }
}

/** The trainer's own six numbers, from what was actually done and measured over the last STAT_DAYS days. */
export function statsOf(facts: DayFacts[]): Stats {
  const recent = facts.slice(-STAT_DAYS)
  const share = (tag: Tag): number | null => {
    let got = 0, max = 0
    for (const d of recent) for (const h of d.habits) if (h.tag === tag) { got += h.worth * h.frac; max += h.worth }
    return max > 0 ? Math.round((got / max) * 100) : null
  }
  const mean = (xs: number[]): number | null => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
  const recovery = recent.flatMap((d) => (typeof d.body?.recovery === 'number' ? [d.body.recovery] : []))
  // HP is the average of the nights the band measured; a night it did not is left out, not counted as nothing
  const nights = recent.flatMap((d) => (typeof d.body?.sleepScore === 'number' ? [d.body.sleepScore] : []))
  const steps = recent.flatMap((d) => (typeof d.body?.steps === 'number' ? [Math.min(100, (d.body.steps / STEPS_GOAL) * 100)] : []))
  return {
    hp: nights.length ? mean(nights) : share('sleep'),
    atk: share('fitness'),
    // recovery once the band reports it; the morning mobility block stands in until then
    def: recovery.length ? mean(recovery) : share('arbor'),
    spa: share('code'),
    spd: share('guitar'),
    spe: mean(steps),
  }
}

/** Where a sprite lives under the Pokedex site: animated when there is one, a still otherwise. */
export function spritePath(form: string, shiny = false): string {
  const still = SPECIES[form]?.st === 1
  return `/sprites/${still ? 'static' : 'ani'}${shiny ? '-shiny' : ''}/${form}.${still ? 'png' : 'gif'}`
}

const HOME_OF: Record<string, string> = { Alola: 'Alolan', Galar: 'Galarian', Hisui: 'Hisuian', Paldea: 'Paldean' }
/** What a form is called, as a player says it: "Mega Charizard X", "Alolan Raichu". */
export const nameOf = (form: string): string => {
  const n = SPECIES[form]?.n ?? form, m = SPECIES[form] && /^(.+)-(Mega|Gmax|Alola|Galar|Hisui|Paldea)(?:-([XYZ]))?$/.exec(n)
  return m ? `${m[2] === 'Mega' ? 'Mega' : m[2] === 'Gmax' ? 'Gigantamax' : HOME_OF[m[2]]} ${m[1]}${m[3] ? ` ${m[3]}` : ''}` : n
}
