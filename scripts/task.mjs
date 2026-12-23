// Puts a one-off task on the day in Life OS, through its own MCP server. The key is read from .env.local and never printed.
//   npm run task -- "Buy an SD card" [--day 2027-01-05] [--details "64 GB"]     npm run task -- --list     npm run task -- --remove <id>
//   Tomorrow, once it has been talked through (this is what ticks Planning): npm run task -- --plan 2027-01-06 "11:00 Call the printer :: ask about the lids" "Buy an SD card"
//   and when there is nothing to do that day:                                npm run task -- --plan 2027-01-06 --nothing
import fs from 'node:fs'
import path from 'node:path'
const ROOT = path.resolve(import.meta.dirname, '..'), URL_ = process.env.LIFEOS_MCP ?? 'https://redesign-life-os-ui.vercel.app/api/mcp'
let key = process.env.AI_SNAPSHOT_TOKEN ?? ''
if (!key) try { key = /^AI_SNAPSHOT_TOKEN=(.*)$/m.exec(fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8'))?.[1].trim().replace(/^["']|["']$/g, '') ?? '' } catch { /* said below */ }
if (!key) { console.error('AI_SNAPSHOT_TOKEN is not in .env.local.'); process.exit(1) }
const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1] }
const day = opt('--day'), details = opt('--details'), remove = opt('--remove'), plan = opt('--plan'), list = args.includes('--list'), text = args.filter((a) => !a.startsWith('--')).join(' ')
const each = args.filter((a) => !a.startsWith('--')).map((a) => { const [t, ...d] = a.split(' :: '); return { text: t, ...(d.length ? { details: d.join(' :: ') } : {}) } })
if (!list && !remove && !plan && !text) { console.error('What is the task?  npm run task -- "Buy an SD card"'); process.exit(1) }
const [name, given] = list ? ['list_tasks', {}] : plan ? ['plan_day', { day: plan, tasks: each, ...(args.includes('--nothing') ? { nothing: true } : {}) }] : remove ? ['remove_task', { id: remove }] : ['add_task', { text, ...(day ? { day } : {}), ...(details ? { details } : {}) }]
const res = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: given } }) })
const j = await res.json().catch(() => null), r = j?.result
console.log(r?.content?.[0]?.text ?? `Not done (${res.status}).`); process.exit(r && !r.isError ? 0 : 1)
