// A battle (version 24), as a pure function: a setup and a list of choices always give the same fight.
//
// The screen steps through it choice by choice; the ledger keeps only the setup and the choices; the fold runs them again and pays for what
// really happened. So the screen never grants anything, a battle can be picked up where it was left, and two devices agree.
//
// What makes a turn a choice: you see what the foe is about to do. A heavy hit is coming? Protect, and it is left open. A type you resist?
// Switch. Nothing dangerous? Set up, or throw. And a wild Pokemon has a patience: it leaves when its turns run out.
import { rng } from './economy.ts'
import { baseOf } from './basestats.ts'
import { SPECIES } from './species.ts'
import { effect } from './types.ts'
import { answers, ASKS, JUDGE_TURNS, marks, type Ask, type Judged, type Mood } from './halls.ts'
import { BELT, HELMET, PUNCH, STONE_DEF } from './gear.ts'
import { MOVE_LIST, kitOf, type MoveRec, type Status } from './moves.ts'
import { GIANT_HP_UP, GIANT_TURNS, GMAX_LINGER, GMAX_MEND, gmaxName, maxMove, RAID_HP, RAID_TURNS, SPLASH, WALL_TAKES, WALLS } from './dynamax.ts'

export type Edge = 'gym' | 'steps' | 'code' | 'arbor' | 'guitar' | 'sleep'
/** What today's work gives every battle today. Each changes a choice; none wins a fight by itself. */
export const EDGES: Record<Edge, { name: string; icon: string; text: string }> = {
  gym: { name: 'Strength', icon: 'muscle-band', text: 'Every heavy move has one more use.' },
  steps: { name: 'Long walk', icon: 'float-stone', text: 'Wild Pokemon stay two turns longer.' },
  code: { name: 'Insight', icon: 'scope-lens', text: 'You see which move the foe has planned.' },
  arbor: { name: 'Agility', icon: 'quick-claw', text: 'Your first switch costs no turn.' },
  guitar: { name: 'Timing', icon: 'metronome', text: 'Your moves that are not damage never miss.' },
  sleep: { name: 'Rested', icon: 'soothe-bell', text: 'The first hit you take is halved.' },
}
export const EDGE_IDS = Object.keys(EDGES) as Edge[]

export interface Entrant { uid: string; form: string; lv: number; shiny?: boolean; kit?: string[]; /** what it holds (gear.ts) */ gear?: string; /** it can Gigantamax: its own giant form, not only its size */ giga?: string; /** the Mega forms it has a forged stone for: one may be taken, once a battle, when you say (MEGA_TURNS). A record from before this has none, and one that went in as a Mega already is that form */ megas?: string[]; /** its stone is on the Momentum row today: a Mega lasts the whole battle */ lit?: boolean; /** the Pike and the Pyramid: the share of its health it walks in with, and a status it still has; the Palace: its temper */ hp?: number; st?: Status; mood?: Mood }
export interface Setup {
  kind: 'wild' | 'trainer'
  seed: string
  foes: Entrant[]
  squad: Entrant[]
  edges: Edge[]
  /** wild only: rarity, share of its HP left to begin with (habits wear it down), whether you own the species, and whether it is a dark place */
  rarity?: 'C' | 'U' | 'R' | 'L'
  hp?: number
  owned?: boolean
  dark?: boolean
  /** wild only: somebody small, all alone, before anybody else has joined (trips.ts): it goes easier on them (ALONE_HITS) */
  alone?: boolean
  /** a gym's own rule (gymfight.ts LESSONS), and the type its leader keeps */
  rule?: { id: 'speed' | 'ground' | 'relay' | 'giant' | 'awe' | 'raid' | 'judge' | 'mood'; type: string }
}
/**
 * The first of all fights: one starter, nobody to change places with. A wild one's hits come to this much then, it stays this many turns longer, and a move it
 * would shrug off is an ordinary one: the first meadow is full of those who resist Water and Grass. So whoever you began with, wearing it down before throwing
 * is worth it (tools/first-catch.mjs). The ball itself is no surer than any other.
 */
export const ALONE_HITS = 0.3
export const ALONE_STAYS = 1
/** Home ground: how much harder the leader's own type hits. */
export const GROUND_MULT = 1.25
/** The last one, when it has no Mega form: this much more HP. */
export const GIANT_HP = 1.35
/**
 * Mega Evolution, once a battle, with the move you make that turn. It moves first, shakes off a status and anything lowered, and is another Pokemon:
 * other types, other strength. Then the clock runs, but only while it stands in the fight, so it can be called back with turns kept for later.
 */
