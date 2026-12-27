// POST /api/water {ml, at}: one drink, from the Water window (a 500 ml bottle when it does not say), and when it was drunk (now when it does not say:
// one logged without a connection is sent later, and still belongs to its own hour and date).
// Needs the sign-in (GOOGLE_REFRESH_TOKEN) to include googlehealth.nutrition.writeonly (and nutrition.readonly).
import { BOTTLE_ML, DRINK_MAX, DRINK_MIN } from '../src/lib/vitalHabits.ts'
import { answer, create, fromLifeOs, note, utcOffset } from './google-log.ts'
import { cfg, knownVitals, sync } from './health-shared.ts'

/** How late a drink may come in. */
const OLDEST = 2 * 86_400_000
const dateOf = (at: Date): string => new Intl.DateTimeFormat('en-CA', { timeZone: cfg.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at).slice(0, 10)

/** Today's total as Google has it now, by way of the ledger; a failed read falls back to what the ledger already held. */
async function drunk(day: string): Promise<number> {
  await sync({ from: day, to: day, kinds: ['hydration'] }).catch(() => {})
  let ml = 0
  for (const r of await knownVitals(day).catch(() => [])) if (r.day === day && typeof r.payload?.waterMl === 'number') ml = r.payload.waterMl
  return ml
}

export async function POST(req: Request): Promise<Response> {
  if (!fromLifeOs(req)) return answer(403, { ok: false, message: 'Only Life OS can log water.' })
  const body = (await req.json().catch(() => null)) as { ml?: unknown; at?: unknown } | null, ml = body?.ml === undefined ? BOTTLE_ML : typeof body.ml === 'number' ? Math.round(body.ml) : NaN
  if (!(ml >= DRINK_MIN && ml <= DRINK_MAX)) return answer(400, { ok: false, message: `A drink is ${DRINK_MIN} to ${DRINK_MAX} ml.` })
  const now = new Date(), said = body?.at === undefined ? now.getTime() : typeof body.at === 'string' ? Date.parse(body.at) : NaN
  if (!(said > now.getTime() - OLDEST && said < now.getTime() + 300_000)) return answer(400, { ok: false, message: 'Not saved: that time is not right.' })
  const at = new Date(Math.min(said, now.getTime())), day = dateOf(at)
  // the total before this drink, read first: Google may take a moment to include it afterwards
  const before = await drunk(day)
  const start = new Date(at.getTime() - 60_000)
  const interval = { startTime: start.toISOString(), startUtcOffset: utcOffset(start), endTime: at.toISOString(), endUtcOffset: utcOffset(at) }
  const refused = await create('hydration-log', { hydrationLog: { interval, amountConsumed: { milliliters: ml } } }, 'water')
  if (refused) return refused
  await note({ waterMl: before + ml }, new Date(), day)
  return answer(200, { ok: true, waterMl: before + ml })
}
