// The joins between two phrases that follow each other: the last bar of one straight into the first bar of the next. A piece is lost at the joins, not
// inside the phrases, so each is a small thing to practise of its own. Worked out from the course, never written into it, and logged like any other item.
import { statsOf, rankOf, type Item, type Rank, type ShedState } from './model.ts'

export const JOIN = 'join:'
export const isJoin = (id: string): boolean => id.startsWith(JOIN)
/** Clean days that make a join yours: it is short, and both sides are known already. */
const OWN = 2

function join(a: Item, b: Item): Item | null {
  const near = a.src && b.src && a.src.song === b.src.song && a.src.track === b.src.track && b.src.from === a.src.to + 1
  if (!near && !(a.tab?.length && b.tab?.length) && b.videoStart === undefined) return null
  const target = a.target && b.target ? Math.min(a.target, b.target) : undefined, short = (n: string) => n.split(' · ').at(-1)!
  return {
    id: JOIN + b.id, name: `Join: ${short(a.name)} into ${short(b.name)}`, lane: 'songs', fret: b.fret, kind: 'phrase', part: b.part, collection: b.collection, req: [a.id, b.id], mins: 3, own: OWN,
    ...(target ? { start: Math.round(target * 0.7), target } : {}), why: 'You have both sides. The gap between them is where a piece stops.',
    how: ['Play only the end of the first and the start of the second, round and round.', 'Look at where the hand has to be next before the last note is over.', target ? 'Keep the click going through the join. Slower is fine, stopping is not.' : 'Do not stop between the two. Slower is fine.'],
    ...(near ? { src: { ...b.src!, from: a.src!.to, to: b.src!.from } } : a.tab && b.tab ? { tab: [a.tab.at(-1)!, b.tab[0]] } : { videoStart: Math.max(0, b.videoStart! - 6), videoEnd: b.videoStart! + 8 }),
    tuning: b.tuning, practiceTuning: b.practiceTuning, gear: b.gear, amp: b.amp, time: b.time, inferred: b.inferred,
  }
}
const cache = new WeakMap<readonly Item[], Map<string, Item[]>>()
/** The joins of each song part, by the part's id. */
export function joinsOf(items: readonly Item[]): Map<string, Item[]> {
  let m = cache.get(items); if (m) return m
  m = new Map()
  for (const song of items) if (song.kind === 'song') { const l = items.filter((x) => x.part === song.id), j = l.slice(1).flatMap((b, i) => join(l[i], b) ?? []); if (j.length) m.set(song.id, j) }
  cache.set(items, m); return m
}
export const rankIn = (it: Item, s: ShedState): Rank => rankOf(it, statsOf(it, s))
