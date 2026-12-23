// The plan on this device: the newest saved one stands, on every device, as with the habit library (lib/habitConfig.ts). One row in the ledger is one
// whole plan (`routines`). A plan written elsewhere comes in as a file: it changes nothing until it is looked over and started.
import { useSyncExternalStore } from 'react'
import type { Habit, Tier } from '../../config/habits.ts'
import { TIERS, activateOn, archiveOn, habitIdFor, isLive } from '../../config/habits.ts'
import { isTag, type Tag } from '../../game-core/rules.ts'
import { readPlan } from './check.ts'
import { BLOCKS, type Block, type Plan } from './rules.ts'

/** A habit of an offered plan. `is`: the id or any name it may have in the library already; `name`, `emoji` and `tier` are only written over it when given. */
export interface OfferHabit { ref: string; is: string[]; name?: string; emoji?: string; tier?: Tier; domain?: Tag; block?: Block; /** not before this day: it leaves the list until then */ from?: string }
export interface Offer { title: string; habits: OfferHabit[]; shelve: string[]; plan: Plan }
interface Kept { plan: Plan | null; at: string }

const KEY = 'lifeos.plan.v1', EPOCH = '1970-01-01T00:00:00.000Z'
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && Boolean(x.trim())) : [])
export function readOffer(v: unknown): Offer | null {
  const o = v as Partial<Offer> | null, plan = readPlan(o?.plan)
  if (!o || !plan || !Array.isArray(o.habits)) return null
  const habits = o.habits.flatMap((h): OfferHabit[] => (h && typeof h.ref === 'string' && h.ref ? [{ ref: h.ref, is: texts(h.is), ...(typeof h.from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(h.from) ? { from: h.from } : {}), ...(typeof h.name === 'string' && h.name ? { name: h.name.slice(0, 80) } : {}), ...(typeof h.emoji === 'string' && h.emoji ? { emoji: h.emoji.slice(0, 12) } : {}), ...((TIERS as readonly unknown[]).includes(h.tier) ? { tier: h.tier } : {}), ...(typeof h.domain === 'string' && isTag(h.domain) ? { domain: h.domain } : {}), ...((BLOCKS as readonly unknown[]).includes(h.block) ? { block: h.block } : {}) }] : []))
  return habits.length ? { title: typeof o.title === 'string' && o.title ? o.title.slice(0, 80) : 'A new plan', habits, shelve: texts(o.shelve), plan } : null
}

const NOTHING: Kept = { plan: null, at: EPOCH }
function load(): Kept {
  try { const k = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Kept> | null; return k ? { plan: readPlan(k.plan), at: k.at ?? EPOCH } : NOTHING } catch { return NOTHING }
}
let now: Kept = typeof localStorage === 'undefined' ? NOTHING : load()
const ears = new Set<() => void>()
const set = (k: Kept): void => { now = k; try { localStorage.setItem(KEY, JSON.stringify(k)) } catch { /* quota: the ledger has it */ } ears.forEach((f) => f()) }
const listen = (f: () => void) => { ears.add(f); return () => { ears.delete(f) } }

export const getPlan = (): Plan | null => now.plan
export const usePlan = (): Plan | null => useSyncExternalStore(listen, getPlan, getPlan)
export function applyPlan(raw: unknown, at: string): void { const plan = at > now.at ? readPlan(raw) : null; if (plan) set({ plan, at }) }
/** A change made here is always the newest. */
export function savePlan(plan: Plan): Plan { set({ plan, at: new Date(Math.max(Date.now(), Date.parse(now.at) + 1)).toISOString() }); return plan }
export const planRow = (): { plan: Plan; at: string } | null => (now.plan ? { plan: now.plan, at: now.at } : null)

