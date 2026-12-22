// The Pokedex's journey begins from one row in the ledger (game-core/journey.ts): Life OS and its snapshot must read it as the Pokedex does, and keep
// everything won before it. All made up.   node --test server/journey.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSnapshot, type Row } from './ai-snapshot.ts'
import { optIn } from '../src/game-core/journey.ts'

const store = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } })
const { applyGameEvents, getGameLink } = await import('../src/lib/gameLink.ts')

const HABITS = [['leetcode-coding', 'pillar'], ['gym', 'pillar'], ['woodshed-guitar', 'pillar'], ['bed', 'basic']].map(([id, tier]) => ({ id, name: id, emoji: '.', tier, spans: [{ from: '2026-10-01', to: null }] }))
const add = (day: string, n: number) => new Date(Date.parse(day + 'T12:00:00Z') + n * 86_400_000).toISOString().slice(0, 10)
let n = 0
const row = (type: string, day: string, payload: Record<string, unknown> | null, time = '08:00:00', late = 1): Row => { const at = `${day}T${time}.000Z`; return { id: String(++n).padStart(6, '0'), device: 'test', at, day, type, payload, inserted_at: new Date(Date.parse(at) + late * 1000).toISOString() } }
const FIRST = '2026-10-03', LAST = '2027-02-20'
const ledger = (to = LAST): Row[] => { n = 0; const out = [row('config', FIRST, { habits: JSON.stringify(HABITS), deleted: '[]' }, '00:00:00')]; for (let d = FIRST; d <= to; d = add(d, 1)) for (const h of HABITS) out.push(row('tick', d, { habitId: h.id, at: `${d}T08:00:00.000Z` })); return out }
const chosen = (day: string, late = 1): Row => row('item_use', day, { ...optIn(new Date(`${day}T08:00:00Z`)), tz: 330, n: 'j' }, '09:00:00', late)
const at = (day: string, rows: Row[]) => buildSnapshot(rows, { tz: 'Asia/Kolkata', now: new Date(`${day}T12:00:00Z`), days: 5 }).game

test('until it is chosen, work alone beats leaders; from the morning after, the guard waits for a fight', () => {
  const day = '2027-01-15', before = at(day, ledger(day)), same = at(day, [...ledger(day), chosen(day)])
  assert.deepEqual(same, before, 'the day it is chosen is an old day')
  assert.equal(before.league!.wonInBattle, false)
  const later = at(LAST, [...ledger(), chosen(day)]), never = at(LAST, ledger())
  assert.equal(later.league!.wonInBattle, true)
  assert.deepEqual([later.league!.name, later.league!.leader], [before.league!.name, before.league!.leader], 'nobody falls to work any more, and nobody gets up again')
  assert.notDeepEqual([never.league!.name, never.league!.leader], [before.league!.name, before.league!.leader], 'as they would have')
  assert.ok(later.wallet.coins >= before.wallet.coins && later.graduated >= before.graduated)
})
test('a row that waited offline opens the journey after it arrives, so no badge won meanwhile is lost', () => {
  const waited = at(LAST, [...ledger(), chosen('2027-01-15', 20 * 86_400)]), prompt = at(LAST, [...ledger(), chosen('2027-02-04')])
  assert.deepEqual([waited.league!.name, waited.league!.leader], [prompt.league!.name, prompt.league!.leader])
})
test('the app’s own link reads the same first day, from the row the server sent back', () => {
  assert.equal(getGameLink().game('2027-01-20').journey, null)
  applyGameEvents([{ ...chosen('2027-01-15'), inserted_at: undefined }] as never)
  assert.equal(getGameLink().game('2027-01-20').journey, null, 'not until the server has it')
  applyGameEvents([chosen('2027-01-15', 2)] as never)
  assert.equal(getGameLink().game('2027-01-20').journey, '2027-01-16')
})
test('a row with nothing in it is read as saying nothing', () => {
  const rows = ledger('2026-12-01'), odd = [...rows, ...['vitals', 'item_use', 'day_list', 'tick', 'workout', 'config', 'boss_day'].map((t) => row(t, '2026-12-01', null))]
  assert.equal(at('2026-12-01', odd).league!.leader, at('2026-12-01', rows).league!.leader)
})
