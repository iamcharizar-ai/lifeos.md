// What Life OS says about today's guitar: what is next, where you stopped, and what last got better. The coach's own answers, from the shared core.
import { targetFor } from '../woodshed-core/coach.ts'
import { COLLECTIONS, ITEMS, STAGES } from '../woodshed-core/course.ts'
import { findItem } from '../woodshed-core/season.ts'
import { deedsOf, lately } from '../woodshed-core/deeds.ts'
import { FEEL_NAME, daysBetween, statsOf, type ShedState } from '../woodshed-core/model.ts'
export interface GuitarCard { title: string; line: string; stopped?: string; gain?: string; done: number; of: number }
export function guitarCard(s: ShedState, session: readonly string[], day: string): GuitarCard {
  const isDone = (id: string) => Boolean(s.logs[id]?.[day]?.done), done = session.filter(isDone).length, next = session.map(findItem).find((it) => it && !isDone(it.id))
  let last: { id: string; day: string; at: string } | null = null
  for (const [id, logs] of Object.entries(s.logs)) for (const [d, l] of Object.entries(logs)) if (l.done && d <= day && (!last || d > last.day || (d === last.day && l.at > last.at))) last = { id, day: d, at: l.at }
  const l = last && s.logs[last.id][last.day], it = last && findItem(last.id), ago = last ? daysBetween(last.day, day) : 0
  const g = lately(deedsOf(ITEMS, STAGES, COLLECTIONS, s), day, 14)
  return {
    title: next ? next.name : session.length ? 'Session done' : 'Nothing in rotation',
    line: next ? targetFor(next, statsOf(next, s)) : session.length ? `All ${session.length} played` : 'Put something back from Road or Songs',
    ...(it && l ? { stopped: `Last: ${it.name}${l.bpm ? ` at ${l.bpm} bpm` : ''}${l.feel !== undefined ? `, ${FEEL_NAME[l.feel].toLowerCase()}` : ''}${ago > 0 ? `, ${ago === 1 ? 'yesterday' : `${ago} days ago`}` : ''}` } : {}),
    ...(g ? { gain: `${g.title}. ${g.line}` } : {}), done, of: session.length,
  }
}
