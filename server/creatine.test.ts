import test from 'node:test'
import assert from 'node:assert/strict'
import { creatineOf, creatineWord } from '../src/lib/creatine.ts'
import { readPlan } from '../src/lib/routines/check.ts'
import { startOffer, readOffer } from '../src/lib/routines/store.ts'
const T = '2027-03-01', back = (n: number) => new Date(Date.parse(T + 'T12:00:00Z') - n * 864e5).toISOString().slice(0, 10)
const ticks = (id: string, ...r: [number, number][]) => { const t: Record<string, Record<string, string>> = {}; for (const [a, b] of r) for (let n = a; n >= b; n--) (t[back(n)] ??= {})[id] = 'x'; return t }
const c = (t: Record<string, Record<string, string>>, l = {}) => creatineOf('creatine', l, t, T)
test('four weeks daily is about full, a month without is about empty', () => {
  const full = c(ticks('creatine', [28, 1])); assert.ok(full.pct >= 94 && full.pct <= 96, String(full.pct)); assert.ok(c(ticks('creatine', [100, 31])).pct <= 20); assert.equal(c({}).pct, 0); assert.equal(c({}).ever, false); assert.equal(c({}).left, 29)
})
test('one miss costs little and never sets it back to nothing; today is not a miss until it is over', () => {
  const all = c(ticks('creatine', [80, 1])).pct, one = c(ticks('creatine', [80, 2])); assert.ok(all - one.pct <= 6 && one.pct > 90); assert.equal(one.missed, 1); assert.equal(c(ticks('creatine', [80, 1])).missed, 0); assert.ok(c(ticks('creatine', [80, 0])).pct >= all); assert.equal(c(ticks('creatine', [80, 0])).left, 0); assert.equal(creatineWord(c(ticks('creatine', [80, 0]))), 'Muscles full')
})
test('what was ticked with the protein before it was split counts, and nothing of it after', () => {
  const t = ticks('protein', [28, 0]); assert.ok(c(t, { also: 'protein', before: back(0) }).pct >= 94); assert.equal(c(t, { also: 'protein' }).pct, 0); assert.ok(c(t, { also: 'protein', before: back(14) }).pct < 45)
})
test('a plan carries it, onto the ids the library has, and nonsense is left out', () => {
  const plan = { v: 1, from: '2026-12-24', routines: { creatine: { load: { also: 'protein', before: '2026-12-24' } }, x: { load: { before: 'soon' } } }, items: [], marks: {} }; assert.deepEqual(readPlan(plan)!.routines.creatine.load, { also: 'protein', before: '2026-12-24' }); assert.deepEqual(readPlan(plan)!.routines.x.load, {})
  const h = (id: string, name: string, to: string | null) => ({ id, name, emoji: '·', tier: 'standard' as const, spans: [{ from: '2026-01-01', to }] })
  const s = startOffer(readOffer({ title: 't', habits: [{ ref: 'protein', is: ['Protein + creatine'], name: 'Protein shake' }, { ref: 'creatine', is: ['Creatine'], name: 'Creatine', tier: 'standard' }], shelve: [], plan })!, [h('p-1', 'Protein + creatine', null), h('c-9', 'Creatine', '2026-10-01')], [], T)
  assert.equal(s.plan.routines['c-9'].load!.also, 'p-1'); assert.equal(s.habits.length, 2, 'the shelved one comes back with its past')
})
