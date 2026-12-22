// What the two hand-logging routes (/api/weigh, /api/water) share: who may call them, and creating a point in Google Health.
//
// Guarding: the app has no login, so these take only same-origin requests. That stops other web pages, not someone who
// knows the address and forges the header; the worst they can add is a wrong weight or an extra drink.
import { HEALTH_BASE } from '../bridge/health.ts'
import { DEVICE, WRITE_PATH, WRITE_PREFER, rowId } from '../bridge/plan.ts'
import { accessToken, cfg, sb, today } from './health-shared.ts'

const HEADERS = { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' }
export const answer = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: HEADERS })
const why = (err: unknown): string => (err instanceof Error ? err.message : String(err))

export function fromLifeOs(req: Request): boolean {
  const origin = req.headers.get('origin'), host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  return Boolean(origin && host && origin.replace(/^https?:\/\//, '') === host)
}

/** Seconds the owner's zone is ahead of UTC at `at`, as Google wants it ("19800s"). */
export function utcOffset(at: Date, tz = cfg.tz): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at).map((x) => [x.type, Number(x.value)]))
  return `${Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - at.getTime()) / 1000)}s`
}

/** Create one data point. Null when Google took it; otherwise the answer to send back. */
export async function create(type: string, point: object, scope: string): Promise<Response | null> {
  try {
    const res = await fetch(`${HEALTH_BASE}/users/me/dataTypes/${type}/dataPoints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(point),
      signal: AbortSignal.timeout(15_000),
    })
    const op = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
    if (res.ok && !op.error) return null
    console.log(`log ${type}: Google said ${res.status} ${op.error?.message ?? ''}`)
    return answer(502, { ok: false, message: res.status === 403 ? `Not saved: the Google sign-in cannot write ${scope} yet.` : 'Not saved: Google Health refused it.' })
  } catch (err) {
    console.log(`log ${type} failed: ${why(err)}`)
    return answer(502, { ok: false, message: 'Not saved: Google Health could not be reached.' })
  }
}

/** Give the ledger the number too, so the apps see it at once. If this fails, the next health sync brings it over anyway. */
export async function note(payload: object, now: Date): Promise<void> {
  const day = today()
  const row = { id: rowId(day, payload, now.toISOString()), device: DEVICE, at: now.toISOString(), day, type: 'vitals', payload }
  await sb(WRITE_PATH, { method: 'POST', headers: { Prefer: WRITE_PREFER }, body: JSON.stringify(row) })
    .then((r) => { if (!r.ok) console.log(`log: ledger write ${r.status}`) })
    .catch((err) => console.log(`log: ledger write failed: ${why(err)}`))
}
