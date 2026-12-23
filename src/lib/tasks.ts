// The one-off tasks as this device knows them (taskList.ts says what they are).
import { useSyncExternalStore } from 'react'
import { foldTasks, noTasks, type TaskRow, type Tasks } from './taskList.ts'

const KEY = 'lifeos.tasks.v1', ears = new Set<() => void>()
let now: Tasks = (() => { try { const k = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Tasks> | null; return k?.all && k.gone ? { all: k.all, gone: k.gone, plans: k.plans ?? {} } : noTasks() } catch { return noTasks() } })()
const get = (): Tasks => now
export const useTasks = (): Tasks => useSyncExternalStore((f) => { ears.add(f); return () => { ears.delete(f) } }, get, get)
export function applyTasks(rows: readonly TaskRow[]): void {
  const next = foldTasks(now, rows); if (next === now) return
  now = next; try { localStorage.setItem(KEY, JSON.stringify(now)) } catch { /* the ledger has it */ } ears.forEach((f) => f())
}
