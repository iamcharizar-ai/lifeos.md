import type { DayFacts } from './facts.ts'
import { addDays, mondayOf } from './facts.ts'
import { SHARDS } from './economy.ts'
import { v22On } from './rules.ts'

export const MOVES = ['pursuit', 'focus', 'rush'] as const
export type Move = typeof MOVES[number]
/** The journey: how many of those behind the partner Rush trains. */
export const RUSH_TEAM = 3
export const moveNames = { pursuit: 'Pursuit', focus: 'Focus', rush: 'Rush' }
export interface Technique {
  move: Move
  charge: number
  chain: number
  amount: number
}
type Past = { day: string; technique?: Technique }

// A predictable colour rotation so players can plan a recipe in advance.
export function weeklyMoves(days: Past[], day: string) {
  const monday = mondayOf(day)
  const week = Math.floor(Date.parse(monday)/604800000)
  const shard = SHARDS[week % SHARDS.length]
  const moves = new Set<Move>()
  for (const d of days.slice(-7)) {
    if (d.day>=monday && d.day<=day && d.technique?.charge) moves.add(d.technique.move)
  }
  return {monday,shard,moves}
}

// One charge per distinct discipline. A practice log can help even if the
// entire morning block or guitar lesson has not been finished.
export function chargeOf(f: DayFacts) {
  const active = new Set<string>()
  for (const h of f.habits) {
    if (!h.pillar || !['code','fitness','arbor','guitar'].includes(h.tag)) continue
    if (h.done || h.frac >= 1 || (h.frac > 0 && (h.tag === 'arbor' || h.tag === 'guitar'))) active.add(h.tag)
  }
  if (f.marks?.workouts) active.add('fitness')
  if (f.marks?.clean || f.marks?.owned) active.add('guitar')
  return active.size
}

// First valid choice in ledger order wins across devices. Recompute from
// daily facts so undoing practice also reverses its bonus.
export function technique(day: string, charge: number, move: Move, previous?: Past): Technique {
  const last = previous?.technique
  const chain = last && last.charge > 0 && previous?.day === addDays(day,-1) && move !== last.move ? Math.min(3,last.chain+1) : 1
  const unit = {pursuit: 6, focus: 25, rush: 60}[move]
  return {move, charge, chain, amount: Math.round(unit*charge*(1+(chain-1)*0.25))}
}
export function chosen(f: DayFacts, previous?: Past): Technique | undefined {
  if (!v22On(f.day)) return
  const move = f.uses?.find(u=>u.what==='technique' && MOVES.some(m=>m===u.to))?.to as Move | undefined
  if (!move) return
  return technique(f.day,chargeOf(f),move,previous)
}
