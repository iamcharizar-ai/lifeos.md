import test from 'node:test'
import assert from 'node:assert/strict'
import { dayAfter, foldTasks, newTask, noTasks, planning, taskKey, tasksToday } from '../src/lib/taskList.ts'
import { itemsToday, listOf, stepKey, type Plan } from '../src/lib/routines/rules.ts'
import { readPlan } from '../src/lib/routines/check.ts'
import { readOffer, startOffer } from '../src/lib/routines/store.ts'
import { isActiveOn, notYet } from '../src/config/habits.ts'
const T = '2027-01-10', plus = (n: number) => new Date(Date.parse(T + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), row = (type: string, day: string, payload: object) => ({ type, day, at: `${day}T05:00:00.000Z`, payload: payload as Record<string, unknown> })
test('a task stands from its day until it is ticked, then only for the rest of that day', () => {
  const t = foldTasks(noTasks(), [row('task', plus(-3), { id: 'aaaa', text: '  Buy   an SD card ' }), row('task', plus(1), { id: 'bbbb', text: 'Later' }), row('task', T, { id: 'cccc', text: 'Now', how: 'x' })]), on = (d: string, ticks = {}) => tasksToday(t, ticks, d).map((x) => `${x.text}${x.done ? '*' : ''}`)
  assert.deepEqual(on(T), ['Buy an SD card', 'Now']); assert.deepEqual(on(plus(1)), ['Buy an SD card', 'Now', 'Later']); const ticks = { [T]: { [taskKey('aaaa')]: 'x' } }; assert.deepEqual(on(T, ticks), ['Buy an SD card*', 'Now']); assert.deepEqual(on(plus(1), ticks), ['Now', 'Later'])
})
test('rows in any order, twice, or broken: the same list; one taken off stays off', () => {
  const rows = [row('task_gone', T, { id: 'aaaa' }), row('task', T, { id: 'aaaa', text: 'Gone' }), row('task', T, { id: 'bbbb', text: 'Here' }), row('task', T, { id: 'bbbb', text: 'Changed?' }), row('task', T, { id: '!!', text: 'x' }), row('task', T, { id: 'dddd', text: ' ' }), row('task', 'soon', { id: 'eeee', text: 'x' })], a = foldTasks(noTasks(), rows)
  assert.deepEqual(tasksToday(a, {}, T).map((x) => x.text), ['Here']); assert.equal(foldTasks(a, rows), a); assert.deepEqual(tasksToday(foldTasks(noTasks(), [rows[1], rows[0]]), {}, T), []); assert.equal(newTask('aaaa', '  '), null); assert.equal(newTask('aaaa', 'x'.repeat(500))!.text.length, 120)
})
test('a checklist waits for what is left over days, and the next round starts clean', () => {
  const plan = readPlan({ v: 1, from: '2027-01-01', routines: {}, marks: {}, items: [{ id: 'restock', name: 'Restock', list: true, rule: { k: 'gap', days: 28, first: '2027-01-03' }, steps: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }] }] }) as Plan, it = plan.items[0], k = (s: string) => stepKey('restock', s); assert.equal(it.list, true)
  const left = (ticks: Record<string, Record<string, string>>, d: string) => listOf(it, ticks, d).filter((x) => !x.on.length).map((x) => x.step.text), ticks: Record<string, Record<string, string>> = { '2027-01-03': { [k('a')]: 'x' } }
  assert.equal(itemsToday(plan, {}, '2027-01-02').length, 0); assert.deepEqual(left(ticks, '2027-01-08'), ['B']); assert.equal(itemsToday(plan, ticks, '2027-01-08').length, 1, 'still there days later')
  ticks['2027-01-08'] = { [k('b')]: 'x', 'r:restock': 'x' }; assert.deepEqual(left(ticks, '2027-01-08'), []); assert.equal(itemsToday(plan, ticks, '2027-01-09').length, 0); assert.equal(itemsToday(plan, ticks, '2027-02-05').length, 1); assert.deepEqual(left(ticks, '2027-02-05'), ['A', 'B'])
})
test('a card for every night that lapses with its day never says it has been waiting; one that carries still does', () => {
  const nightly = (carry?: false) => readPlan({ v: 1, from: '2027-01-01', routines: {}, marks: {}, items: [{ id: 'bed', name: 'Bed', rule: { k: 'days', on: [0, 1, 2, 3, 4, 5, 6], ...(carry === false ? { carry } : {}) } }] }) as Plan
  assert.equal(itemsToday(nightly(false), {}, T)[0].since, null); assert.equal(itemsToday(nightly(), {}, T)[0].since, plus(-9))
})
test('a habit the plan starts later is off the list until that day, keeps what it had, and loading the file twice changes nothing', () => {
  const offer = readOffer({ title: 'x', habits: [{ ref: 'photo', is: ['Photo'], from: plus(9) }], plan: { v: 1, from: T, routines: {}, marks: {}, items: [] } })!, had = [{ id: 'p', name: 'Photo', emoji: 'x', tier: 'basic' as const, spans: [{ from: plus(-30), to: null }] }]
  const once = startOffer(offer, had, [], T).habits[0], twice = startOffer(offer, [once], [], T).habits[0]
  assert.deepEqual(once.spans, [{ from: plus(-30), to: T }, { from: plus(9), to: null }]); assert.deepEqual(twice.spans, once.spans)
  assert.ok(isActiveOn(once, plus(-1)) && !isActiveOn(once, T) && !isActiveOn(once, plus(8)) && isActiveOn(once, plus(9))); assert.ok(notYet(once, plus(8)) && !notYet(once, plus(9)))
  assert.deepEqual(startOffer(offer, [once], [], plus(12)).habits[0].spans, once.spans, 'loaded after its day, it is left alone')
})
test('Planning is done when the next day has been planned, and comes back once that day is here', () => {
  const plan = row('planned', plus(1), { n: 1 }), t = foldTasks(noTasks(), [plan, row('task', plus(1), { id: 'aaaa', text: 'Call' }), row('task', plus(2), { id: 'bbbb', text: 'Not yet' })])
  assert.equal(planning(noTasks(), T).at, null); assert.equal(planning(t, T).at, plan.at); assert.deepEqual(planning(t, T).tasks.map((x) => x.text), ['Call']); assert.equal(planning(t, plus(1)).at, null, 'the next evening it is asked again'); assert.equal(planning(t, plus(-1)).at, null)
  assert.equal(foldTasks(t, [plan]), t); assert.equal(foldTasks(noTasks(), [row('planned', 'soon', {})]).plans.soon, undefined)
  // a tick by hand means nothing to it, and what was not done stands on the next day and the one after
  assert.equal(planning(foldTasks(noTasks(), [row('tick', plus(1), { habitId: 'planning' })]), T).at, null); assert.deepEqual(tasksToday(t, {}, plus(2)).map((x) => x.text), ['Call', 'Not yet'])
})
test('Claude adds, lists and removes, with the key only; a connector to share has no such tool', async () => {
  const key = 'test-token-0123456789-abcdefghij'; Object.assign(process.env, { AI_SNAPSHOT_TOKEN: key, SUPABASE_URL: 'http://ledger.test', SUPABASE_SERVICE_ROLE_KEY: 'service-key' })
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()), rows: Record<string, unknown>[] = [], real = globalThis.fetch
  globalThis.fetch = (async (u: string | URL, i?: RequestInit) => { if (i?.method === 'POST') { const b = JSON.parse(String(i.body)); for (const x of [b].flat()) { assert.match(x.type, /^(task(_gone)?|planned)$/); rows.push({ ...x, inserted_at: x.at }) } return new Response('', { status: 201 }) } const q = new URL(String(u)).searchParams; return new Response(JSON.stringify(q.get('type') === 'eq.config' ? [] : rows), { headers: { 'content-range': `0-${rows.length}/${rows.length}` } }) }) as typeof fetch
  const clock = Date.now; let ahead = 0; Date.now = () => clock() + ahead
  try {
    const { POST } = await import('./mcp.ts'), rpc = async (method: string, params: object = {}, q = '', k = key) => { ahead += 30_000; const r = await POST(new Request(`https://x/api/mcp${q}`, { method: 'POST', headers: { authorization: `Bearer ${k}` }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })); return r.status === 200 ? (await r.json()).result : r.status }, call = async (name: string, args: object = {}, q = '') => { const r = await rpc('tools/call', { name, arguments: args }, q); return { bad: Boolean(r.isError), text: r.content[0].text as string } }
    assert.equal(await rpc('tools/call', { name: 'add_task', arguments: { text: 'x' } }, '', 'wrong-key'), 404); assert.equal(rows.length, 0)
    assert.match((await call('add_task', { text: 'Buy an SD card', details: '64 GB' })).text, /^Added for today/); assert.match((await call('add_task', { text: 'buy an sd card' })).text, /^Already on the list/); assert.equal(rows.length, 1); assert.equal(rows[0].day, now)
    assert.ok((await call('add_task', { text: 'Old', day: '2026-01-01' })).bad); assert.ok((await call('add_task', { text: '' })).bad); assert.ok((await call('add_task', { text: 'x', day: 'friday' })).bad); assert.equal(rows.length, 1)
    const l = JSON.parse((await call('list_tasks')).text); assert.equal(l.onTheList[0].text, 'Buy an SD card'); assert.match((await call('get_today')).text, /One-off tasks[\s\S]*Buy an SD card/)
    const names = (r: { tools: { name: string }[] }) => r.tools.map((t) => t.name); assert.ok(names(await rpc('tools/list')).includes('add_task')); assert.ok(!names(await rpc('tools/list', {}, '?redact=health')).includes('add_task')); assert.ok((await call('add_task', { text: 'y' }, '?redact=health')).bad); assert.equal(rows.length, 1)
    // planning: whole or not at all, never without an answer, nothing twice
    const next = dayAfter(now), n = rows.length; assert.ok((await call('plan_day', { tasks: [{ text: 'x' }] })).bad); assert.ok((await call('plan_day', { day: next })).bad); assert.ok((await call('plan_day', { day: next, tasks: [{ text: 'x' }], nothing: true })).bad); assert.ok((await call('plan_day', { day: dayAfter(next), nothing: true })).bad); assert.ok((await call('plan_day', { day: next, tasks: [{ text: 'x' }, { text: ' ' }] })).bad); assert.ok((await call('plan_day', { day: next, nothing: true }, '?redact=health')).bad); assert.equal(rows.length, n)
    assert.match((await call('plan_day', { day: next, tasks: [{ text: '11:00 Call', details: 'Ask about lids' }, { text: 'Buy an SD card' }, { text: 'Post it' }] })).text, /Planning is ticked.*11:00 Call; Post it.*Already on the list: 1/); assert.deepEqual(rows.slice(n).map((r) => [r.type, r.day]), [['task', next], ['task', next], ['planned', next]])
    const after = JSON.parse((await call('list_tasks')).text); assert.deepEqual(after.planned, [next]); assert.deepEqual(after.later.map((t: { text: string }) => t.text), ['11:00 Call', 'Post it'])
    assert.match((await call('plan_day', { day: now, nothing: true })).text, /Nothing on the list/); assert.equal(rows.length, n + 4)
    assert.match((await call('remove_task', { id: l.onTheList[0].id })).text, /^Taken off/); assert.ok((await call('remove_task', { id: l.onTheList[0].id })).bad); assert.deepEqual(JSON.parse((await call('list_tasks')).text).onTheList, [])
  } finally { globalThis.fetch = real; Date.now = clock }
})