export const MEGA_TURNS = 3
/** A legend in its lair: above half it hardly looks at a ball; below, it is roused and hits harder, and a ball holds. */
export const AWE = { above: 0.15, below: 2, hits: 1.2 }
export interface Fighter {
  uid: string; form: string; lv: number; shiny: boolean
  hp: number; max: number; atk: number; def: number; spe: number
  types: string[]
  kit: string[]
  used: Record<string, number>
  status: Status | null
  sleep: number
  steps: [atk: number, def: number, spe: number]
  /** it stood in the fight */
  fought: boolean
  gear?: string
  /** its Old Charm has been used up */
  charmed?: boolean
  /** raids: it is Dynamaxed now, and the form it goes back to; and its own giant form, if it has one */
  giant?: string
  giga?: string
  /** Mega forms it may take; while it is one, the form it goes back to and the turns left (99: all battle) */
  megas?: string[]
  lit?: boolean
  mood?: Mood
  base?: string
  mega?: number
}
export type Outcome = 'caught' | 'won' | 'lost' | 'fled' | 'left'
export interface Battle {
  setup: Setup
  foes: Fighter[]; fi: number
  team: Fighter[]; ti: number
  turn: number
  /** wild: turns it still stays */
  stays: number
  /** what the foe will do this turn */
  plan: string
  lastHeavy: boolean
  guardedLast: [me: boolean, foe: boolean]
  /** a blocked heavy hit leaves its user open: the next hit on it is half as strong again */
  open: [me: boolean, foe: boolean]
  /** wild: down to nothing, it can only be caught or left */
  worn: boolean
  /** what berries have done to the chance of a catch */
  calm: number
  freeSwitch: boolean
  shield: boolean
  /** balls and berries spent, in order */
  spent: string[]
  thrown: string | null
  over: Outcome | null
  /** your Pokemon fainted and another has to be sent */
  mustSwitch: boolean
  /** raids only (dynamax.ts): what is left of the wall, how many it has raised, turns of Dynamax left, and whether it has been used */
  raid?: { wall: number; raised: number; giant: number; used: boolean; /** turns a G-Max move keeps hurting it */ linger?: number }
  /** one of yours has Mega Evolved in this battle */
  megaUsed?: boolean
  /** the Arena: how this pair stands with the judges */
  judge?: Judged
}
/** What happened, in order, for the screen to play. `who`: 0 yours, 1 the foe. */
export type Beat =
  | { b: 'say'; text: string }
  | { b: 'move'; who: 0 | 1; move: string }
  | { b: 'hit'; who: 0 | 1; dmg: number; hp: number; eff: number; crit: boolean; open: boolean }
  | { b: 'miss'; who: 0 | 1 }
  | { b: 'block'; who: 0 | 1; heavy: boolean }
  | { b: 'guard'; who: 0 | 1 }
  | { b: 'status'; who: 0 | 1; st: Status }
  | { b: 'steps'; who: 0 | 1; by: [number, number, number] }
  | { b: 'heal'; who: 0 | 1; hp: number; n: number }
  | { b: 'chip'; who: 0 | 1; dmg: number; hp: number; st: Status }
  | { b: 'skip'; who: 0 | 1; why: 'par' | 'slp' | 'flinch' }
  | { b: 'wake'; who: 0 | 1 }
  | { b: 'faint'; who: 0 | 1; i: number }
  | { b: 'send'; who: 0 | 1; i: number }
  | { b: 'worn' }
  | { b: 'berry'; item: string }
  | { b: 'ball'; ball: string; shakes: number; caught: boolean }
  | { b: 'wall'; n: number; up?: true }
  | { b: 'splash'; hp: number[] }
  | { b: 'judge'; mind: [number, number]; skill: [number, number]; body: [number, number]; out: 0 | 1 }
  | { b: 'own'; ask: Ask; did: Ask }
  | { b: 'mega'; on: boolean; form: string }
  | { b: 'mend'; hp: number[] }
  | { b: 'giant'; on: boolean; form: string; hp: number; max: number }
  | { b: 'over'; how: Outcome }

// Set on the owner's real days (25 Nov to 22 Dec 2026) with a plain player who sends the strongest: about nine common ones in ten held, three uncommon in four,
// half the rare, in five turns. A plain ball on a fresh Pokemon is a long shot: wear it down, or use a status, a berry or a better ball.
export const STAYS = { C: 5, U: 5, R: 5, L: 8 } as const
export const CATCH_BASE = { C: 0.15, U: 0.1, R: 0.065, L: 0.03 } as const
/** A wild Pokemon is fresh and on its own ground: this much more HP than one of yours at its level. */
export const WILD_VIGOUR = { C: 2.4, U: 2.7, R: 3, L: 3.6 } as const
/** Every trip packs this many Poke Balls of its own; better ones come from the Bag. */
export const TRIP_BALLS = 3
const STATUS_NAME: Record<Status, string> = { burn: 'burned', par: 'paralysed', psn: 'poisoned', slp: 'asleep' }

