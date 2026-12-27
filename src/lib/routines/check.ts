// A plan can come from another device or be written by hand, so it is read, not trusted: what cannot be understood is left out, never half-used.
import { BLOCKS, CARES, type Block, type Care, type Count, type Item, type Mark, type Pace, type Plan, type Routine, type Rule, type Step, type Weekday } from './rules.ts'

type Raw = Record<string, unknown>
const obj = (v: unknown): Raw | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : null)
const str = (v: unknown, max = 400): string | undefined => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined)
const int = (v: unknown, lo: number, hi: number): number | undefined => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : undefined)
export const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
const ID = /^[a-z0-9][a-z0-9-]{0,60}$/
const days = (v: unknown): Weekday[] | undefined => { const d = Array.isArray(v) ? [...new Set(v.filter((x): x is Weekday => int(x, 0, 6) !== undefined))] : []; return d.length ? d : undefined }
const words = (v: unknown): string[] | undefined => { const w = Array.isArray(v) ? v.flatMap((x) => str(x) ?? []) : []; return w.length ? w : undefined }
const block = (v: unknown): Block | undefined => (BLOCKS as readonly unknown[]).includes(v) ? (v as Block) : undefined
const care = (v: unknown): Care | undefined => ((CARES as readonly unknown[]).includes(v) ? (v as Care) : undefined)
/** Only what is there: `undefined` never becomes a key, so two plans that say the same are the same text. */
const some = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T

export function readRule(v: unknown): Rule | undefined {
  const r = obj(v); if (!r) return undefined
  const first = isDay(r.first) ? r.first : undefined
  switch (r.k) {
    case 'days': { const on = days(r.on); return on && some({ k: 'days' as const, on, carry: r.carry === false ? (false as const) : undefined }) }
    case 'gap': { const n = int(r.days, 1, 3650); return n === undefined ? undefined : some({ k: 'gap' as const, days: n, first }) }
    case 'course': { const times = int(r.times, 1, 400), gap = int(r.gap, 1, 400) ?? 1; return times === undefined ? undefined : some({ k: 'course' as const, times, gap, first }) }
    case 'stages': {
      const list = (Array.isArray(r.list) ? r.list : []).flatMap((x): Pace[] => { const p = obj(x), name = str(p?.name, 60), on = days(p?.days), gap = int(p?.gap, 1, 60); return name && (on || gap) ? [some({ name, days: on, gap: on ? undefined : gap })] : [] })
      const a = obj(r.ask), text = str(a?.text), yes = str(a?.yes, 40), no = str(a?.no, 40)
      return list.length && a && text && yes && no ? some({ k: 'stages' as const, list, ask: { after: int(a.after, 1, 400) ?? 28, text, yes, no, again: int(a.again, 1, 400) ?? 14 }, back: str(r.back, 60), slip: r.slip === true ? (true as const) : undefined }) : undefined
    }
    default: return undefined
  }
}
const num = (v: unknown, lo: number, hi: number): number | undefined => (typeof v === 'number' && v >= lo && v <= hi ? v : undefined)
function readPace(v: unknown): Step['pace'] {
  const p = obj(v), i = num(p?.in, 1, 20), o = num(p?.out, 1, 20), m = num(p?.minutes, 1, 60)
  return i && o && m ? { in: i, out: o, minutes: m } : undefined
}
function readSteps(v: unknown): Step[] | undefined {
  const seen = new Set<string>(), out: Step[] = []
  for (const x of Array.isArray(v) ? v : []) {
    const s = obj(x), id = str(s?.id, 61), text = str(s?.text, 120)
    if (!s || !id || !ID.test(id) || seen.has(id) || !text) continue
    // a rule that is there and cannot be read must not turn a step for some days into one for every day
    if (s.rule !== undefined && !readRule(s.rule)) continue
    seen.add(id); out.push(some({ id, text, how: str(s.how), star: s.star === true ? (true as const) : undefined, rule: readRule(s.rule), on: days(s.on), care: care(s.care), group: str(s.group, 60), instead: str(s.instead, 61), unless: words(s.unless), notAfter: words(s.notAfter), cycle: words(s.cycle), pace: readPace(s.pace) }))
  }
  return out.length ? out : undefined
}
const load = (v: unknown): Routine['load'] => { const l = obj(v); return l ? some({ also: str(l.also, 80), before: isDay(l.before) ? l.before : undefined }) : undefined }
export function readPlan(v: unknown): Plan | null {
  const p = obj(v); if (!p || p.v !== 1 || !isDay(p.from)) return null
  const routines: Record<string, Routine> = {}, marks: Record<string, Mark> = {}, items: Item[] = [], counts: Count[] = [], seen = new Set<string>()
  for (const [id, x] of Object.entries(obj(p.routines) ?? {})) { const r = obj(x); if (r) { const got = some({ block: block(r.block), care: care(r.care), steps: readSteps(r.steps), load: load(r.load) }); if (Object.keys(got).length) routines[id] = got } }
  for (const x of Array.isArray(p.items) ? p.items : []) {
    const i = obj(x), id = str(i?.id, 61), name = str(i?.name, 80), rule = readRule(i?.rule)
    if (!i || !id || !ID.test(id) || seen.has(id) || !name || !rule) continue
    seen.add(id); items.push(some({ id, name, emoji: str(i.emoji, 12) ?? '⭐', block: block(i.block), tier: i.tier === 'core' || i.tier === 'standard' ? i.tier : ('basic' as const), care: care(i.care), rule, steps: readSteps(i.steps), how: str(i.how), cycle: words(i.cycle), delay: i.delay === true ? (true as const) : undefined, list: i.list === true ? (true as const) : undefined }))
  }
  for (const x of Array.isArray(p.counts) ? p.counts : []) { const c = obj(x), id = str(c?.id, 61), name = str(c?.name, 60), steps = (Array.isArray(c?.steps) ? c.steps : []).filter((n): n is number => int(n, 0, 99) !== undefined); if (id && ID.test(id) && name && steps.length) counts.push({ id, name, steps }) }
  for (const [k, x] of Object.entries(obj(p.marks) ?? {})) { const m = obj(x); if (m) { const got = some({ stage: int(m.stage, 0, 20), since: isDay(m.since) ? m.since : undefined, quiet: isDay(m.quiet) ? m.quiet : undefined, askAt: isDay(m.askAt) ? m.askAt : undefined }); if (Object.keys(got).length) marks[k] = got } }
  const o = obj(p.rows), order = [...new Set((Array.isArray(o?.order) ? o.order : []).flatMap((k) => str(k, 160) ?? []))].slice(0, 1000)
  const inside = Object.fromEntries(Object.entries(obj(o?.in) ?? {}).flatMap(([k, b]) => (b === '' || block(b) ? [[k, b as Block | '']] : [])))
  return { v: 1, from: p.from, routines, items, ...(counts.length ? { counts } : {}), marks, ...(order.length ? { rows: { order, in: inside } } : {}) }
}
