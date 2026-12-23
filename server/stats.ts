// GET /api/stats with the private key in `Authorization: Bearer`: every reading Google Health has for the last 90 days (they take Google no longer than 30), read from Google there and
// then. Nothing is written to the ledger and nothing is kept but a copy in this function's memory for a few minutes. The key is the one behind the private
// AI links (AI_SNAPSHOT_TOKEN, ai-http.ts), which already opens the same readings.
import { addDays, type FetchLike } from '../bridge/health.ts'
import { readStats, type Stats } from '../bridge/stats.ts'
import { NO_STORE, authorize } from './ai-http.ts'
import { accessToken, today } from './health-shared.ts'

const FRESH_MS = 5 * 60_000
const DAYS = 90
let kept: { at: number; day: string; stats: Promise<Stats> } | null = null
const say = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: { ...NO_STORE, 'Content-Type': 'application/json' } })
const fetcher: FetchLike = (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20_000) })

export async function GET(req: Request): Promise<Response> {
  // only the header: a key in an address ends up in logs and history
  const auth = req.headers.get('authorization') ? authorize(new Request('https://x/', { headers: { authorization: req.headers.get('authorization')! } })) : 'denied'
  if (auth !== 'ok') return say(auth === 'off' ? 503 : 401, { message: auth === 'off' ? 'The server has no private key set.' : 'That key does not open this.' })
  const day = today()
  const one = kept && kept.day === day && Date.now() - kept.at < FRESH_MS ? kept : (kept = { at: Date.now(), day, stats: accessToken().then((t) => readStats(t, addDays(day, 1 - DAYS), day, fetcher)) })
  try { return say(200, await one.stats) } catch (err) {
    if (kept === one) kept = null; console.log(`stats read failed: ${err instanceof Error ? err.message : String(err)}`)
    return say(502, { message: 'Google Health could not be read. Try again in a minute.' })
  }
}
