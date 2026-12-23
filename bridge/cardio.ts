// What kind of exercise a day held, from Google Health's `exercise` records. Pure: raw records in, a day's totals out.
//
// Checked against the API's own description (health.googleapis.com discovery, revision 20261217) and its reference pages on 22 Dec 2026:
//   - list is filtered by `exercise.interval.civil_start_time` (`>=` and `<`, a date with an optional time). It is the only filter exercise takes.
//   - a page holds 25 records at most, newest first
//   - reading needs googlehealth.activity_and_fitness.readonly, which the steps read already uses
//   - `reconcile` merges sources but drops `dataSource`, and with it any way to know who wrote a record; so this reads `list` and merges here
//   - how a deleted record shows in `list` is not documented. So nothing here waits for a tombstone: a day is always worked out again whole
//     from the records that are there now, and a record that is gone is simply no longer counted.
//
// Only a recorded session counts. Steps never become cardio, however many there are. Notes, routes and heart rate are never kept: a record
// is reduced to the few fields below and only a day's totals reach the ledger.

/** What a recorded session is. `none` is not training (a sauna, a drive) and leaves no trace. */
export type Sort = 'cardio' | 'walk' | 'strength' | 'mixed' | 'skill' | 'unsorted' | 'none'

const words = (s: string): string[] => s.trim().split(/\s+/)
/** cardio, by the word shown for it */
export const CARDIO: Record<string, string[]> = {
  run: words('RUNNING TREADMILL TRACK_RUN TRAIL_RUN ULTRA_RUNNING INCLINE_RUN STROLLER_RUN SKYRUNNING ORIENTEERING CANICROSS TRACK_AND_FIELD'),
  cycle: words('BIKING OUTDOOR_BIKE STATIONARY_BIKE MOUNTAIN_BIKE GRAVEL_BIKING TRACK_CYCLING CYCLOCROSS BIKEPACKING SPINNING SOULCYCLE ASSAULT_BIKE HAND_CYCLING BMX AQUA_CYCLING UNICYCLING'),
  swim: words('SWIMMING SWIMMING_POOL SWIMMING_OPEN_WATER SWIM_RUN WATER_AEROBICS WATER_JOGGING SYNCHRONIZED_SWIMMING'),
  row: words('ROWING ROWING_MACHINE ROW_HOUSE KAYAKING CANOEING OUTRIGGER_CANOEING DRAGON_BOATING'),
  machine: words('ELLIPTICAL STAIRCLIMBER SKI_ERG'),
  ski: words('CROSS_COUNTRY_SKI ROLLER_SKIING BACKCOUNTRY_SKIING BIATHLON SKIJORING'),
  skip: words('JUMPING_ROPE'),
  aerobic: words('AEROBIC_WORKOUT CARDIO_WORKOUT STEP_AEROBICS STEP_TRAINING DANCE_CARDIO ZUMBA CARDIO_KICKBOXING'),
  multi: words('TRIATHLON DUATHLON AQUATHLON MULTISPORT'),
  sport: words('SOCCER FUTSAL BASKETBALL TENNIS BADMINTON SQUASH RACQUETBALL HANDBALL HOCKEY FIELD_HOCKEY LACROSSE RUGBY NETBALL WATER_POLO ULTIMATE_FRISBEE FOOTBALL_AUSTRALIAN GAELIC_FOOTBALL HURLING CAMOGIE KABADDI SPEED_SKATING ROLLERBLADING'),
}
const OTHER: Record<Exclude<Sort, 'cardio' | 'unsorted'>, string[]> = {
  walk: words('WALKING TREADMILL_WALK POWER_WALKING INCLINE_WALK DOG_WALKING STROLLER_WALK NORDIC_WALKING RACE_WALKING WALK_WITH_WEIGHTS HIKING RUCKING BACKPACKING SNOWSHOEING'),
  strength: words('STRENGTH_TRAINING FUNCTIONAL_STRENGTH_TRAINING WEIGHTLIFTING OLYMPIC_WEIGHTLIFTING POWERLIFTING WEIGHTS FREE_WEIGHTS WEIGHT_MACHINES RESISTANCE_BANDS BODY_WEIGHT CORE_TRAINING ISOMETRIC_TRAINING SANDBAG_TRAINING TRX SLED_PUSH'),
  mixed: words('CIRCUIT_TRAINING CROSS_TRAINING CROSSFIT HIIT INTERVAL_WORKOUT TABATA_WORKOUT BOOTCAMP F45_TRAINING ORANGETHEORY HYROX BARRYS BODY_FIT_TRAINING CARDIO_SCULPT BATTLE_ROPES PLYOMETRICS OBSTACLE_COURSE_RACING LES_MILLS_BODY_COMBAT ONE_REBEL'),
  skill: words('CALISTHENICS GYMNASTICS PARKOUR AEROBATICS TRAMPOLINE YOGA YOGA_ACRO YOGA_AERIAL YOGA_ASHTANGA YOGA_BIKRAM YOGA_HATHA YOGA_KUNDALINI YOGA_POWER YOGA_RESTORATIVE YOGA_VINYASA YOGA_YIN COREPOWER_YOGA Y7_STUDIO PILATES PILATES_REFORMER CLUB_PILATES MAT_PILATES STRETCHING MOBILITY_TRAINING BREAKDANCING CAPOEIRA'),
  none: words('ATV_RIDING CARPENTRY CHILDCARE CLEANING COLD_PLUNGE CONTRAST_THERAPY COOKING DRIVING ESPORTS FOAM_ROLLING GROCERY_SHOPPING HOUSEHOLD_CHORES LAUNDRY MEDITATE MOTORCYCLE MUSICAL_PERFORMANCE PAINTING PRANAYAMA SAUNA SHOWERING STEAM_ROOM TRAIN_TRAVEL'),
}
/** Kinds that name no particular activity: a band's "workout" over a Strong session is that session, not a second one. */
const GENERIC = new Set(['CARDIO_WORKOUT', 'AEROBIC_WORKOUT'])
const KIND_OF = new Map<string, string>(Object.entries(CARDIO).flatMap(([k, ts]) => ts.map((t) => [t, k] as const)))
const SORT_OF = new Map<string, Sort>([...[...KIND_OF.keys()].map((t) => [t, 'cardio'] as const), ...Object.entries(OTHER).flatMap(([s, ts]) => ts.map((t) => [t, s as Sort] as const))])
/** Every type named above, for the test that holds them to the API's own list. */
export const NAMED_TYPES: readonly string[] = [...SORT_OF.keys()]
/** A type this does not know (Google adds them) is `unsorted`: shown as waiting to be named, never guessed at. */
export const sortOf = (type: string): Sort => SORT_OF.get(type) ?? 'unsorted'

