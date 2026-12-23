// The card about the game at the top of Life OS: what today earned, what earns the next trip, and nothing the game would not agree with.
import test from 'node:test'
import assert from 'node:assert/strict'
import { tripsCard } from '../src/lib/tripsCard.ts'
import type { Game } from '../src/game-core/fold.ts'
const game = (trips: Record<string, unknown> = {}): Game => ({ today: { garden: {} }, dex: {}, egg: null, moveCharge: 0, trips: { on: true, bank: 0, from: {}, open: ['shore'], quests: { now: null }, wind: { bank: 0 }, ...trips } }) as unknown as Game
const P = [{ tag: 'code', name: 'LeetCode', emoji: '💻' }, { tag: 'fitness', name: 'Gym', emoji: '🏋️' }], lit = (c: ReturnType<typeof tripsCard>) => c.slots.filter((s) => s.on).map((s) => s.key)
test('a badge for each thing that gives a trip, lit when it has; only pillars you have', () => {
  const c = tripsCard(game({ bank: 2, from: { steps: 1, fitness: 1 } }), P, 6200, { done: 1, of: 12 })
  assert.deepEqual(c.slots.map((s) => s.key), ['steps0', 'steps1', 'code', 'fitness', 'chores']); assert.deepEqual(lit(c), ['steps0', 'fitness']); assert.equal(c.say, '2 trips to spend'); assert.equal(c.go, 'map'); assert.equal(c.hint, 'LeetCode for another trip')
})
test('the hint is the nearest: a short walk, then a few habits, then a pillar, then a long walk', () => {
  const h = (from: object, steps: number | undefined, done: number, pillars = P) => tripsCard(game({ from }), pillars, steps, { done, of: 12 }).hint
  assert.equal(h({}, 3000, 5), '2,000 more steps for another trip'); assert.equal(h({}, 500, 5), '1 more habit for another trip'); assert.equal(h({}, 500, 0), 'LeetCode for another trip'); assert.equal(h({}, 500, 0, []), '4,500 more steps for another trip')
  assert.equal(h({ steps: 2, code: 1, fitness: 1, chores: 1 }, 12000, 9), null); assert.equal(h({ steps: 1 }, undefined, 0, []), '6 more habits for another trip', 'steps not read are not guessed')
})
test('all earned and spent says so; a second wind is shown; before the adventure there is only the door to it', () => {
  assert.equal(tripsCard(game({ from: { steps: 2, code: 1, fitness: 1, chores: 1 } }), P, 12000, { done: 9, of: 12 }).say, 'Every trip earned today'); assert.equal(tripsCard(game({ wind: { bank: 2 } }), P, 0, { done: 0, of: 0 }).winds, 2)
  const old = tripsCard(game({ on: false, bank: 3 }), P, 9000, { done: 1, of: 2 }); assert.deepEqual([old.say, old.slots.length, old.hint], ['A new adventure is waiting', 0, null]); assert.equal(tripsCard(game({ on: false }), P, 0, { done: 0, of: 0 }, '2026-12-24').say, 'Your adventure begins in the morning')
})
