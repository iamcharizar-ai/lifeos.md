// A new adventure (game-core/adventure.ts) read by Life OS, its snapshot and the Pokedex from the same rows: the same game to the last number, the same
// habits and health as before. Life OS shows no game, but its snapshot still tells one. All made up.   node --test server/adventure.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { buildSnapshot, type Row } from './ai-snapshot.ts'
import { chooseNew, chooseOld, FIRST } from '../src/game-core/adventure.ts'
import { buildFacts } from '../src/game-core/facts.ts'
import { foldGame, type Game } from '../src/game-core/fold.ts'

const store = new Map<string, string>()
Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } })
const { applyGameEvents, getGameLink } = await import('../src/lib/gameLink.ts')
const at = new URL('../../pokedex/tools/newcomer.mjs', import.meta.url), here = existsSync(at)
const { newcomer } = here ? await import(at.href) : { newcomer: null }, { ingest } = here ? await import(new URL('../../pokedex/src/lib/ingest.ts', import.meta.url).href) : { ingest: null }

/** The game as it folds from what its link holds and the shared rows. */
function strip(rows: Row[], config: Row, today: string): Game {
  applyGameEvents(rows as never)
  const link = getGameLink(), base = ingest(rows, config, today), { uses, boss, marks, journey, save } = link.game(today)
  return foldGame(buildFacts({ habits: base.habits, ticks: base.ticks, arbor: base.arbor, shed: base.shed, lists: link.lists, body: link.body, uses, boss, marks, journey, ...(save ? { save } : {}), today }))
}
test('what Life OS holds, its snapshot and the Pokedex are in the same adventure on every day of it', { skip: !here && 'the pokedex repo is not beside this one' }, () => {
  const { rows, config, days, eve, id } = newcomer({ life: 'steady', starter: 'squirtle', n: 6 })
  const day = (n: number) => new Date(Date.parse(`${eve}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
  const back: Row = { id: 'back', device: 'phone', at: `${day(6)}T20:00:00.000Z`, inserted_at: `${day(6)}T20:00:00.000Z`, day: day(6), type: 'item_use', payload: { ...chooseOld(id, FIRST, new Date()), tz: 0 } }
  const all = [...rows, back]
  for (const [d, who] of [[eve, FIRST], [day(1), id], [day(6), id], [day(7), FIRST]] as const) {
    const pokedex = foldGame(buildFacts(ingest(all, config, d))), snap = buildSnapshot([config, ...all], { tz: 'UTC', now: new Date(`${d}T15:00:00Z`), days: 3 }).game
    assert.deepEqual(strip(all, config, d), pokedex, `${d}: the strip`); assert.equal(getGameLink().game(d).id, who)
    assert.deepEqual([snap.partner.form, snap.partner.level, snap.wallet.coins, snap.wallet.gems, snap.graduated, snap.dex.owned], [pokedex.partner.form, pokedex.level, pokedex.wallet.coins, pokedex.wallet.gems, pokedex.graduates.length, Object.values(pokedex.dex).filter((x) => x.own).length], `${d}: the snapshot`)
  }
  assert.deepEqual(foldGame(buildFacts(ingest(rows, config, day(6)))), days[5].game)
})
