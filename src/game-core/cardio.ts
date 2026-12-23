// Cardio done in Strong (`cardio` rows: `{ id, min, kind, google, at, json }`, taken back by `cardio_delete` `{ id }`), beside what the band recorded.
//
// The band usually records the same session by itself, so the two are never added up: a day's cardio is the larger of the two readings. The bridge
// already gives the band's whole day, each session once and one done in Strong under its right name (Life OS bridge/cardio.ts), so the larger is
// the whole. A session the band missed, or has not sent yet, counts from Strong's word.
export const CARDIO_EVENT = 'cardio'
export const CARDIO_GONE = 'cardio_delete'
/** What Life OS ticks when one is done: the item with the id `cardio` in the plan, if there is one (lib/routines). */
export const CARDIO_ITEM = 'r:cardio'

export interface CardioDone { id: string; day: string; at: string; min: number; kind: string }
type Row = { type: string; day: string; at: string; payload?: Record<string, unknown> | null }
/** Every session Strong logged and nobody deleted, once each. */
export function cardioDone(events: readonly Row[]): CardioDone[] {
  const out = new Map<string, CardioDone>(), gone = new Set<string>()
  for (const e of events) {
    const p = e.payload ?? {}, id = typeof p.id === 'string' ? p.id : ''
    if (!id) continue
    if (e.type === CARDIO_GONE) gone.add(id)
    else if (e.type === CARDIO_EVENT && typeof p.min === 'number' && Number.isFinite(p.min) && p.min > 0) out.set(id, { id, day: e.day, at: typeof p.at === 'string' ? p.at : e.at, min: Math.min(600, p.min), kind: typeof p.kind === 'string' ? p.kind : '' })
  }
  return [...out.values()].filter((c) => !gone.has(c.id))
}
/** day → what Strong logged on it */
export function cardioDays(events: readonly Row[]): Record<string, { min: number; n: number; kinds: string[]; at: string }> {
  const out: Record<string, { min: number; n: number; kinds: string[]; at: string }> = {}
  for (const c of cardioDone(events)) {
    const d = (out[c.day] ??= { min: 0, n: 0, kinds: [], at: c.at })
    d.min += c.min; d.n++; if (c.kind && !d.kinds.includes(c.kind)) d.kinds.push(c.kind); if (c.at < d.at) d.at = c.at
  }
  return out
}
