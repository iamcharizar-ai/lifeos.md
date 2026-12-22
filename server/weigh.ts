// POST /api/weigh {kg}: the weekly weigh-in typed into Life OS. It is created in Google Health first; only when Google
// has taken it does the ledger get the same number, so the two never disagree about a failed save.
// Needs the sign-in (GOOGLE_REFRESH_TOKEN) to include googlehealth.health_metrics_and_measurements.writeonly.
import { MAX_KG, MIN_KG } from '../src/lib/weighLimits.ts'
import { answer, create, fromLifeOs, note, utcOffset } from './google-log.ts'

export async function POST(req: Request): Promise<Response> {
  if (!fromLifeOs(req)) return answer(403, { ok: false, message: 'Only Life OS can save a weight.' })
  const body = (await req.json().catch(() => null)) as { kg?: unknown } | null
  const kg = typeof body?.kg === 'number' ? Math.round(body.kg * 100) / 100 : NaN
  if (!(kg >= MIN_KG && kg <= MAX_KG)) return answer(400, { ok: false, message: 'That is not a weight in kg.' })
  const now = new Date()
  const refused = await create('weight', { weight: { sampleTime: { physicalTime: now.toISOString(), utcOffset: utcOffset(now) }, weightGrams: Math.round(kg * 1000) } }, 'weight')
  if (refused) return refused
  await note({ weightKg: kg }, now)
  return answer(200, { ok: true })
}
