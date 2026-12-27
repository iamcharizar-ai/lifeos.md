// Where today's rows stand, on made-up lists.
import test from 'node:test'
import assert from 'node:assert/strict'
import { inOrder, moved, partOf, remember, type Row } from '../src/lib/routines/order.ts'
import { readPlan } from '../src/lib/routines/check.ts'
import type { Block, Item, Plan } from '../src/lib/routines/rules.ts'
const h = (key: string, block?: Block): Row => ({ key, habit: true, ...(block ? { block } : {}) }), x = (key: string, block?: Block, until?: Row['until']): Row => ({ key, ...(block ? { block } : {}), ...(until ? { until } : {}) })
const keys = (r: Row[]) => r.map((y) => y.key).join(' '), item = (id: string, block?: Block): Item => ({ id, name: id, emoji: '⭐', tier: 'basic', rule: { k: 'gap', days: 7 }, ...(block ? { block } : {}) })
const P = (o: Partial<Plan> = {}): Plan => ({ v: 1, from: '2027-01-01', routines: {}, items: [], marks: {}, ...o })
const DAY = [h('brush', 'morning'), h('tea', 'morning'), h('gym', 'gym'), h('read', 'evening'), x('weigh', 'waking'), x('r:nails', 'morning'), x('r:oil', 'evening'), x('planning', 'evening'), x('t:a', undefined, 'top'), x('r:cardio', 'gym', { under: 'gym' })]

test('never arranged, it is as it always was: tasks on top, each at the end of its part, planning last, cardio under gym', () => assert.equal(keys(inOrder(DAY, [], true)), 't:a weigh brush tea r:nails gym r:cardio read r:oil planning'))
test('a place is after what stood before it, or the nearest of those that is here', () => {
  const o = ['brush', 'r:nails', 'r:oil2', 'tea']; assert.equal(keys(inOrder([h('brush', 'morning'), h('tea', 'morning'), x('r:nails', 'morning')], o, true)), 'brush r:nails tea')
  assert.equal(keys(inOrder([h('brush', 'morning'), h('tea', 'morning'), x('r:oil2', 'morning')], o, true)), 'brush r:oil2 tea', 'nails are not due today'); assert.equal(keys(inOrder([h('tea', 'morning'), x('r:nails', 'morning')], o, true)), 'r:nails tea', 'brush is done and gone')
  assert.equal(keys(inOrder([h('brush', 'evening'), h('tea', 'morning'), x('r:nails', 'morning')], o, true)), 'r:nails tea brush', 'it stays in its own part when the one before it leaves')
  assert.equal(keys(inOrder([...DAY, x('r:new', 'evening')], ['read', 'planning'], true)).endsWith('read r:oil r:new planning'), true, 'one that was never moved stands before planning')
})
test('what is not on the list today keeps its place', () => {
  const all = () => true; assert.deepEqual(remember(['a', 'x', 'b', 'y'], ['b', 'a'], all), ['b', 'y', 'a', 'x']); assert.deepEqual(remember(['x', 'a'], ['a'], all), ['x', 'a']); assert.deepEqual(remember(['a', 'gone', 'x'], ['a'], (k) => k !== 'gone'), ['a', 'x']); assert.deepEqual(remember([], ['a'], all), ['a'])
})
test('one step past a row in another part goes into that part; habits, items, tasks and the rest alike', () => {
  const plan = P({ routines: { brush: { block: 'morning', care: 'smile' } }, items: [item('nails', 'morning'), item('oil', 'evening'), item('cardio')] }), was = inOrder(DAY, [], true), lib = ['brush', 'tea', 'gym', 'read']
  const go = (key: string, d: number) => { const k = was.map((r) => r.key), i = k.indexOf(key); k.splice(i, 1); k.splice(i + d, 0, key); return moved(plan, was, k, key, true, lib) }
  assert.equal(go('r:nails', 1).items[0].block, 'gym'); assert.equal(go('r:nails', -1).items[0].block, 'morning'); assert.equal(go('t:a', 1).rows!.in['t:a'], 'waking'); assert.equal(go('weigh', -1).rows!.in.weigh, ''); assert.equal(partOf(go('weigh', -1), 'weigh', 'waking'), undefined); assert.equal(partOf(plan, 'weigh', 'waking'), 'waking')
  assert.deepEqual(go('brush', -1).routines.brush, { block: 'waking', care: 'smile' }); assert.equal(go('r:oil', 0 - 1).items[2].block, 'gym', 'cardio stays where it was seen')
})
test('any run of moves is shown just as it was left, today and after being saved, and a day without half of it changes nothing', () => {
  let s = 11; const rnd = (n: number) => { s = (s * 48271) % 2147483647; return s % n }, lib = ['brush', 'tea', 'gym', 'read']
  for (let run = 0; run < 150; run++) {
    let plan = P({ routines: { brush: { block: 'morning' }, tea: { block: 'morning' }, gym: { block: 'gym' }, read: { block: 'evening' } }, items: [item('nails', 'morning'), item('oil', 'evening'), item('cardio')] }), order = [...lib]
    const rows = (): Row[] => [...order.map((k) => h(k, plan.routines[k]?.block)), x('weigh', partOf(plan, 'weigh', 'waking')), ...plan.items.map((i) => x(`r:${i.id}`, i.id === 'cardio' && !plan.rows ? plan.routines.gym?.block : i.block, i.id === 'cardio' ? { under: 'gym' } : undefined)), x('planning', partOf(plan, 'planning', 'evening')), x('t:a', partOf(plan, 't:a'), 'top')]
    for (let m = 0; m < 14; m++) {
      const parts = order.some((k) => plan.routines[k]?.block), was = inOrder(rows(), plan.rows?.order ?? [], parts), k = was.map((r) => r.key), i = rnd(k.length), to = i + (rnd(2) ? 1 : -1); if (to < 0 || to >= k.length) continue
      const key = k[i]; [k[i], k[to]] = [k[to], k[i]]; plan = readPlan(JSON.parse(JSON.stringify(moved(plan, was, k, key, parts, lib))))!; order = k.filter((y) => lib.includes(y))
      if (!order.some((y) => plan.routines[y]?.block) || !parts) break
      const now = inOrder(rows(), plan.rows!.order, true); assert.equal(keys(now), k.join(' '))
      const some = rows().filter((_, n) => n % 2 === 0), names = new Set(some.map((r) => r.key)); assert.equal(keys(inOrder(some, plan.rows!.order, true)), k.filter((y) => names.has(y)).join(' '))
    }
  }
})
test('a saved order is read, not trusted', () => {
  const r = readPlan({ v: 1, from: '2027-01-01', rows: { order: ['a', 4, 'a', '', 'r:b'], in: { weigh: 'day', planning: '', x: 'noon' } } })!; assert.deepEqual(r.rows, { order: ['a', 'r:b'], in: { weigh: 'day', planning: '' } }); assert.ok(!('rows' in readPlan({ v: 1, from: '2027-01-01' })!)); assert.ok(!('rows' in readPlan({ v: 1, from: '2027-01-01', rows: 5 })!))
})