const statsAt = (form: string, lv: number) => {
  const [hp, atk, def, spe] = baseOf(form)
  const s = (b: number) => Math.floor((2 * b * lv) / 100) + 5
  return { max: Math.floor((2 * hp * lv) / 100) + lv + 12, atk: s(atk), def: s(def), spe: s(spe) }
}
const fighter = (e: Entrant): Fighter => {
  const r = SPECIES[e.form], st = statsAt(e.form, e.lv)
  if (e.gear === 'everstone' && r?.e?.length) st.def = Math.round(st.def * STONE_DEF)
  return { uid: e.uid, form: e.form, lv: e.lv, shiny: Boolean(e.shiny), hp: e.hp === undefined ? st.max : Math.max(e.hp > 0 ? 1 : 0, Math.min(st.max, Math.round(st.max * e.hp))), ...st, types: [r?.t ?? 'Normal', ...(r?.t2 ? [r.t2] : [])], kit: kitOf(e.form, e.lv, e.kit), used: {}, status: e.hp === 0 ? null : e.st ?? null, sleep: e.st === 'slp' ? 1 : 0, steps: [0, 0, 0], fought: false, ...(e.gear ? { gear: e.gear } : {}), ...(e.giga ? { giga: e.giga } : {}), ...(e.megas?.length ? { megas: e.megas } : {}), ...(e.lit ? { lit: true } : {}), ...(e.mood ? { mood: e.mood } : {}) }
}
/** The same Pokemon in another form: its health, its moves and what it holds stay. */
const reshape = (f: Fighter, form: string): void => { const { atk, def, spe } = statsAt(form, f.lv), r = SPECIES[form]; Object.assign(f, { form, atk, def, spe, types: [r?.t ?? 'Normal', ...(r?.t2 ? [r.t2] : [])] }) }
const toMega = (f: Fighter, form: string): void => { f.base = f.form; reshape(f, form); f.mega = f.lit ? 99 : MEGA_TURNS; f.status = null; f.sleep = 0; f.steps = f.steps.map((s) => Math.max(0, s)) as Fighter['steps'] }
/** Can the one standing Mega Evolve now? */
export const canMega = (b: Battle): boolean => { const f = b.team[b.ti]; return !b.megaUsed && b.setup.rule?.id !== 'mood' && !b.worn && !b.mustSwitch && !f.giant && !f.base && Boolean(f.megas?.length) }
/** The battle as it would stand with that done: what the screen shows before you say so. */
export function asMega(b: Battle, which = 0): Battle { const x = structuredClone(b), f = x.team[x.ti], to = f.megas?.[which]; if (canMega(b) && to) toMega(f, to); return x }
const stepped = (n: number, s: number): number => (s >= 0 ? (n * (2 + s)) / 2 : (n * 2) / (2 - s))
const speedOf = (f: Fighter): number => stepped(f.spe, f.steps[2]) * (f.status === 'par' ? 0.5 : 1)
const r3 = (b: Battle, what: string) => rng(`${b.setup.seed}:${b.turn}:${b.spent.length}:${what}`)()

/** A move as it is now: a Dynamaxed Pokemon's are all Max Moves. */
export const moveNow = (b: Battle, who: 0 | 1, id: string): MoveRec => { const f = who === 0 ? b.team[b.ti] : null; if (who === 1 && b.raid) return gmaxName(MOVE_LIST[id], b.foes[b.fi].form); return f?.giant ? maxMove(MOVE_LIST[id], f.giga ? f.giant : null, f.types[0]) : MOVE_LIST[id] }
export const usesLeft = (b: Battle, who: 0 | 1, id: string): number => {
  const m = MOVE_LIST[id] && moveNow(b, who, id), f = who === 0 ? b.team[b.ti] : b.foes[b.fi]
  if (m?.uses === undefined) return Infinity
  return Math.max(0, m.uses + (who === 0 && m.kind === 'heavy' && b.setup.edges.includes('gym') ? 1 : 0) - (f.used[id] ?? 0))
}

/** What a hit would do, before luck: what the move buttons show. */
export function expected(b: Battle, who: 0 | 1, id: string): { dmg: number; eff: number } {
  const m = MOVE_LIST[id] && moveNow(b, who, id), a = who === 0 ? b.team[b.ti] : b.foes[b.fi], d = who === 0 ? b.foes[b.fi] : b.team[b.ti]
  if (!m?.p) return { dmg: 0, eff: 1 }
  const by = effect(m.t, d.types), eff = who === 0 && b.setup.alone && by > 0 ? Math.max(1, by) : by
  const raw = (((2 * a.lv) / 5 + 2) * m.p * (stepped(a.atk, a.steps[0]) / stepped(d.def, d.steps[1]))) / 50 + 2
  return { eff, dmg: Math.max(eff > 0 ? 1 : 0, Math.round(raw * (a.types.includes(m.t) ? 1.5 : 1) * eff * (a.status === 'burn' ? 0.75 : 1) * (b.open[who === 0 ? 1 : 0] ? 1.5 : 1) * (who === 1 && b.setup.rule?.id === 'ground' && m.t === b.setup.rule.type ? GROUND_MULT : 1) * (eff > 1 && a.gear === 'expert-belt' ? BELT : 1) * (who === 1 && b.setup.rule?.id === 'awe' && a.hp * 2 <= a.max ? AWE.hits : 1) * (who === 1 && b.setup.alone ? ALONE_HITS : 1) * (who === 0 && b.raid && b.raid.wall > 0 && m.g !== 'pierce' ? WALL_TAKES : 1))) }
}

