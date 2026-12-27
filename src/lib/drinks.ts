// A drink counts the moment it is logged; Google hears about it behind that. Saving takes seconds (the server reads the day's total from Google, writes the
// drink, then tells the ledger), so nobody waits for it: the drink is kept on this device and shown as drunk until the ledger says the same.
//
// `want` is the total a drink brings its day to. The day shows whichever is more, that or the ledger's, so a drink is never counted twice when its row
// arrives. The tick and its XP still wait for the ledger. Drinks go one at a time, because the server adds each to the total it reads.
//
//   waiting  not sent yet: another is on its way, or there is no connection. Sent when there is
//   sending  on its way. Found like this when the app opens, nobody knows how it ended: the ledger gets a while to show it
//   saved    Google has it; the ledger's row is about to arrive
//   failed   not saved. Taken off the total, and said so. Never sent again by itself: the same drink could land twice
import { useEffect, useSyncExternalStore } from 'react'

export interface Drink { id: string; ml: number; /** when it was drunk */ at: string; /** the date that was */ day: string; want: number; state: 'waiting' | 'sending' | 'saved' | 'failed'; /** when it got there */ since: number; why?: string }
export type Sent = { ok: true; total?: number } | { ok: false; why: string }

const KEY = 'lifeos.drinks.v1', SETTLE = 120_000, KEEP = 2 * 86_400_000
export const UNSURE = 'No answer came back, so it may or may not be saved. Look at the total before you log it again.'

// ── the rules, on plain lists ──
/** The day's water as it should be shown. */
export function shown(ledger: number | undefined, at: string | undefined, drinks: readonly Drink[], day: string): { ml: number | undefined; at: string | undefined } {
  const mine = drinks.filter((d) => d.day === day && d.state !== 'failed'), top = mine.reduce((n, d) => Math.max(n, d.want), 0)
  return top > (ledger ?? 0) ? { ml: top, at: mine.reduce((a, d) => (d.at > a ? d.at : a), at ?? '') } : { ml: ledger, at }
}
/** One that failed comes off the total, and off what the later ones counted on. */
export const fail = (drinks: readonly Drink[], id: string, why: string, now: number): Drink[] => {
  const i = drinks.findIndex((d) => d.id === id), bad = drinks[i]; if (!bad) return [...drinks]
  return drinks.map((d, k) => (k === i ? { ...d, state: 'failed', why, since: now } : k > i && d.day === bad.day && d.state !== 'failed' ? { ...d, want: d.want - bad.ml } : d))
}
/** What the ledger shows by now needs no keeping; what it never showed is let go, or called failed when nobody said it was saved. */
export function settle(drinks: readonly Drink[], water: Readonly<Record<string, number>>, now: number, onItsWay: string | null): Drink[] {
  let out = drinks.filter((d) => now - Date.parse(d.at) < KEEP && !(d.state === 'saved' && ((water[d.day] ?? 0) >= d.want || now - d.since > SETTLE)))
  for (const d of out) if (d.state === 'sending' && d.id !== onItsWay) {
    if ((water[d.day] ?? 0) >= d.want) out = out.filter((x) => x.id !== d.id)
    else if (now - d.since > SETTLE) out = fail(out, d.id, UNSURE, now)
  }
  return out.length === drinks.length && out.every((d, i) => d === drinks[i]) ? (drinks as Drink[]) : out
}

// ── this device's list ──
const read = (): Drink[] => { try { const l = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(l) ? l : [] } catch { return [] } }
let list: Drink[] = read(), onItsWay: string | null = null
const ears = new Set<() => void>()
const put = (next: Drink[]): void => {
  if (next === list) return
  list = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* no room: kept until the app is closed */ }
  ears.forEach((f) => f())
}
const change = (id: string, x: Partial<Drink>): void => put(list.map((d) => (d.id === id ? { ...d, ...x } : d)))
const online = (): boolean => typeof navigator === 'undefined' || navigator.onLine !== false
/** Two windows of the app share the list: only one may send from it. */
const alone = (f: () => Promise<void>): Promise<void> => (typeof navigator !== 'undefined' && navigator.locks ? navigator.locks.request(KEY, f) : f())

async function post(d: Drink): Promise<Sent> {
  try {
    // keepalive: it still goes out when the app is closed right after the tap
    const res = await fetch('/api/water', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ml: d.ml, at: d.at }), keepalive: true, signal: AbortSignal.timeout(45_000) })
    const a = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; waterMl?: number }
    return res.ok && a.ok ? { ok: true, total: a.waterMl } : { ok: false, why: a.message ?? 'Not saved.' }
  } catch (err) {
    return { ok: false, why: err instanceof Error && err.name === 'TimeoutError' ? UNSURE : 'Not saved: no connection.' }
  }
}
let pumping = false
async function pump(send: (d: Drink) => Promise<Sent>, landed: () => void): Promise<void> {
  if (pumping) return
  pumping = true
  try {
    await alone(async () => {
      if (typeof localStorage !== 'undefined') { const kept = read(); if (kept.length) put(kept) }
      for (let d; online() && (d = list.find((x) => x.state === 'waiting')); ) {
        const { id, want } = d
        onItsWay = id; change(id, { state: 'sending', since: Date.now() })
        const a = await send(d); onItsWay = null
        if (a.ok) { change(id, { state: 'saved', since: Date.now(), want: Math.max(want, a.total ?? 0) }); landed() } else put(fail(list, id, a.why, Date.now()))
      }
    })
  } finally { onItsWay = null; pumping = false }
  // one logged while the last answer was being put away
  if (online() && list.some((d) => d.state === 'waiting')) void pump(send, landed)
}
let landed = (): void => {}
const go = (): void => void pump(post, landed)

const dateOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** Log a drink: it counts from here on. `ledger`: day → the total the ledger holds. */
export function drink(ml: number, ledger: Readonly<Record<string, number>>, now = new Date()): void {
  const day = dateOf(now), had = shown(ledger[day], undefined, list, day).ml ?? 0
  put([...list.filter((d) => d.state !== 'failed'), { id: crypto.randomUUID(), ml, at: now.toISOString(), day, want: had + ml, state: 'waiting', since: now.getTime() }])
  go()
}
/** The ones that failed have been read. */
export const forgive = (): void => { if (list.some((d) => d.state === 'failed')) put(list.filter((d) => d.state !== 'failed')) }

/** The drinks still on their way. `onLanded`: Google took one, so the ledger has a row to fetch. */
export function useDrinks(ledger: Readonly<Record<string, number>>, onLanded: () => void): Drink[] {
  const drinks = useSyncExternalStore((f) => { ears.add(f); return () => { ears.delete(f) } }, () => list, () => list)
  useEffect(() => { landed = onLanded })
  useEffect(() => {
    const look = () => put(settle(list, ledger, Date.now(), onItsWay))
    look()
    if (!drinks.length) return
    const t = window.setInterval(look, 10_000)
    return () => window.clearInterval(t)
  }, [drinks, ledger])
  useEffect(() => {
    go()
    const seen = () => { if (document.visibilityState === 'visible') go() }
    window.addEventListener('online', go); document.addEventListener('visibilitychange', seen)
    return () => { window.removeEventListener('online', go); document.removeEventListener('visibilitychange', seen) }
  }, [])
  return drinks
}
