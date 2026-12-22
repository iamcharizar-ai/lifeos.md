// What practice has added up to: the days something was first played clean, became yours, or came back after a long gap.
// Worked out from the logs alone, so nothing new is stored and an undone log takes its milestone with it. Every app reads the same list.
import { OWN_DAYS, daysBetween, type Item, type ShedState } from './model.ts'

/** One thing worth remembering, in the shape every app shares (Arbor's core/deeds.ts writes the same). */
export interface Deed {
  /** the same deed has the same id on every device */
  id: string
  source: 'woodshed' | 'arbor'
  day: string
  category: 'improvement' | 'personal_record' | 'mastery' | 'completion' | 'consistency'
  /** 1 a good day · 2 worth telling · 3 a milestone */
  size: 1 | 2 | 3
  subject: string
  /** what it is called, and one line on it */
  title: string
  line: string
}
export interface StageLite { n: number; name: string }
export interface CollectionLite { key: string; title: string }

/** Away this long, a clean day says it stayed. */
export const KEPT_DAYS = 30
const span = (a: string, b: string): string => { const d = daysBetween(a, b); return d < 1 ? 'on the first day' : d < 14 ? `after ${d} ${d === 1 ? 'day' : 'days'}` : `after ${Math.round(d / 7)} weeks` }

export function deedsOf(items: readonly Item[], stages: readonly StageLite[], collections: readonly CollectionLite[], s: ShedState): Deed[] {
  const out: Deed[] = [], owned = new Map<string, string>()
  const say = (d: Omit<Deed, 'source'>) => out.push({ source: 'woodshed', ...d })
  for (const it of items) {
    const logs = s.logs[it.id]
    if (!logs) continue
    const days = Object.keys(logs).filter((d) => logs[d].done).sort()
    if (!days.length) continue
    let last: number | undefined, clean = 0, best = 0, cleanBefore: string | undefined, own: string | undefined, prev: string | undefined
    for (const day of days) {
      const l = logs[day]
      if (l.bpm) last = l.bpm
      const bpm = l.bpm ?? last ?? 0, full = l.feel === 2 && (!it.target || bpm >= it.target)
      if (l.feel === 2 && prev && daysBetween(prev, day) >= KEPT_DAYS && own) say({ id: `woodshed:kept:${it.id}:${day}`, day, category: 'consistency', size: 2, subject: it.id, title: it.name, line: `Still clean, ${Math.round(daysBetween(prev, day) / 7)} weeks later.` })
      if (l.feel === 2 && it.target && l.bpm) {
        // one tempo milestone on the way: three quarters of the way there, clean
        const mark = Math.round(it.target * 0.75)
        if (best < mark && l.bpm >= mark && l.bpm < it.target) say({ id: `woodshed:tempo:${it.id}`, day, category: 'improvement', size: 1, subject: it.id, title: it.name, line: `Clean at ${l.bpm} bpm. Full tempo is ${it.target}.` })
        best = Math.max(best, l.bpm)
      }
      if (full) {
        clean++
        if (!cleanBefore) { cleanBefore = day; say({ id: `woodshed:clean:${it.id}`, day, category: 'personal_record', size: it.kind === 'drill' ? 1 : 2, subject: it.id, title: it.name, line: `Played clean${it.target ? ' at full tempo' : ''} for the first time, ${span(days[0], day)}.` }) }
        if (!own && clean >= (it.own ?? OWN_DAYS)) {
          own = day; owned.set(it.id, day)
          say({ id: `woodshed:owned:${it.id}`, day, category: 'mastery', size: it.kind === 'song' ? 3 : 2, subject: it.id, title: it.name, line: it.kind === 'song' ? `The whole part is yours, ${span(days[0], day)}.` : `Yours, ${span(days[0], day)}.` })
        }
      }
      prev = day
    }
  }
  const all = (l: readonly Item[]): string | undefined => (l.length && l.every((x) => owned.has(x.id)) ? l.map((x) => owned.get(x.id)!).sort().at(-1) : undefined)
  for (const st of stages) { const day = all(items.filter((x) => x.fret === st.n)); if (day) say({ id: `woodshed:stage:${st.n}`, day, category: 'completion', size: 3, subject: `stage-${st.n}`, title: `Stage ${st.n}: ${st.name}`, line: 'Everything in it is yours.' }) }
  for (const c of collections) { const parts = items.filter((x) => x.collection === c.key && x.kind === 'song'), day = all(parts); if (day && parts.length > 1) say({ id: `woodshed:song:${c.key}`, day, category: 'completion', size: 3, subject: c.key, title: c.title, line: `Every part of it, ${parts.length} in all.` }) }
  return out.sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : a.size - b.size || (a.id < b.id ? -1 : 1)))
}

/** What to say when someone asks how it is going: the biggest thing of the last while, else the newest. */
export function lately(deeds: readonly Deed[], day: string, within = 21): Deed | null {
  const l = deeds.filter((d) => d.day <= day && daysBetween(d.day, day) <= within)
  return l.reduce<Deed | null>((a, b) => (!a || b.size > a.size || (b.size === a.size && b.day >= a.day) ? b : a), null)
}
