// The order of today's rows. Pure. Habits keep theirs in the library; everything else that can stand between them (what comes round, a task, the weigh-in,
// planning, cardio) keeps its place here, as the list was when it was last arranged. Most of it is not there on most days, so a place is not a number: it is
// "after this one, or the nearest before it that is here today". What was never moved goes to the end of its part of the day.
import { BLOCKS, itemKey, type Block, type Plan } from './rules.ts'

export interface Row {
  key: string
  block?: Block
  habit?: true
  /** where it goes until it is moved: `top` over everything, or right under that row */
  until?: 'top' | { under: string }
}
/** What comes after everything else in the evening unless it was moved. */
export const PLANNING = 'planning'
const rank = (b: Block | undefined): number => (b ? BLOCKS.indexOf(b) : -1)

/** Today's rows from top to bottom. `parts`: the day is shown in its parts, so a row never leaves its own. */
export function inOrder(rows: readonly Row[], order: readonly string[], parts: boolean): Row[] {
  const habits = rows.filter((r) => r.habit), out = parts ? [...habits].sort((a, b) => rank(a.block) - rank(b.block)) : [...habits], pos = new Map(order.map((k, i) => [k, i]))
  const others = rows.filter((r) => !r.habit), same = (a: Row, b: Row): boolean => !parts || a.block === b.block
  for (const r of others.filter((x) => pos.has(x.key)).sort((a, b) => pos.get(a.key)! - pos.get(b.key)!)) {
    let n = -1
    for (let i = pos.get(r.key)! - 1; i >= 0 && n < 0; i--) { const j = out.findIndex((x) => x.key === order[i]); if (j >= 0 && same(out[j], r)) n = j + 1 }
    // nothing before it is here: first in its part
    if (n < 0) { n = parts ? out.findIndex((x) => rank(x.block) >= rank(r.block)) : 0; if (n < 0) n = out.length }
    out.splice(n, 0, r)
  }
  for (const r of others.filter((x) => !pos.has(x.key))) {
    const under = typeof r.until === 'object' ? out.findIndex((x) => x.key === (r.until as { under: string }).under) : -1
    let n = 0
    if (under >= 0) n = under + 1
    else if (r.until !== 'top') {
      if (parts && r.block) { out.forEach((x, i) => { if (x.block && rank(x.block) <= rank(r.block)) n = i + 1 }); if (r.key !== PLANNING && n > 0 && out[n - 1].key === PLANNING) n-- }
      else if (r.key === PLANNING) n = out.length
    }
    out.splice(n, 0, r)
  }
  return out
}

/** `seen` as it stands now, with what is not on the list today still after what it stood after. */
export function remember(old: readonly string[], seen: readonly string[], known: (key: string) => boolean): string[] {
  const out = [...seen], here = new Set(seen)
  old.forEach((k, i) => {
    if (here.has(k) || !known(k)) return
    let n = 0
    for (let j = i - 1; j >= 0; j--) { const at = out.indexOf(old[j]); if (at >= 0) { n = at + 1; break } }
    out.splice(n, 0, k); here.add(k)
  })
  return out
}

/** One row dragged or nudged: `next` is the list with it in its new place. It takes the part of the row it passed, and the whole list is remembered as it stands. */
export function moved(plan: Plan, was: readonly Row[], next: readonly string[], key: string, parts: boolean, habits: readonly string[]): Plan {
  const by = new Map(was.map((r) => [r.key, r])), a = was.findIndex((r) => r.key === key), b = next.indexOf(key), passed = a === b ? undefined : by.get(next[b > a ? b - 1 : b + 1])
  const blockOf = (r: Row): Block | undefined => (r.key === key && parts && passed ? passed.block : r.block)
  const routines = { ...plan.routines }, set = new Map(was.filter((r) => !r.habit).map((r) => [r.key, blockOf(r)])), me = by.get(key)
  if (me?.habit && blockOf(me) !== me.block) { const { block: _, ...rest } = routines[key] ?? {}, to = blockOf(me), r = { ...rest, ...(to ? { block: to } : {}) }; if (Object.keys(r).length) routines[key] = r; else delete routines[key] }
  const items = plan.items.map((it) => { const k = itemKey(it.id); if (!set.has(k) || set.get(k) === it.block) return it; const { block: _, ...rest } = it, to = set.get(k); return { ...rest, ...(to ? { block: to } : {}) } })
  const isItem = new Set(plan.items.map((it) => itemKey(it.id))), lib = new Set(habits), special = [...set].filter(([k]) => !isItem.has(k))
  // a task is gone for good once it is done, so only today's are kept; the weigh-in and planning come back
  const lasts = (k: string): boolean => lib.has(k) || isItem.has(k) || k === PLANNING || k === 'weigh'
  const kept = Object.entries(plan.rows?.in ?? {}).filter(([k]) => lasts(k))
  return { ...plan, routines, items, rows: { order: remember(plan.rows?.order ?? [], next, lasts), in: { ...Object.fromEntries(kept), ...Object.fromEntries(special.map(([k, v]) => [k, v ?? ''])) } } }
}
/** The part a row that is neither a habit nor an item was moved to, else the one it comes with. */
export const partOf = (plan: Plan | null, key: string, own?: Block): Block | undefined => { const b = plan?.rows?.in[key]; return b === undefined ? own : b || undefined }
