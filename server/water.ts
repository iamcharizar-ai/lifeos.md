// POST /api/water {ml}: one drink, from the Water window (a 500 ml bottle when it does not say).
// Needs the sign-in (GOOGLE_REFRESH_TOKEN) to include googlehealth.nutrition.writeonly (and nutrition.readonly).
import { BOTTLE_ML, DRINK_MAX, DRINK_MIN } from '../src/lib/vitalHabits.ts'
import { answer, create, fromLifeOs, note, utcOffset } from './google-log.ts'
import { knownVitals, sync, today } from './health-shared.ts'

/** Today's total as Google has it now, by way of the ledger; a failed read falls back to what the ledger already held. */
async function drunk(day: string): Promise<number> {
  await sync({ from: day, to: day, kinds: ['hydration'] }).catch(() => {})
  let ml = 0
  for (const r of await knownVitals(day).catch(() => [])) if (r.day === day && typeof r.payload?.waterMl === 'number') ml = r.payload.waterMl
  return ml
}

export async function POST(req: Request): Promise<Response> {
  if (!fromLifeOs(req)) return answer(403, { ok: false, message: 'Only Life OS can log water.' })
  const body = (await req.json().catch(() => null)) as { ml?: unknown } | null, ml = body?.ml === undefined ? BOTTLE_ML : typeof body.ml === 'number' ? Math.round(body.ml) : NaN
  if (!(ml >= DRINK_MIN && ml <= DRINK_MAX)) return answer(400, { ok: false, message: `A drink is ${DRINK_MIN} to ${DRINK_MAX} ml.` })
  // the total before this drink, read first: Google may take a moment to include it afterwards
  const before = await drunk(today())
  const now = new Date(), start = new Date(now.getTime() - 60_000)
  const interval = { startTime: start.toISOString(), startUtcOffset: utcOffset(start), endTime: now.toISOString(), endUtcOffset: utcOffset(now) }
  const refused = await create('hydration-log', { hydrationLog: { interval, amountConsumed: { milliliters: ml } } }, 'water')
  if (refused) return refused
  await note({ waterMl: before + ml }, now)
  return answer(200, { ok: true, waterMl: before + ml })
}
