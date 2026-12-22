// Life OS's one line about the game: what it says, in which order, and that every link lands on a screen the Pokédex knows.
import test from 'node:test'
import assert from 'node:assert/strict'
import { goTo, nextUp } from '../src/lib/nextUp.ts'
import type { Game } from '../src/game-core/fold.ts'
const game = (o: Record<string, unknown> = {}, trips: Record<string, unknown> = {}): Game => ({ today: { garden: {} }, dex: {}, egg: null, moveCharge: 0, ...o, trips: { on: true, bank: 0, open: ['shore'], quests: { now: null, begun: 0, done: [] }, ...trips } }) as unknown as Game
const quest = (signs: number) => ({ now: { id: 1, key: 'blue-orb', form: 'kyogre', place: 'shore', signs, need: 3, hp: 1, tries: 0 }, begun: 1, done: [] })
test('before the journey it says the older game\'s few things, and never offers a trip', () => {
  assert.deepEqual(nextUp(game({ moveCharge: 3 }, { on: false, bank: 4 })), { say: 'Choose a move · 3 of 4', go: '' }); assert.equal(nextUp(game({}, { on: false, bank: 4 })), null)
  assert.equal(goTo('https://x.y/', ''), 'https://x.y/'); assert.equal(goTo('https://x.y/', 'garden'), 'https://x.y/?go=garden#garden', 'the older app opens its garden from the hash')
})
test('what ends tonight first, then the search, then trips', () => {
  assert.equal(nextUp(game({ today: { garden: { meal: true, waterMl: 500 } } }, { bank: 3 }))?.say, 'A picnic is ready')
  assert.equal(nextUp(game({ today: { garden: { meal: true, picnic: {}, waterMl: 500 } } }, { bank: 3 }))?.go, 'garden')
  assert.equal(nextUp(game({ today: { garden: { waterMl: 500, berry: 'x' } } }, { bank: 1 }))?.say, '1 trip to spend')
  assert.match(nextUp(game({}, { bank: 2, quests: quest(1) }))!.say, /^Look for signs/); assert.match(nextUp(game({}, { bank: 2, quests: quest(3) }))!.say, /^A legend is at/)
  assert.equal(nextUp(game({}, { bank: 2, open: [], quests: quest(1) }))?.go, 'map'); assert.equal(nextUp(game({}, { quests: quest(1) })), null)
})
test('nothing to do is nothing said', () => { assert.equal(nextUp(game()), null); assert.equal(nextUp(game({ moveCharge: 2, today: { garden: {}, technique: {} } })), null) })
test('the link keeps the address it was given', () => { assert.equal(goTo('https://example.test/', 'quests'), 'https://example.test/?go=quests'); assert.equal(goTo('https://example.test/?a=1', 'map'), 'https://example.test/?a=1&go=map') })