/** What the foe does next. It is decided before you choose, so you can see it coming. */
function decide(b: Battle): string {
  const f = b.foes[b.fi], me = b.team[b.ti]
  // three turns leave no time for anything else: the Arena's know it as well
  const short = b.setup.rule?.id === 'judge'
  const smart = b.setup.kind === 'trainer' || b.setup.rarity === 'R' || b.setup.rarity === 'L'
  const w = f.kit.filter((id) => usesLeft(b, 1, id) > 0).map((id) => {
    const m = MOVE_LIST[id], e = expected(b, 1, id)
    let n = 0
    if (m.kind === 'light') n = 40
    else if (m.kind === 'heavy') n = b.lastHeavy || (b.turn < 2 && !short) ? 0 : 46
    else if (m.kind === 'guard') n = b.guardedLast[1] ? 0 : 8
    else if (m.kind === 'heal') n = f.hp < f.max * 0.45 ? 40 : 0
    else if (m.kind === 'status') n = m.st ? (me.status ? 0 : 20) : 10
    else n = b.turn < 4 ? 16 : 5
    if (short && !m.p) n *= 0.25
    if (short && m.p) n *= Math.max(0.2, Math.min(1, (e.dmg / Math.max(1, me.hp)) * 2))
    if (m.p) n *= e.eff === 0 ? 0 : smart ? 0.35 + e.eff * 0.75 : 0.8 + e.eff * 0.2
    return [id, n] as const
  }).filter(([, n]) => n > 0)
  let x = r3(b, 'plan') * w.reduce((s, [, n]) => s + n, 0)
  return w.find(([, n]) => (x -= n) < 0)?.[0] ?? f.kit[0]
}

export function begin(setup: Setup): Battle {
  const foes = setup.foes.map(fighter), team = setup.squad.map(fighter)
  if (setup.kind === 'wild') { foes[0].max = Math.round(foes[0].max * WILD_VIGOUR[setup.rarity ?? 'C']); foes[0].hp = Math.max(1, Math.round(foes[0].max * Math.min(1, Math.max(0, setup.hp ?? 1)))) }
  if (setup.rule?.id === 'speed') for (const f of foes) f.steps = [0, 0, 1]
  if (setup.rule?.id === 'giant') { const f = foes[foes.length - 1]; if (!SPECIES[f.form]?.f) f.hp = f.max = Math.round(f.max * GIANT_HP) }
  const raid = setup.rule?.id === 'raid'
  if (raid) foes[0].hp = foes[0].max = Math.round(foes[0].max * RAID_HP)
  const first = Math.max(0, team.findIndex((f) => f.hp > 0))
  team[first].fought = true
  const b: Battle = {
    setup, foes, fi: 0, team, ti: first, turn: 1, plan: '', lastHeavy: false, guardedLast: [false, false], open: [false, false], worn: false, calm: 1,
    stays: setup.kind === 'wild' ? STAYS[setup.rarity ?? 'C'] + (setup.edges.includes('steps') ? 2 : 0) + (setup.alone ? ALONE_STAYS : 0) : raid ? RAID_TURNS + (setup.edges.includes('steps') ? 2 : 0) : 99,
    freeSwitch: setup.edges.includes('arbor'), shield: setup.edges.includes('sleep'), spent: [], thrown: null, over: null, mustSwitch: false, ...(raid ? { raid: { wall: 0, raised: 0, giant: 0, used: false } } : {}),
  }
  b.plan = decide(b)
  if (setup.rule?.id === 'judge') b.judge = pair(b)
  return b
}
const pair = (b: Battle): Judged => ({ t: 0, mind: [0, 0], skill: [0, 0], from: [b.team[b.ti].hp / b.team[b.ti].max, b.foes[b.fi].hp / b.foes[b.fi].max] })
const askOf = (id: string): Ask => { const k = MOVE_LIST[id].kind; return MOVE_LIST[id].p ? 'strike' : k === 'guard' || k === 'heal' ? 'guard' : 'plot' }
/** The Palace: which of the three it can do at all now. */
export const canAsk = (b: Battle): [boolean, boolean, boolean] => { const f = b.team[b.ti], open = (id: string) => usesLeft(b, 0, id) > 0 && !(MOVE_LIST[id].kind === 'guard' && b.guardedLast[0]); return ASKS.map((a) => f.kit.some((id) => askOf(id) === a && open(id))) as [boolean, boolean, boolean] }
/** ...and the chance of each answer, were you to ask for `ask`. */
export const askOdds = (b: Battle, ask: Ask): [number, number, number] => { const f = b.team[b.ti]; return answers(f.mood ?? 'steady', f.hp * 2 < f.max, ask, canAsk(b)) }

