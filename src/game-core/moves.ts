// The moves (version 24): what each one does, and which a Pokemon can know at its level. Pure data and two small functions.
//
// Every type has a light move (always there), a heavy one (stronger, a few uses, and the foe can see it coming) and something that is not damage.
// So a turn is a choice: chip away, spend a heavy, set something up, or guard. Names are the franchise's; the numbers are this game's.
import { SPECIES } from './species.ts'

export type Status = 'burn' | 'par' | 'psn' | 'slp'
export interface MoveRec {
  n: string
  t: string
  kind: 'light' | 'heavy' | 'status' | 'setup' | 'guard' | 'heal'
  /** strength, and the chance to land out of 100 (absent: always) */
  p?: number
  acc?: number
  /** uses in one battle (absent: as often as you like) */
  uses?: number
  /** a status it gives, and its chance out of 100 */
  st?: Status
  ch?: number
  /** steps up (or down) for the one using it: attack, defence, speed; and for the one it hits */
  me?: [atk: number, def: number, spe: number]
  foe?: [atk: number, def: number, spe: number]
  /** a G-Max move: what it does that no other move can (dynamax.ts) */
  g?: 'linger' | 'break' | 'mend' | 'ail' | 'pierce' | 'sap'
  /** gives back this share of the damage, chance to make the foe lose its turn, and whether it always goes first */
  drain?: number
  flinch?: number
  first?: true
  /** one plain sentence */
  text: string
}

const light = (n: string, t: string, text: string, o: Partial<MoveRec> = {}): MoveRec => ({ n, t, kind: 'light', p: 50, text, ...o })
const heavy = (n: string, t: string, text: string, o: Partial<MoveRec> = {}): MoveRec => ({ n, t, kind: 'heavy', p: 95, acc: 90, uses: 2, text, ...o })

