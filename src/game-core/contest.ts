// Pokemon Contests: looking after yourself, in the game's own words. Contests were never about strength, and neither are these: a ribbon pays coins and gems and
// is worn on the Trainer page, a day well looked after is one heart for the partner, and nothing here helps in a battle.
//
// Life OS says how much of each part was done on a day (`care` on the day's list: 0 to 1, for the parts that had anything that day). It never says what was done.
// Ribbons count days, all told, never days in a row: a missed day costs nothing but itself.
import type { Feat, Reward } from './legacy/economy.ts'

export const CARES = ['skin', 'hair', 'body', 'smile'] as const
export type Care = (typeof CARES)[number]
export type CareDay = Partial<Record<Care, number>>
/** A part counts for the day from here up, so one small step left out does not lose it. */
export const CARE_DAY = 0.6
export const CONTESTS: Record<Care, { name: string; what: string; days: [number, number, number, number] }> = {
  skin: { name: 'Beauty', what: 'Skincare', days: [7, 21, 50, 100] },
  // washes come three times a week, the rest every day: a rank takes about as many weeks in each
  hair: { name: 'Coolness', what: 'Hair', days: [3, 9, 21, 43] },
  body: { name: 'Toughness', what: 'Body care', days: [7, 21, 50, 100] },
  smile: { name: 'Cuteness', what: 'Teeth', days: [7, 21, 50, 100] },
}
export const RANKS = ['Normal', 'Super', 'Hyper', 'Master'] as const
const PAYS: Reward[] = [{ coins: 300 }, { coins: 600, gems: 15 }, { coins: 1000, gems: 30, items: { 'full-incense': 1 } }, { coins: 2000, gems: 60, items: { 'rare-candy': 2 } }]
export const contestKey = (c: Care): string => `contest:${c}`
export const ribbonId = (c: Care, rank: number): string => `ribbon-${c}-${rank}`
export const RIBBONS: Feat[] = CARES.flatMap((c) => RANKS.map((r, i): Feat => ({ id: ribbonId(c, i), name: `${CONTESTS[c].name} Ribbon${i ? ` ${r}` : ''}`, text: `${CONTESTS[c].what} looked after on ${CONTESTS[c].days[i]} days`, group: 'contest', key: contestKey(c), n: CONTESTS[c].days[i], reward: PAYS[i] })))

/** Read off a day's list row: only parts there are, only shares that are shares. Null when there is nothing. */
export function readCare(raw: unknown): CareDay | null {
  try {
    const o = JSON.parse(String(raw)) as Record<string, unknown> | null, out: CareDay = {}
    for (const c of CARES) { const v = o?.[c]; if (typeof v === 'number' && v >= 0 && v <= 1) out[c] = v }
    return Object.keys(out).length ? out : null
  } catch { return null }
}
export const caredFor = (d: CareDay | undefined): Care[] => CARES.filter((c) => (d?.[c] ?? 0) >= CARE_DAY)
/** Everything that was due that day was looked after. */
export const wellKept = (d: CareDay | undefined): boolean => Boolean(d) && caredFor(d).length > 0 && CARES.every((c) => d![c] === undefined || d![c]! >= CARE_DAY)
