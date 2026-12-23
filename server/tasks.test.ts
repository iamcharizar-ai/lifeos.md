import test from 'node:test'
import assert from 'node:assert/strict'
import { foldTasks, newTask, noTasks, taskKey, tasksToday } from '../src/lib/taskList.ts'
import { itemsToday, listOf, stepKey, type Plan } from '../src/lib/routines/rules.ts'
import { readPlan } from '../src/lib/routines/check.ts'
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
test('Claude adds, lists and removes, with the key only; a connector to share has no such tool', async () => {
  const key = 'test-token-0123456789-abcdefghij'; Object.assign(process.env, { AI_SNAPSHOT_TOKEN: key, SUPABASE_URL: 'http://ledger.test', SUPABASE_SERVICE_ROLE_KEY: 'service-key' })
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()), rows: Record<string, unknown>[] = [], real = globalThis.fetch
  globalThis.fetch = (async (u: string | URL, i?: RequestInit) => { if (i?.method === 'POST') { const b = JSON.parse(String(i.body)); assert.match(b.type, /^task(_gone)?$/); rows.push({ ...b, inserted_at: b.at }); return new Response('', { status: 201 }) } const q = new URL(String(u)).searchParams; return new Response(JSON.stringify(q.get('type') === 'eq.config' ? [] : rows), { headers: { 'content-range': `0-${rows.length}/${rows.length}` } }) }) as typeof fetch
  const clock = Date.now; let ahead = 0; Date.now = () => clock() + ahead
  try {
    const { POST } = await import('./mcp.ts'), rpc = async (method: string, params: object = {}, q = '', k = key) => { ahead += 30_000; const r = await POST(new Request(`https://x/api/mcp${q}`, { method: 'POST', headers: { authorization: `Bearer ${k}` }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })); return r.status === 200 ? (await r.json()).result : r.status }, call = async (name: string, args: object = {}, q = '') => { const r = await rpc('tools/call', { name, arguments: args }, q); return { bad: Boolean(r.isError), text: r.content[0].text as string } }
    assert.equal(await rpc('tools/call', { name: 'add_task', arguments: { text: 'x' } }, '', 'wrong-key'), 404); assert.equal(rows.length, 0)
    assert.match((await call('add_task', { text: 'Buy an SD card', details: '64 GB' })).text, /^Added for today/); assert.match((await call('add_task', { text: 'buy an sd card' })).text, /^Already on the list/); assert.equal(rows.length, 1); assert.equal(rows[0].day, now)
    assert.ok((await call('add_task', { text: 'Old', day: '2026-01-01' })).bad); assert.ok((await call('add_task', { text: '' })).bad); assert.ok((await call('add_task', { text: 'x', day: 'friday' })).bad); assert.equal(rows.length, 1)
    const l = JSON.parse((await call('list_tasks')).text); assert.equal(l.onTheList[0].text, 'Buy an SD card'); assert.match((await call('get_today')).text, /One-off tasks[\s\S]*Buy an SD card/)
    const names = (r: { tools: { name: string }[] }) => r.tools.map((t) => t.name); assert.ok(names(await rpc('tools/list')).includes('add_task')); assert.ok(!names(await rpc('tools/list', {}, '?redact=health')).includes('add_task')); assert.ok((await call('add_task', { text: 'y' }, '?redact=health')).bad); assert.equal(rows.length, 1)
    assert.match((await call('remove_task', { id: l.onTheList[0].id })).text, /^Taken off/); assert.ok((await call('remove_task', { id: l.onTheList[0].id })).bad); assert.deepEqual(JSON.parse((await call('list_tasks')).text).onTheList, [])
  } finally { globalThis.fetch = real; Date.now = clock }
})