export const MOVE_LIST: Record<string, MoveRec> = {
  protect: { n: 'Protect', t: 'Normal', kind: 'guard', text: 'Blocks the next hit. Block a heavy move and the foe is left open. Never twice in a row.' },
  'quick-attack': light('Quick Attack', 'Normal', 'Weaker, but always goes first.', { p: 38, first: true }),
  'body-slam': heavy('Body Slam', 'Normal', 'A heavy hit that can paralyse.', { p: 85, st: 'par', ch: 30 }),
  'swords-dance': { n: 'Swords Dance', t: 'Normal', kind: 'setup', uses: 2, me: [2, 0, 0], text: 'Attack rises sharply.' },
  recover: { n: 'Recover', t: 'Normal', kind: 'heal', uses: 1, text: 'Heals half of its HP, once.' },
  ember: light('Ember', 'Fire', 'Can burn.', { st: 'burn', ch: 15 }),
  flamethrower: heavy('Flamethrower', 'Fire', 'A heavy blast that can burn.', { st: 'burn', ch: 20 }),
  'will-o-wisp': { n: 'Will-O-Wisp', t: 'Fire', kind: 'status', acc: 85, uses: 3, st: 'burn', ch: 100, text: 'Burns: it loses HP each turn and hits softer.' },
  'water-gun': light('Water Gun', 'Water', 'A steady hit.', { p: 54 }),
  surf: heavy('Surf', 'Water', 'A heavy wave that never misses.', { p: 90, acc: 100 }),
  withdraw: { n: 'Withdraw', t: 'Water', kind: 'setup', uses: 2, me: [0, 2, 0], text: 'Defence rises sharply.' },
  'thunder-shock': light('Thunder Shock', 'Electric', 'Can paralyse.', { st: 'par', ch: 15 }),
  thunderbolt: heavy('Thunderbolt', 'Electric', 'A heavy bolt that can paralyse.', { st: 'par', ch: 20 }),
  'thunder-wave': { n: 'Thunder Wave', t: 'Electric', kind: 'status', acc: 90, uses: 3, st: 'par', ch: 100, text: 'Paralyses: slower, and it sometimes cannot move.' },
  'vine-whip': light('Vine Whip', 'Grass', 'A steady hit.', { p: 54 }),
  'giga-drain': heavy('Giga Drain', 'Grass', 'Takes HP and gives half of it back.', { p: 78, acc: 100, drain: 0.5 }),
  'sleep-powder': { n: 'Sleep Powder', t: 'Grass', kind: 'status', acc: 75, uses: 2, st: 'slp', ch: 100, text: 'Puts it to sleep for a turn or two.' },
  'powder-snow': light('Powder Snow', 'Ice', 'Slows the foe a little.', { p: 44, foe: [0, 0, -1] }),
  'ice-beam': heavy('Ice Beam', 'Ice', 'A heavy beam of cold.', { p: 98 }),
  'karate-chop': light('Karate Chop', 'Fighting', 'A steady hit.', { p: 54 }),
  'close-combat': heavy('Close Combat', 'Fighting', 'The hardest hit of all, but it drops its own guard.', { p: 118, acc: 100, me: [0, -1, 0] }),
  'bulk-up': { n: 'Bulk Up', t: 'Fighting', kind: 'setup', uses: 2, me: [1, 1, 0], text: 'Attack and Defence rise.' },
  acid: light('Acid', 'Poison', 'Can poison.', { st: 'psn', ch: 20 }),
  'sludge-bomb': heavy('Sludge Bomb', 'Poison', 'A heavy hit that often poisons.', { p: 90, st: 'psn', ch: 35 }),
  toxic: { n: 'Toxic', t: 'Poison', kind: 'status', acc: 90, uses: 3, st: 'psn', ch: 100, text: 'Poisons: it loses HP every turn.' },
  'mud-shot': light('Mud Shot', 'Ground', 'Slows the foe a little.', { p: 46, foe: [0, 0, -1] }),
  earthquake: heavy('Earthquake', 'Ground', 'A heavy hit that never misses.', { p: 98, acc: 100 }),
  gust: light('Gust', 'Flying', 'A steady hit.', { p: 54 }),
  'air-slash': heavy('Air Slash', 'Flying', 'Can make the foe lose its turn.', { p: 86, flinch: 30 }),
  roost: { n: 'Roost', t: 'Flying', kind: 'heal', uses: 1, text: 'Lands and heals half of its HP, once.' },
  confusion: light('Confusion', 'Psychic', 'A steady hit.', { p: 54 }),
  psychic: heavy('Psychic', 'Psychic', 'A heavy hit that can lower Defence.', { foe: [0, -1, 0] }),
  hypnosis: { n: 'Hypnosis', t: 'Psychic', kind: 'status', acc: 70, uses: 2, st: 'slp', ch: 100, text: 'Puts it to sleep for a turn or two.' },
  'bug-bite': light('Bug Bite', 'Bug', 'A steady hit.', { p: 54 }),
  'x-scissor': heavy('X-Scissor', 'Bug', 'A heavy cut that never misses.', { p: 90, acc: 100 }),
  'string-shot': { n: 'String Shot', t: 'Bug', kind: 'status', uses: 3, foe: [0, 0, -2], text: 'Speed falls sharply.' },
  'rock-throw': light('Rock Throw', 'Rock', 'A steady hit.', { p: 54 }),
  'rock-slide': heavy('Rock Slide', 'Rock', 'Can make the foe lose its turn.', { p: 86, flinch: 30 }),
  lick: light('Lick', 'Ghost', 'Can paralyse.', { p: 46, st: 'par', ch: 25 }),
  'shadow-ball': heavy('Shadow Ball', 'Ghost', 'A heavy hit that can lower Defence.', { foe: [0, -1, 0] }),
  twister: light('Twister', 'Dragon', 'Can make the foe lose its turn.', { flinch: 12 }),
  'dragon-claw': heavy('Dragon Claw', 'Dragon', 'A heavy hit that never misses.', { p: 94, acc: 100 }),
  'dragon-dance': { n: 'Dragon Dance', t: 'Dragon', kind: 'setup', uses: 2, me: [1, 0, 1], text: 'Attack and Speed rise.' },
  bite: light('Bite', 'Dark', 'Can make the foe lose its turn.', { flinch: 12 }),
  crunch: heavy('Crunch', 'Dark', 'A heavy hit that can lower Defence.', { p: 90, foe: [0, -1, 0] }),
  'metal-claw': light('Metal Claw', 'Steel', 'A steady hit.', { p: 54 }),
  'iron-head': heavy('Iron Head', 'Steel', 'Can make the foe lose its turn.', { p: 88, flinch: 25 }),
  'iron-defense': { n: 'Iron Defense', t: 'Steel', kind: 'setup', uses: 2, me: [0, 2, 0], text: 'Defence rises sharply.' },
  'fairy-wind': light('Fairy Wind', 'Fairy', 'A steady hit.', { p: 54 }),
  moonblast: heavy('Moonblast', 'Fairy', 'A heavy hit that lowers Attack.', { p: 92, foe: [-1, 0, 0] }),
  charm: { n: 'Charm', t: 'Fairy', kind: 'status', uses: 3, foe: [-2, 0, 0], text: 'Attack falls sharply.' },
}

