// What a held item does in battle (the journey). Pure words and numbers; battle.ts and fold.ts apply them.
//
// Each item exists once, so who holds it is the choice: anyone may, and moving it takes it off whoever had it. What it does through the day for the partner
// (economy.ts) is as it was; this is beside it. In a fight the item is written into the trip with its holder, like its level and its moves.
import { SPECIES } from './species.ts'

export const GEAR: Record<string, { battle: string }> = {
  'expert-belt': { battle: 'Super effective hits land a fifth harder.' },
  'lucky-punch': { battle: 'One hit in five is critical, not one in sixteen.' },
  'rocky-helmet': { battle: 'Whoever hits it loses a tenth of their HP.' },
  'old-charm': { battle: 'Shakes off the first burn, poison, paralysis or sleep.' },
  everstone: { battle: 'A third tougher while it can still evolve.' },
  'lucky-egg': { battle: 'Learns half as much again from every fight.' },
  'soothe-bell': { battle: 'Three hearts for a win it fought in, not one.' },
  'amulet-coin': { battle: 'Trainers pay half as much again.' },
}
export const GEAR_IDS = Object.keys(GEAR)
export const isGear = (id: string | undefined | null): boolean => Boolean(id) && typeof id === 'string' && id in GEAR
export const BELT = 1.2, PUNCH = 1 / 5, HELMET = 1 / 10, STONE_DEF = 4 / 3, EGG_XP = 1.5, BELL_HEARTS = 3, COIN_MULT = 1.5
/** Who an item is best on, for a hint: does it do anything for this one at all? */
export const gearHelps = (id: string, form: string, graduated: boolean): boolean => (id === 'everstone' ? Boolean(SPECIES[form]?.e?.length) : id === 'lucky-egg' ? !graduated : true)

// ── teams with a name ──
export const PRESETS = 5
export interface Preset { i: number; name: string; uids: string[] }
/** A saved team, from the ledger, or null when it is not one. `uids`: the one that leads first, three for a trip, up to six. None at all clears its place. */
export function readPreset(raw: string | undefined): Preset | null {
  try {
    const p = JSON.parse(raw ?? '') as Preset
    if (!Number.isInteger(p.i) || p.i < 0 || p.i >= PRESETS || typeof p.name !== 'string' || !Array.isArray(p.uids) || p.uids.length > 6 || !p.uids.every((u) => typeof u === 'string')) return null
    return { i: p.i, name: p.name.trim().slice(0, 14) || `Team ${p.i + 1}`, uids: [...new Set(p.uids)] }
  } catch { return null }
}
