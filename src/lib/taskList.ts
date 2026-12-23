// One-off tasks: something to do once. Added here, or by Claude through the MCP server (server/mcp.ts); it stands on the day's list from its day on until it
// is ticked or taken off. They are not habits: they pay nothing, are never "missed", and no graph or perfect day knows them.
//   ledger: `task` { id, text, how? } filed under the day it starts, `task_gone` { id }, and the tick is a plain `tick` of `t:<id>`
// Each is a row of its own, so one added elsewhere and one ticked here can never overwrite each other.
export interface Task { id: string; text: string; how?: string; /** the first day it shows */ from: string; at: string }
export interface TaskRow { type: string; day: string; at: string; payload?: Record<string, unknown> | null }
export const TASK = 'task', TASK_GONE = 'task_gone', TASK_MAX = 120, HOW_MAX = 400
export const taskKey = (id: string): string => `t:${id}`
const ID = /^[a-z0-9-]{4,40}$/, text = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

export interface Tasks { all: Record<string, Task>; gone: Record<string, true> }
export const noTasks = (): Tasks => ({ all: {}, gone: {} })
/** Any order, any number of times: the same. The same object when nothing changed. */
export function foldTasks(was: Tasks, rows: readonly TaskRow[]): Tasks {
  let now = was
  for (const r of rows) {
    const id = String(r.payload?.id ?? ''); if (!ID.test(id)) continue
    if (r.type === TASK_GONE && !now.gone[id]) now = { ...now, gone: { ...now.gone, [id]: true } }
    const said = text(r.payload?.text, TASK_MAX), how = text(r.payload?.how, HOW_MAX)
    if (r.type === TASK && said && !now.all[id] && /^\d{4}-\d{2}-\d{2}$/.test(r.day)) now = { ...now, all: { ...now.all, [id]: { id, text: said, ...(how ? { how } : {}), from: r.day, at: r.at } } }
  }
  return now
}
export interface TaskToday extends Task { key: string; done: boolean }
/** What stands on the list today, the one waiting longest first. One ticked on an earlier day is gone; one ticked today is still there, done. */
export function tasksToday(t: Tasks, ticks: Readonly<Record<string, Readonly<Record<string, unknown>>>>, today: string): TaskToday[] {
  const open = Object.values(t.all).filter((x) => !t.gone[x.id] && x.from <= today); if (!open.length) return []
  const past = new Set(Object.keys(ticks).filter((d) => d < today).flatMap((d) => Object.keys(ticks[d]).filter((k) => k.startsWith('t:'))))
  return open.flatMap((x) => { const key = taskKey(x.id); return past.has(key) ? [] : [{ ...x, key, done: Boolean(ticks[today]?.[key]) }] }).sort((a, b) => (a.from + a.at < b.from + b.at ? -1 : 1))
}
/** What to send for a new one, or null when there is nothing to do in it. */
export function newTask(id: string, said: string, how = ''): Record<string, string> | null {
  const t = text(said, TASK_MAX), h = text(how, HOW_MAX); return t ? { id, text: t, ...(h ? { how: h } : {}) } : null
}