// ── starting an offered plan ──
const plainName = (s: string): string => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim()
/** The habit an offer means: by id, then by any of its names. One still on the checklist is preferred to one on the shelf. */
export function matchHabit(habits: readonly Habit[], names: readonly string[]): Habit | undefined {
  const want = new Set(names.map(plainName)), hits = habits.filter((h) => names.includes(h.id) || want.has(plainName(h.name)))
  return hits.find(isLive) ?? hits[0]
}
export interface Started { habits: Habit[]; plan: Plan; /** for looking it over before it is started */ news: { added: string[]; changed: string[]; shelved: string[] } }
/** The library and the plan as they would be, begun on `today`. Nothing is deleted: what goes, goes to the shelf. */
export function startOffer(offer: Offer, habits: readonly Habit[], reserved: readonly string[], today: string): Started {
  const taken = new Set<string>(), out: Habit[] = [], news: Started['news'] = { added: [], changed: [], shelved: [] }, idOf = new Map<string, string>()
  for (const h of offer.habits) {
    const old = matchHabit(habits.filter((x) => !taken.has(x.id)), [h.ref, ...h.is, ...(h.name ? [h.name] : [])])
    const patch = { ...(h.name ? { name: h.name } : {}), ...(h.emoji ? { emoji: h.emoji } : {}), ...(h.tier ? { tier: h.tier } : {}), ...(h.domain ? { domain: h.domain } : {}) }
    // something only named for its place (a habit another app feeds) is not made up when it is not there
    if (!old && (!h.name || !h.tier)) continue
    const id = old?.id ?? habitIdFor(h.name!, [...habits.map((x) => x.id), ...reserved, ...taken])
    if (!old) { news.added.push(h.name!); out.push({ id, name: h.name!, emoji: h.emoji ?? '⭐', tier: h.tier!, ...(h.domain ? { domain: h.domain } : {}), spans: [{ from: h.from && h.from > today ? h.from : today, to: null }] }) }
    else { if (h.name && h.name !== old.name) news.changed.push(`${old.name} → ${h.name}`); else if (!isLive(old)) news.added.push(old.name); out.push(activateOn({ ...old, ...patch }, today)) }
    taken.add(id); idOf.set(h.ref, id)
  }
  // one that starts later is off the list from today and comes back by itself on its day; what was already done stays counted
  for (const h of offer.habits) { const id = idOf.get(h.ref), i = out.findIndex((x) => x.id === id); if (h.from && h.from > today && i >= 0) out[i] = { ...out[i], spans: [...archiveOn(out[i], today).spans, { from: h.from, to: null }] } }
  const gone = new Set(offer.shelve.flatMap((n) => { const h = matchHabit(habits.filter((x) => isLive(x) && !taken.has(x.id)), [n]); return h ? [h.id] : [] }))
  const rest = habits.filter((h) => !taken.has(h.id)).map((h) => { if (!gone.has(h.id)) return h; news.shelved.push(h.name); return archiveOn(h, today) })
  const routines: Plan['routines'] = {}, marks: Plan['marks'] = {}
  for (const h of offer.habits) { const id = idOf.get(h.ref); if (!id) continue; const r = { ...offer.plan.routines[h.ref], ...(h.block ? { block: h.block } : {}) }; if (r.load?.also) r.load = { ...r.load, also: idOf.get(r.load.also) ?? r.load.also }; if (Object.keys(r).length) routines[id] = r }
  for (const [k, m] of Object.entries(offer.plan.marks)) { const ref = /^s:([^:]+):(.+)$/.exec(k); marks[ref && idOf.has(ref[1]) ? `s:${idOf.get(ref[1])}:${ref[2]}` : k] = m }
  return { habits: [...out, ...rest], plan: { ...offer.plan, from: today, routines, marks }, news }
}

// ── the steps ticked one by one, for the day, on this device: what lasts is written when the routine is finished ──
const STEPS = 'lifeos.steps.v1'
type Progress = { day: string; done: Record<string, string[]> }
let steps: Progress = (() => { try { const p = JSON.parse(localStorage.getItem(STEPS) ?? 'null') as Progress | null; if (p?.day && p.done) return p } catch { /* begun again */ } return { day: '', done: {} } })()
const NONE: string[] = []
export const useProgress = (day: string, owner: string): string[] => useSyncExternalStore(listen, () => (steps.day === day ? steps.done[owner] ?? NONE : NONE))
export function setProgress(day: string, owner: string, ids: string[]): void {
  steps = { day, done: { ...(steps.day === day ? steps.done : {}), [owner]: ids } }
  try { localStorage.setItem(STEPS, JSON.stringify(steps)) } catch { /* only for today */ }
  ears.forEach((f) => f())
}