/** The chance (0 to 1) that this ball holds it now. The screen shows it before you throw. */
export function catchChance(b: Battle, ball: string): number {
  if (b.setup.kind !== 'wild') return 0
  const f = b.foes[0]
  if (b.worn || ball === 'master-ball') return 1
  const k: Record<string, number> = {
    'great-ball': 1.5, 'ultra-ball': 2, 'quick-ball': b.turn === 1 ? 4 : 1, 'timer-ball': Math.min(3, 1 + 0.35 * (b.turn - 1)), 'repeat-ball': b.setup.owned ? 2.5 : 1,
    'net-ball': f.types.some((t) => t === 'Water' || t === 'Bug') ? 2.5 : 1, 'dusk-ball': b.setup.dark ? 2.5 : 1, 'heavy-ball': baseOf(f.form)[2] >= 90 ? 2 : 1, 'fast-ball': baseOf(f.form)[3] >= 90 ? 2.5 : 1, 'moon-ball': b.setup.dark ? 2 : 1,
  }
  return Math.min(0.97, CATCH_BASE[b.setup.rarity ?? 'C'] * (k[ball] ?? 1) * (1 + 2.2 * (1 - f.hp / f.max)) * (f.status === 'slp' ? 1.8 : f.status ? 1.4 : 1) * b.calm * (b.setup.rule?.id !== 'awe' ? 1 : f.hp * 2 <= f.max ? AWE.below : AWE.above))
}

const clampStep = (n: number): number => Math.max(-3, Math.min(3, n))

/** A battle to change without touching the one before it. Only what a turn writes to is copied: a year of trips is run again whenever the game is worked out. */
const copyOf = (f: Fighter): Fighter => ({ ...f, used: { ...f.used }, steps: [...f.steps] })
const copy = (b: Battle): Battle => ({ ...b, foes: b.foes.map(copyOf), team: b.team.map(copyOf), guardedLast: [...b.guardedLast], open: [...b.open], spent: [...b.spent], ...(b.raid ? { raid: { ...b.raid } } : {}), ...(b.judge ? { judge: { t: b.judge.t, mind: [...b.judge.mind], skill: [...b.judge.skill], from: [...b.judge.from] } } : {}) })