/** Each type's light, heavy and other move. */
const KIT: Record<string, [light: string, heavy: string, other: string]> = {
  Normal: ['quick-attack', 'body-slam', 'swords-dance'], Fire: ['ember', 'flamethrower', 'will-o-wisp'], Water: ['water-gun', 'surf', 'withdraw'],
  Electric: ['thunder-shock', 'thunderbolt', 'thunder-wave'], Grass: ['vine-whip', 'giga-drain', 'sleep-powder'], Ice: ['powder-snow', 'ice-beam', 'recover'],
  Fighting: ['karate-chop', 'close-combat', 'bulk-up'], Poison: ['acid', 'sludge-bomb', 'toxic'], Ground: ['mud-shot', 'earthquake', 'swords-dance'],
  Flying: ['gust', 'air-slash', 'roost'], Psychic: ['confusion', 'psychic', 'hypnosis'], Bug: ['bug-bite', 'x-scissor', 'string-shot'],
  Rock: ['rock-throw', 'rock-slide', 'iron-defense'], Ghost: ['lick', 'shadow-ball', 'will-o-wisp'], Dragon: ['twister', 'dragon-claw', 'dragon-dance'],
  Dark: ['bite', 'crunch', 'swords-dance'], Steel: ['metal-claw', 'iron-head', 'iron-defense'], Fairy: ['fairy-wind', 'moonblast', 'charm'],
}
/** What a type teaches those who are not of it, so nobody is stuck with one kind of hit. */
const COVER: Record<string, string> = {
  Normal: 'bite', Fire: 'rock-throw', Water: 'powder-snow', Electric: 'metal-claw', Grass: 'mud-shot', Ice: 'water-gun', Fighting: 'rock-throw', Poison: 'bite', Ground: 'rock-throw',
  Flying: 'metal-claw', Psychic: 'fairy-wind', Bug: 'lick', Rock: 'mud-shot', Ghost: 'confusion', Dragon: 'ember', Dark: 'karate-chop', Steel: 'rock-throw', Fairy: 'confusion',
}

export interface Learn { id: string; at: number }
/** Every move this form can know, with the level it learns each at, lowest first. */
export function learnset(form: string): Learn[] {
  const r = SPECIES[form]
  if (!r) return [{ id: 'quick-attack', at: 1 }, { id: 'protect', at: 1 }]
  const [l1, h1, o1] = KIT[r.t] ?? KIT.Normal
  const second = r.t2 ? KIT[r.t2] : null
  const out: Learn[] = [{ id: l1, at: 1 }, { id: 'protect', at: 1 }, { id: o1, at: 6 }]
  if (second) out.push({ id: second[0], at: 9 })
  else out.push({ id: r.t === 'Normal' ? 'bite' : 'quick-attack', at: 9 })
  out.push({ id: COVER[r.t] ?? 'quick-attack', at: 13 }, { id: h1, at: 16 })
  if (second) out.push({ id: second[2], at: 22 }, { id: second[1], at: 28 })
  else out.push({ id: 'swords-dance', at: 22 }, { id: 'recover', at: 28 })
  const seen = new Set<string>()
  return out.filter((x) => !seen.has(x.id) && seen.add(x.id)).sort((a, b) => a.at - b.at)
}
export const knows = (form: string, lv: number): string[] => learnset(form).filter((x) => x.at <= lv).map((x) => x.id)

/** The four it goes out with when nobody has chosen: its light hit, its best heavy, something that is not damage, and Protect. */
export function defaultKit(form: string, lv: number): string[] {
  const all = knows(form, lv)
  const of = (k: MoveRec['kind'][]) => all.filter((id) => k.includes(MOVE_LIST[id].kind))
  const lights = of(['light']), heavies = of(['heavy']), other = of(['status', 'setup', 'heal'])
  const pick = [lights[0], heavies[0], other[0], 'protect', lights[1], heavies[1], other[1], lights[2]].filter((x): x is string => Boolean(x))
  return [...new Set(pick)].slice(0, 4)
}
/** The kit it really takes: what was chosen, if it still knows it, topped up from the default. */
export function kitOf(form: string, lv: number, chosen?: readonly string[]): string[] {
  const all = new Set(knows(form, lv))
  const kept = (chosen ?? []).filter((id) => all.has(id))
  return chosen && kept.length ? kept.slice(0, 4) : defaultKit(form, lv)
}
