// Pokemon types, as far as the game uses them: which type beats which, which
// of your six domains each type stands for, and from those two, which domains
// a gym leader is weak to. Pure data and three small functions.
import type { Tag } from './rules.ts'

/** attacker → the types it is super effective against (the real chart) */
const BEATS: Record<string, string[]> = {
  Normal: [],
  Fire: ['Grass', 'Ice', 'Bug', 'Steel'],
  Water: ['Fire', 'Ground', 'Rock'],
  Electric: ['Water', 'Flying'],
  Grass: ['Water', 'Ground', 'Rock'],
  Ice: ['Grass', 'Ground', 'Flying', 'Dragon'],
  Fighting: ['Normal', 'Ice', 'Rock', 'Dark', 'Steel'],
  Poison: ['Grass', 'Fairy'],
  Ground: ['Fire', 'Electric', 'Poison', 'Rock', 'Steel'],
  Flying: ['Grass', 'Fighting', 'Bug'],
  Psychic: ['Fighting', 'Poison'],
  Bug: ['Grass', 'Psychic', 'Dark'],
  Rock: ['Fire', 'Ice', 'Flying', 'Bug'],
  Ghost: ['Psychic', 'Ghost'],
  Dragon: ['Dragon'],
  Dark: ['Psychic', 'Ghost'],
  Steel: ['Ice', 'Rock', 'Fairy'],
  Fairy: ['Fighting', 'Dragon', 'Dark'],
}

/** Which domain each type stands for. The same grouping that decides branching evolutions. */
export const TYPE_DOMAIN: Record<string, Tag> = {
  Fighting: 'fitness', Rock: 'fitness', Ground: 'fitness', Steel: 'fitness', Fire: 'fitness', Dragon: 'fitness',
  Psychic: 'code', Electric: 'code', Ghost: 'code',
  Fairy: 'guitar', Normal: 'guitar', Flying: 'guitar',
  Grass: 'arbor', Dark: 'sleep',
  Water: 'routine', Ice: 'routine', Bug: 'routine', Poison: 'routine',
}

/** Does a Pokemon with these types hit this type super effectively? */
export const beats = (attacker: (string | undefined)[], defender: string): boolean =>
  attacker.some((t) => t !== undefined && (BEATS[t] ?? []).includes(defender))

/**
 * The one or two domains a leader of this type is weak to. A domain's claim is
 * the share of its own types that are super effective, so a domain with many
 * types (fitness has six) does not win every time just by having more.
 */
export function weakDomains(type: string): Tag[] {
  const score = new Map<Tag, number>(), size = new Map<Tag, number>()
  for (const [t, d] of Object.entries(TYPE_DOMAIN)) {
    size.set(d, (size.get(d) ?? 0) + 1)
    if ((BEATS[t] ?? []).includes(type)) score.set(d, (score.get(d) ?? 0) + 1)
  }
  return [...score.entries()]
    .map(([d, n]) => [d, n / (size.get(d) as number)] as const)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .slice(0, 2)
    .map(([d]) => d)
}

// ── the whole chart (version 24) ───────────────────────────────────────────
// Until version 24 only "super effective" was needed. Battles also need what a type resists and what does nothing to it.
/** attacker → the types that take half from it, and the types it does nothing to */
const WEAKLY: Record<string, string[]> = {
  Normal: ['Rock', 'Steel'], Fire: ['Fire', 'Water', 'Rock', 'Dragon'], Water: ['Water', 'Grass', 'Dragon'], Electric: ['Electric', 'Grass', 'Dragon'],
  Grass: ['Fire', 'Grass', 'Poison', 'Flying', 'Bug', 'Dragon', 'Steel'], Ice: ['Fire', 'Water', 'Ice', 'Steel'], Fighting: ['Poison', 'Flying', 'Psychic', 'Bug', 'Fairy'],
  Poison: ['Poison', 'Ground', 'Rock', 'Ghost'], Ground: ['Grass', 'Bug'], Flying: ['Electric', 'Rock', 'Steel'], Psychic: ['Psychic', 'Steel'],
  Bug: ['Fire', 'Fighting', 'Poison', 'Flying', 'Ghost', 'Steel', 'Fairy'], Rock: ['Fighting', 'Ground', 'Steel'], Ghost: ['Dark'], Dragon: ['Steel'],
  Dark: ['Fighting', 'Dark', 'Fairy'], Steel: ['Fire', 'Water', 'Electric', 'Steel'], Fairy: ['Fire', 'Poison', 'Steel'],
}
const NOTHING: Record<string, string[]> = { Normal: ['Ghost'], Electric: ['Ground'], Fighting: ['Ghost'], Poison: ['Steel'], Ground: ['Flying'], Psychic: ['Dark'], Ghost: ['Normal'], Dragon: ['Fairy'] }
export const ALL_TYPES: readonly string[] = Object.keys(BEATS)
/** What a hit of this type is multiplied by against these types: 0, a quarter, a half, 1, 2 or 4. */
export const effect = (attack: string, defender: readonly (string | undefined)[]): number =>
  defender.reduce((n, d) => (d === undefined ? n : n * ((NOTHING[attack] ?? []).includes(d) ? 0 : (BEATS[attack] ?? []).includes(d) ? 2 : (WEAKLY[attack] ?? []).includes(d) ? 0.5 : 1)), 1)