/** One recorded session, reduced to what a day's totals need. */
export interface Session {
  id: string
  type: string
  /** the calendar day it began on, where it began */
  day: string
  /** instants, in ms */
  start: number
  end: number
  /** seconds, pauses left out */
  active: number
  meters?: number
  updated: string
  method?: string
  /** Strong wrote it: its own workout, come back */
  strong?: boolean
}
type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})
const secs = (v: unknown): number | undefined => { const m = /^(\d+(?:\.\d+)?)s$/.exec(String(v ?? '')); return m ? Number(m[1]) : undefined }

/** One raw `exercise` data point → a session, or null when it says too little to be one (no type, no times, or it ends before it starts). */
export function sessionOf(raw: unknown): Session | null {
  const o = obj(raw), e = obj(o.exercise), iv = obj(e.interval)
  const start = Date.parse(String(iv.startTime ?? '')), end = Date.parse(String(iv.endTime ?? ''))
  if (typeof e.exerciseType !== 'string' || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null
  // the civil date when it is sent; otherwise the wall clock from the offset beside the instant. Never the server's own zone.
  const c = obj(obj(iv.civilStartTime).date), p = (n: unknown) => String(Number(n) || 0).padStart(2, '0')
  const off = Number.parseFloat(String(iv.startUtcOffset ?? ''))
  if (!c.year && !Number.isFinite(off)) return null
  const day = c.year ? `${c.year}-${p(c.month)}-${p(c.day)}` : new Date(start + off * 1000).toISOString().slice(0, 10)
  const whole = (end - start) / 1000, mm = Number(obj(e.metricsSummary).distanceMillimeters)
  return {
    id: String(o.name ?? '') || `${e.exerciseType}:${start}:${end}`, type: e.exerciseType, day, start, end,
    active: Math.min(whole, secs(e.activeDuration) ?? whole),
    ...(Number.isFinite(mm) && mm > 0 ? { meters: Math.round(mm / 1000) } : {}),
    updated: String(e.updateTime ?? ''),
    ...(typeof obj(o.dataSource).recordingMethod === 'string' ? { method: String(obj(o.dataSource).recordingMethod) } : {}),
    // read once for Strong's own signature (exercise.ts notesFor) and not kept
    ...(typeof e.notes === 'string' && /(^|\n)Logged in Strong\s*$/.test(e.notes) ? { strong: true } : {}),
  }
}

export interface Span { start: number; end: number; /** a cardio session done in Strong, by the exercise type it is: a record over it is that session, whatever the band called it */ as?: string }
/** When Strong's own workouts were, from the ledger: the first and best witness of a gym session. */
export function strongSpans(events: readonly { type: string; payload?: Record<string, unknown> | null }[]): Span[] {
  const gone = new Set(events.filter((e) => e.type === 'workout_delete').map((e) => String(e.payload?.id ?? '')))
  const out = new Map<string, Span>()
  for (const e of events) {
    if (e.type !== 'workout' || typeof e.payload?.gear !== 'string') continue
    try {
      const w = JSON.parse(e.payload.gear) as { id?: string; startedAt?: string; finishedAt?: string }
      const start = Date.parse(w.startedAt ?? ''), end = Date.parse(w.finishedAt ?? '')
      if (w.id && !gone.has(w.id) && end > start) out.set(w.id, { start, end })
    } catch { /* not a workout */ }
  }
  return [...out.values(), ...cardioSpans(events)]
}
/** When cardio was done in Strong. */
function cardioSpans(events: readonly { type: string; payload?: Record<string, unknown> | null }[]): Span[] {
  const gone = new Set(events.filter((e) => e.type === 'cardio_delete').map((e) => String(e.payload?.id ?? ''))), out = new Map<string, Span>()
  for (const e of events) {
    const p = e.payload
    if (e.type !== 'cardio' || typeof p?.id !== 'string' || typeof p.json !== 'string' || gone.has(p.id)) continue
    try {
      const c = JSON.parse(p.json) as { startedAt?: string; finishedAt?: string }, start = Date.parse(c.startedAt ?? ''), end = Date.parse(c.finishedAt ?? '')
      if (end > start) out.set(p.id, { start, end, as: typeof p.google === 'string' && sortOf(p.google) === 'cardio' ? p.google : p.kind === 'run' ? 'TREADMILL' : 'CARDIO_WORKOUT' })
    } catch { /* not a session */ }
  }
  return [...out.values()]
}

/** Do two stretches hold the same session: is half of the shorter one inside the other? */
const same = (a: Span, b: Span): boolean => Math.min(a.end, b.end) - Math.max(a.start, b.start) >= 0.5 * Math.min(a.end - a.start, b.end - b.start)
const METHOD: Record<string, number> = { ACTIVELY_MEASURED: 3, PASSIVELY_MEASURED: 2, DERIVED: 1, MANUAL: 0 }
const SORT_RANK: Record<Sort, number> = { cardio: 5, mixed: 4, skill: 3, walk: 2, unsorted: 1, strength: 0, none: 0 }
/** Which of two records of one session to believe: one that names the activity, then one a device recorded, then the longer. */
const better = (a: Session, b: Session): number =>
  SORT_RANK[sortOf(b.type)] - SORT_RANK[sortOf(a.type)] || Number(GENERIC.has(a.type)) - Number(GENERIC.has(b.type)) || (METHOD[b.method ?? ''] ?? 1) - (METHOD[a.method ?? ''] ?? 1) || b.active - a.active || (a.id < b.id ? -1 : 1)

/**
 * The sessions that count, each once. The record's own id comes first (a corrected record replaces the older copy of itself), then Strong's
 * signature, and only then the clock: two records that share most of their time are one session seen by two devices.
 */
export function distinct(found: readonly Session[], strong: readonly Span[]): Session[] {
  const byId = new Map<string, Session>()
  for (const s of found) { const had = byId.get(s.id); if (!had || s.updated >= had.updated) byId.set(s.id, s) }
  const kept: Session[] = [], gym = strong.filter((w) => !w.as), cardio = strong.filter((w) => w.as)
  // done in Strong as cardio: an uphill walk, a circuit or a nameless workout at that time is that session, so it counts as what it was
  const named = [...byId.values()].map((s) => { const own = s.strong || sortOf(s.type) === 'cardio' && !GENERIC.has(s.type) ? undefined : cardio.find((w) => same(w, s)); return own ? { ...s, type: own.as! } : s })
  for (const s of named.sort(better)) {
    const sort = sortOf(s.type)
    // the gym is Strong's to report: a strength record here is that workout, or one never logged, and either way it is not cardio
    if (s.strong || sort === 'strength' || sort === 'none') continue
    // over a Strong workout, a record that names no activity of its own is that workout seen by the band. A run is still a run.
    if ((sort === 'unsorted' || sort === 'mixed' || GENERIC.has(s.type)) && !cardio.some((w) => same(w, s)) && gym.some((w) => same(w, s))) continue
    if (!kept.some((k) => same(k, s))) kept.push(s)
  }
  return kept
}

/** A day's exercise, as it is written to the ledger. A day with none of a thing has no field for it (see plan.ts for what a measured zero is). */
export interface ExerciseDay {
  cardioMin?: number
  cardioN?: number
  /** metres, over the sessions that recorded a distance */
  cardioM?: number
  /** which, in a word each: "run cycle" */
  cardioKinds?: string
  walkMin?: number
  mixedMin?: number
  /** recorded, but under a name that says nothing: it counts once it is named in Google Health */
  unsortedMin?: number
}
/** Shorter than this is a false start, not a session. */
export const SESSION_MIN = 5

export function exerciseDays(found: readonly Session[], strong: readonly Span[] = []): Record<string, ExerciseDay> {
  const out: Record<string, ExerciseDay> = {}, kinds: Record<string, Set<string>> = {}, sec: Record<string, Partial<Record<Sort, number>>> = {}
  for (const s of distinct(found, strong).sort((a, b) => a.start - b.start)) {
    const sort = sortOf(s.type)
    if (s.active < SESSION_MIN * 60 || sort === 'skill') continue
    ;(sec[s.day] ??= {})[sort] = (sec[s.day][sort] ?? 0) + s.active
    const d = (out[s.day] ??= {})
    if (sort !== 'cardio') continue
    d.cardioN = (d.cardioN ?? 0) + 1
    if (s.meters) d.cardioM = (d.cardioM ?? 0) + s.meters
    ;(kinds[s.day] ??= new Set()).add(KIND_OF.get(s.type)!)
    d.cardioKinds = [...kinds[s.day]].join(' ')
  }
  const min = (n: number | undefined) => (n ? Math.round(n / 60) : undefined)
  for (const [day, t] of Object.entries(sec)) {
    const d = out[day], put = (k: 'cardioMin' | 'walkMin' | 'mixedMin' | 'unsortedMin', v: number | undefined) => { if (v) d[k] = v }
    put('cardioMin', min(t.cardio)); put('walkMin', min(t.walk)); put('mixedMin', min(t.mixed)); put('unsortedMin', min(t.unsorted))
  }
  return out
}
