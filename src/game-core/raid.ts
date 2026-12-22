// Who is in the Max Den, how strong, and what beating them gives (the journey). Pure.
//
// A new one every Monday, always in its Gigantamax form. Three stars, one after another, each paid once a week; losing costs the trip and nothing else. The week's
// quest (boss.ts), worked at with real tasks, is beside this and unchanged. A fight here is a trip numbered from RAID_N: which week, which star, which try.
import type { Entrant } from './battle.ts'
import { rng, SHARDS } from './economy.ts'
import { mondayOf } from './facts.ts'
import { biomeOfForm, type Biome } from './places.ts'
import { SPECIES } from './species.ts'

export const RAID_N = 30_000_000_000
export const STARS = 3
const TRIES = 100
export interface RaidKey { week: number; star: number; tries: number }
const weekIndex = (day: string): number => Math.round((Date.parse(mondayOf(day) + 'T12:00:00Z') - Date.parse('2026-10-05T12:00:00Z')) / 604_800_000)
export const isRaidTrip = (n: number): boolean => n >= RAID_N && n < 40_000_000_000
export const raidNumber = (day: string, star: number, tries: number): number => RAID_N + ((weekIndex(day) + 100) * 10 + star) * TRIES + (tries % TRIES)
export function readRaidNumber(n: number): RaidKey | null {
  if (!isRaidTrip(n)) return null
  const x = Math.floor((n - RAID_N) / TRIES), star = x % 10
  return star < STARS ? { week: Math.floor(x / 10) - 100, star, tries: (n - RAID_N) % TRIES } : null
}
const GIANTS = Object.keys(SPECIES).filter((id) => SPECIES[id].gm && SPECIES[SPECIES[id].gm!]).sort()
/** No giant comes back until all the others have been. */
export function giantOf(week: number): string {
  const n = GIANTS.length, round = Math.floor((week + 100) / n), r = rng(`dens:${round}`), order = [...GIANTS]
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  return order[(week + 100) % n]
}
export const denPlace = (form: string): Biome => biomeOfForm(form)
/** Levels over (or under) your strongest, by star. */
export const STAR_LV = [-8, -2, 4]
export const raidFoe = (k: Pick<RaidKey, 'week' | 'star'>, best: number): Entrant => ({ uid: 'raid', form: SPECIES[giantOf(k.week)].gm!, lv: Math.max(5, Math.min(80, best + STAR_LV[k.star])) })
export interface RaidPrize { coins: number; gems: number; items: [string, number][] }
export const raidPrize = (k: Pick<RaidKey, 'week' | 'star'>): RaidPrize =>
  k.star === 0 ? { coins: 200, gems: 0, items: [['great-ball', 3]] } : k.star === 1 ? { coins: 0, gems: 0, items: [['rare-candy', 1], [SHARDS[((k.week % SHARDS.length) + SHARDS.length) % SHARDS.length], 1]] } : { coins: 0, gems: 15, items: [['ultra-ball', 3]] }
/** This week's, as it stands: stars won, and tries at the next. */
export interface RaidState { week: number; stars: number; tries: number; /** every giant beaten: from then on yours of that kind can take the same form */ known: string[] }
export const weekOfRaid = weekIndex