/** One choice, and everything that follows from it. `act`: m0-m3 a move, s0-s5 send that one, b:<ball> throw, e:<berry> offer, run. */
export function step(prev: Battle, act: string): { next: Battle; beats: Beat[]; ok: boolean } {
  const no = { next: prev, beats: [], ok: false }
  if (prev.over) return no
  const b = copy(prev)
  const beats: Beat[] = []
  const me = () => b.team[b.ti], foe = () => b.foes[b.fi]
  const at = (who: 0 | 1) => (who === 0 ? me() : foe())
  const end = (how: Outcome) => { b.over = how; beats.push({ b: 'over', how }) }
  /** Its size, and the health that came with it, go back to what they were. */
  const shrink = () => { const f = me(); if (!b.raid || !f.giant) return; f.form = f.giant; delete f.giant; f.max = Math.round(f.max / GIANT_HP_UP); f.hp = f.hp > 0 ? Math.max(1, Math.min(f.max, Math.round(f.hp / GIANT_HP_UP))) : 0; b.raid.giant = 0; beats.push({ b: 'giant', on: false, form: f.form, hp: f.hp, max: f.max }) }

  // someone has to be sent in first
  if (act[0] === 's') {
    if (b.setup.rule?.id === 'judge') return no
    const i = Number(act.slice(1))
    if (!b.team[i] || b.team[i].hp <= 0 || i === b.ti || b.worn) return no
    const forced = b.mustSwitch, free = forced || b.freeSwitch
    shrink()
    me().steps = [0, 0, 0]
    b.ti = i
    me().fought = true
    b.mustSwitch = false
    b.guardedLast[0] = false
    b.open[0] = false
    beats.push({ b: 'send', who: 0, i })
    if (free) {
      if (!forced) b.freeSwitch = false
      if (forced) b.plan = decide(b)
      return { next: b, beats, ok: true }
    }
  } else if (b.mustSwitch && act !== 'run') return no

  /** Its three turns are up, or it fell: it is itself again. */
  const calmDown = () => { const f = me(); if (!f.base) return; reshape(f, f.base); delete f.base; delete f.mega; beats.push({ b: 'mega', on: false, form: f.form }) }
  if (act === 'run') { end('left'); return { next: b, beats, ok: true } }

  // Dynamax (raids, once a battle): 'd0' to 'd3' grow it and use that move, all in one turn
  if (act[0] === 'd') {
    const id = me().kit[Number(act.slice(1))]
    if (!b.raid || b.raid.used || !id || me().base) return no
    const f = me()
    b.raid.used = true; b.raid.giant = GIANT_TURNS
    f.giant = f.form; if (f.giga && SPECIES[f.giga]) f.form = f.giga
    f.max = Math.round(f.max * GIANT_HP_UP); f.hp = Math.round(f.hp * GIANT_HP_UP)
    beats.push({ b: 'giant', on: true, form: f.form, hp: f.hp, max: f.max })
    act = 'm' + act.slice(1)
  }
  // Mega Evolution: 'g0' to 'g3' take the form and use that move in one turn; 'g0.1' takes the second of two
  let evolved = false
  // the Palace: 'o0' to 'o2' ask for one kind of thing, and it does what it does
  if (b.setup.rule?.id === 'mood' && (act[0] === 'm' || act[0] === 'o')) {
    const ask = act[0] === 'o' ? ASKS[Number(act.slice(1))] : undefined, can = canAsk(b)
    if (!ask || !can[ASKS.indexOf(ask)]) return no
    let x = r3(b, 'mood')
    const did = ASKS[askOdds(b, ask).findIndex((p) => (x -= p) < 0)] ?? ask, f = me()
    const from = f.kit.filter((id) => askOf(id) === did && usesLeft(b, 0, id) > 0 && !(MOVE_LIST[id].kind === 'guard' && b.guardedLast[0]))
    const sense = from.map((id) => (did === 'strike' ? expected(b, 0, id).dmg ** 2 + 1 : MOVE_LIST[id].kind === 'heal' ? (f.hp * 2 < f.max ? 5 : 0.05) : MOVE_LIST[id].st ? (foe().status ? 0.05 : 2) : 1))
    let y = r3(b, 'mood-move') * sense.reduce((p, q) => p + q, 0)
    if (did !== ask) beats.push({ b: 'own', ask, did })
    act = 'm' + f.kit.indexOf(from[sense.findIndex((s) => (y -= s) < 0)] ?? from[0])
  }
  if (act[0] === 'g') {
    const [, k, w] = /^g(\d)(?:\.(\d))?$/.exec(act) ?? [], to = me().megas?.[Number(w ?? 0)]
    if (k === undefined || !to || !canMega(b)) return no
    toMega(me(), to)
    b.megaUsed = evolved = true
    beats.push({ b: 'mega', on: true, form: to })
    act = 'm' + k
  }
  const move = act[0] === 'm' ? me().kit[Number(act.slice(1))] : undefined
  if (act[0] === 'm' && (!move || usesLeft(b, 0, move) <= 0 || b.worn || (moveNow(b, 0, move).kind === 'guard' && b.guardedLast[0]))) return no

  if (act.startsWith('e:')) {
    if (b.setup.kind !== 'wild' || b.calm > 1 || b.worn) return no
    b.spent.push(act.slice(2))
    b.calm = 1.6
    beats.push({ b: 'berry', item: act.slice(2) })
  }
  if (act.startsWith('b:')) {
    if (b.setup.kind !== 'wild') return no
    const ball = act.slice(2), p = catchChance(b, ball), roll = r3(b, 'catch')
    b.spent.push(ball)
    const caught = roll < p
    // how near it was is what the ball shows: it rocks more often the closer the roll came
    beats.push({ b: 'ball', ball, caught, shakes: caught ? 3 : Math.max(0, Math.min(2, Math.floor((p / Math.max(roll, 0.01)) * 3))) })
    if (caught) { b.thrown = ball; end('caught'); return { next: b, beats, ok: true } }
    if (b.worn) return { next: b, beats, ok: true }
  }

  let guard: [boolean, boolean] = [false, false]
  let flinched: [boolean, boolean] = [false, false]
  let sapped = false
  const hurt = (who: 0 | 1, n: number): number => {
    const f = at(who)
    // a wild Pokemon is never knocked out: at the last of its HP it is worn out, and can be caught for certain
    let floor = who === 1 && b.setup.kind === 'wild' ? 1 : 0
    // a raid boss stops at each third of its strength and raises a wall there: no one hit takes it past, and it cannot fall behind one
    if (who === 1 && b.raid && b.raid.raised < WALLS.length) floor = Math.ceil(f.max * WALLS[b.raid.raised].at)
    if (who === 1 && b.raid && b.raid.wall > 0) floor = Math.max(floor, 1)
    f.hp = Math.max(floor, f.hp - n)
    return f.hp
  }
  const act1 = (who: 0 | 1, id: string) => {
    const other = (1 - who) as 0 | 1, m: MoveRec = moveNow(b, who, id), f = at(who), d = at(other)
    if (f.hp <= 0 || d.hp <= 0 || b.worn) return
    if (flinched[who]) { beats.push({ b: 'skip', who, why: 'flinch' }); return }
    if (f.status === 'slp') {
      if (f.sleep > 0) { f.sleep--; beats.push({ b: 'skip', who, why: 'slp' }); return }
      f.status = null
      beats.push({ b: 'wake', who })
    }
    if (f.status === 'par' && r3(b, `par${who}`) < 0.2) { beats.push({ b: 'skip', who, why: 'par' }); return }
    beats.push({ b: 'move', who, move: id })
    if (b.judge) b.judge.mind[who] += m.p ? 1 : m.kind === 'guard' ? -1 : 0
    if (m.uses !== undefined) f.used[id] = (f.used[id] ?? 0) + 1
    if (m.kind === 'guard') { guard[who] = true; beats.push({ b: 'guard', who }); return }
    if (m.kind === 'heal') { const n = Math.min(f.max - f.hp, Math.round(f.max / 2)); f.hp += n; beats.push({ b: 'heal', who, hp: f.hp, n }); return }
    if (m.kind === 'setup') { f.steps = f.steps.map((s, i) => clampStep(s + (m.me?.[i] ?? 0))) as Fighter['steps']; beats.push({ b: 'steps', who, by: m.me ?? [0, 0, 0] }); return }
    if (guard[other]) {
      beats.push({ b: 'block', who: other, heavy: m.kind === 'heavy' })
      if (b.judge && m.p) b.judge.skill[who]--
      if (m.kind === 'heavy') b.open[who] = true
      return
    }
    const sure = who === 0 && m.kind === 'status' && b.setup.edges.includes('guitar')
    if (!sure && m.acc !== undefined && r3(b, `acc${who}`) * 100 >= m.acc) { beats.push({ b: 'miss', who }); if (b.judge && m.p) b.judge.skill[who]--; return }
    if (m.p) {
      const e = expected(b, who, id), crit = r3(b, `crit${who}`) < (f.gear === 'lucky-punch' ? PUNCH : 1 / 16)
      let dmg = Math.round(e.dmg * (0.9 + r3(b, `roll${who}`) * 0.2) * (crit ? 1.5 : 1))
      if (e.eff > 0) dmg = Math.max(1, dmg)
      if (b.judge) b.judge.skill[who] += e.eff > 1 ? 2 : e.eff < 1 ? -1 : 1
      if (other === 0 && b.shield && dmg > 0) { dmg = Math.ceil(dmg / 2); b.shield = false }
      const open = b.open[other]
      b.open[other] = false
      const before = d.hp, hp = hurt(other, dmg)
      beats.push({ b: 'hit', who: other, dmg: before - hp, hp, eff: e.eff, crit, open })
      if (m.drain && before > hp) { const n = Math.min(f.max - f.hp, Math.round((before - hp) * m.drain)); if (n > 0) { f.hp += n; beats.push({ b: 'heal', who, hp: f.hp, n }) } }
      if (m.me) { f.steps = f.steps.map((s, i) => clampStep(s + m.me![i])) as Fighter['steps']; beats.push({ b: 'steps', who, by: m.me }) }
      // the helmet answers whatever struck it
      if (d.gear === 'rocky-helmet' && before > hp && f.hp > 0) { const was = f.hp, left = hurt(who, Math.max(1, Math.round(f.max * HELMET))); beats.push({ b: 'hit', who, dmg: was - left, hp: left, eff: 1, crit: false, open: false }); if (who === 1 && b.setup.kind === 'wild' && left <= 1) { b.worn = true; beats.push({ b: 'worn' }); return } }
      if (b.raid && e.eff > 0) {
        if (who === 0 && b.raid.wall > 0) {
          b.raid.wall = Math.max(0, b.raid.wall - (m.g === 'break' ? 4 : f.giant ? 2 : 1) - (e.eff > 1 ? 1 : 0))
          beats.push({ b: 'wall', n: b.raid.wall })
          // broken: it reels, wide open, and loses what it was about to do
          if (b.raid.wall === 0) { b.open[1] = true; flinched[1] = true }
        } else if (who === 0 && b.raid.raised < WALLS.length && hp <= Math.ceil(d.max * WALLS[b.raid.raised].at)) { b.raid.wall = WALLS[b.raid.raised++].n; beats.push({ b: 'wall', n: b.raid.wall, up: true }) }
        // its heavy moves shake everyone on your side, unless they are blocked
        if (who === 1 && m.kind === 'heavy') { b.team.forEach((x, i) => { if (i !== b.ti && x.hp > 0) x.hp = Math.max(1, x.hp - Math.round(x.max * SPLASH)) }); beats.push({ b: 'splash', hp: b.team.map((x) => x.hp) }) }
      }
      if (e.eff === 0) return
      // what a Gigantamax does that no other can (dynamax.ts GMAX)
      if (m.g && b.raid && who === 0) {
        if (m.g === 'linger') b.raid.linger = GMAX_LINGER + 1
        else if (m.g === 'mend') { b.team.forEach((x) => { if (x.hp > 0) x.hp = Math.min(x.max, x.hp + Math.round(x.max * GMAX_MEND)) }); beats.push({ b: 'mend', hp: b.team.map((x) => x.hp) }) }
        else if (m.g === 'sap') sapped = true
      }
      if (other === 1 && b.setup.kind === 'wild' && hp <= 1) { b.worn = true; beats.push({ b: 'worn' }); return }
      if (hp <= 0) return
      if (m.flinch && r3(b, `flinch${who}`) * 100 < m.flinch) flinched[other] = true
    }
    if (m.foe && (m.kind === 'status' || r3(b, `drop${who}`) < 0.5)) { d.steps = d.steps.map((s, i) => clampStep(s + m.foe![i])) as Fighter['steps']; beats.push({ b: 'steps', who: other, by: m.foe }) }
    if (m.st && !d.status && r3(b, `st${who}`) * 100 < (m.ch ?? 100)) {
      if (m.st === 'slp' && who === 0 && b.raid) { beats.push({ b: 'say', text: 'Far too big to be put to sleep.' }); return }
      if (d.gear === 'old-charm' && !d.charmed) { d.charmed = true; beats.push({ b: 'say', text: `The Old Charm shook it off.` }); return }
      d.status = m.st
      if (m.st === 'slp') d.sleep = 1 + Math.floor(r3(b, `slp${who}`) * 2)
      beats.push({ b: 'status', who: other, st: m.st })
    }
  }

  const plan = b.plan
  const rank = (who: 0 | 1, id: string) => (moveNow(b, who, id).kind === 'guard' ? 2 : moveNow(b, who, id).first || (who === 0 && evolved) ? 1 : 0) * 1e6 + speedOf(at(who))
  if (move) {
    const mine = rank(0, move), theirs = rank(1, plan)
    if (mine >= theirs) { act1(0, move); act1(1, plan) } else { act1(1, plan); act1(0, move) }
  } else act1(1, plan)
  b.lastHeavy = MOVE_LIST[plan].kind === 'heavy' || sapped
  b.guardedLast = guard

  // burns and poison, then whoever fell
  if (!b.worn) for (const who of [0, 1] as const) {
    const f = at(who)
    if (f.hp > 0 && (f.status === 'burn' || f.status === 'psn')) {
      const before = f.hp, hp = hurt(who, Math.max(1, Math.round(f.max / (f.status === 'psn' ? 10 : 14) / (who === 1 && b.raid ? 4 : 1))))
      beats.push({ b: 'chip', who, dmg: before - hp, hp, st: f.status })
      if (who === 1 && b.setup.kind === 'wild' && hp <= 1) { b.worn = true; beats.push({ b: 'worn' }) }
    }
  }
  if (b.raid?.linger && foe().hp > 0) {
    b.raid.linger--
    const before = foe().hp, hp = hurt(1, Math.max(1, Math.round(foe().max / 24)))
    if (before > hp) beats.push({ b: 'chip', who: 1, dmg: before - hp, hp, st: 'burn' })
  }
  // the judges: both still standing after three turns, and one of them goes
  if (b.judge && me().hp > 0 && foe().hp > 0 && ++b.judge.t >= JUDGE_TURNS) {
    const j = b.judge, left = [me().hp / me().max / Math.max(0.01, j.from[0]), foe().hp / foe().max / Math.max(0.01, j.from[1])]
    const mind = marks(j.mind[0], j.mind[1]), skill = marks(j.skill[0], j.skill[1]), body = marks(Math.round(left[0] * 100), Math.round(left[1] * 100))
    const mine = mind[0] + skill[0] + body[0], out = mine > 3 || (mine === 3 && left[0] >= left[1]) ? 1 : 0
    beats.push({ b: 'judge', mind, skill, body, out })
    at(out).hp = 0
  }
  if (foe().hp <= 0) {
    beats.push({ b: 'faint', who: 1, i: b.fi })
    if (b.fi + 1 >= b.foes.length) { end('won'); return { next: b, beats, ok: true } }
    const built = foe().steps
    b.fi++
    // the gym about teamwork: what one built up, the next one has
    if (b.setup.rule?.id === 'relay') foe().steps = built.map((s) => Math.max(0, s)) as Fighter['steps']
    b.open[1] = false
    b.lastHeavy = false
    beats.push({ b: 'send', who: 1, i: b.fi })
  }
  if (b.raid?.giant && (--b.raid.giant === 0 || me().hp <= 0)) shrink()
  if (me().base && ((me().mega! < 99 && --me().mega! <= 0) || me().hp <= 0)) calmDown()
  if (me().hp <= 0) {
    beats.push({ b: 'faint', who: 0, i: b.ti })
    if (!b.team.some((f) => f.hp > 0)) { end('lost'); return { next: b, beats, ok: true } }
    if (b.judge) { b.ti = b.team.findIndex((f) => f.hp > 0); me().fought = true; b.guardedLast[0] = false; b.open[0] = false; beats.push({ b: 'send', who: 0, i: b.ti }) } else
    // the foe is worn out too: there is nobody left to fight, only a ball to throw
    b.mustSwitch = !b.worn
  }
  if (b.judge && beats.some((x) => x.b === 'faint')) b.judge = pair(b)
  b.turn++
  if ((b.setup.kind === 'wild' && !b.worn) || b.raid) {
    b.stays--
    if (b.stays <= 0) { end('fled'); return { next: b, beats, ok: true } }
  }
  b.plan = decide(b)
  return { next: b, beats, ok: true }
}

/** What a choice takes out of the Bag, if anything. */
export const itemOf = (act: string): string | null => (act.startsWith('b:') || act.startsWith('e:') ? act.slice(2) : null)
/**
 * The whole battle from its choices. A choice that cannot be made is passed over. Ending with nothing decided counts as leaving.
 * `have`: how many of an item there were as the trip set out. A ball or a berry that was not there (spent on another device in the meantime)
 * is a choice that cannot be made: it catches nothing, and the Bag never pays for what it did not hold.
 */
export function replay(setup: Setup, acts: readonly string[], have?: (id: string) => number): Battle {
  let b = begin(setup)
  for (const a of acts) {
    const id = have ? itemOf(a) : null
    if (id && b.spent.filter((x) => x === id).length >= have!(id)) continue
    b = step(b, a).next
  }
  return b.over ? b : { ...b, over: 'left' }
}
export const statusName = (s: Status): string => STATUS_NAME[s]
