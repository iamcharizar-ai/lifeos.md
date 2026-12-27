import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { loadTicks, saveTicks, type Ticks } from './lib/store'
import { useToday } from './lib/day'
import { nextGymDay } from './arbor-core/schedule.ts'
import {
  loadHealth,
  loadMetrics,
  loadWorkouts,
  saveHealth,
  saveMetrics,
  saveWorkouts,
  type HealthMap,
  type MetricsMap,
  type WorkoutMap,
} from './lib/ledger'
import { domainOf, habitIdFor, isActiveOn, isLive, notYet, type Habit, type Tier } from './config/habits'
import {
  commitConfig,
  configWithEdit,
  configWithLinkedHabit,
  configWithLive,
  configWithNewHabit,
  configWithOrder,
  configWithoutHabit,
  configWithoutHabits,
  getConfig,
  useHabits,
  type HabitConfig,
} from './lib/habitConfig'
import { ensureMonths, seedLegacyMonths, setSleepScores } from './lib/monthSnapshot'
import { CATCH_UP_EVENT, useCloudSync } from './lib/cloudSync'
import type { TaskCtx } from './components/TaskRows'
import { applyTasks, useTasks } from './lib/tasks'
import { newTask, planning, tasksToday } from './lib/taskList'
import { TabBar, type Tab } from './components/TabBar'
import { HabitsScreen, type HabitActions } from './screens/HabitsScreen'
import { MonthView } from './components/MonthView'
import type { WeeklyCtx } from './components/WeeklyPanels'
import { REVIEW_ID, reviewDay, reviewsToShow } from './lib/monthReview'
import { commitSundayTasks, isSunday, useSundayTasks, type SundayTask } from './lib/sundayTasks'
import { ARBOR_HABIT, applyArborEvents, isLocked, planToday, useArbor } from './lib/arborLink'
import { arborCard, arborDone } from './lib/arborDay'
import { guitarCard } from './lib/guitarDay'
import { allDeeds, gainsOf } from './lib/gains'
import { AIM_KEY, WEEK_REVIEW_ID, aimNow, aimText, readAim, reviewWeek, weekOf } from './lib/weekReview'
import { mondayOf } from './game-core/facts.ts'
import type { WeekCtx } from './components/WeekReview'
import { GUITAR_HABIT, applyShedEvents, sessionLeft, sessionToday, useShed } from './lib/guitarLink'
import { useFacts } from './lib/facts'
import { applyGameEvents, sleepMeasured, sleepState, useGameLink, withCardio } from './lib/gameLink'
import { CARDIO_ITEM } from './game-core/cardio.ts'
import { getPlan, savePlan, usePlan, type Started } from './lib/routines/store'
import { answered, careToday, itemKey, itemsToday, settled as settledPlan, type Plan, type Shown } from './lib/routines/rules'
import { useSavedWeigh, weighDue } from './lib/weighDay'
import { useHealthCheck, useVitalsRefresh } from './lib/healthCheck'
import { listAdds } from './game-core/events.ts'
import { SLEEP_DONE, SLEEP_HABIT, V13_START } from './game-core/rules.ts'
import { DAY_START_EVENT, clockOf } from './game-core/day.ts'
import { backfillStamp, canEditDay, cellEditable } from './lib/backfill'
import { drink, forgive, shown, useDrinks } from './lib/drinks'
import { STEPS_HABIT, WATER_HABIT, isVitalHabit, tickFixes } from './lib/vitalHabits'
import { addDays } from './game-core/facts.ts'

/** Habits the graph cannot edit by hand: fed by Strong, Arbor, Woodshed or the band, never ticked from here. */
const isHandLocked = (habitId: string): boolean => isLocked(habitId) || habitId === ARBOR_HABIT || habitId === GUITAR_HABIT || habitId === SLEEP_HABIT

export default function App() {
  const [tab, setTab] = useState<Tab>('daily')
  const [ownTicks, setTicks] = useState<Ticks>(() => loadTicks())
  // what Strong's cardio ticks is worked out here and never stored, so a session deleted there is gone here too
  const cardio = useGameLink().cardio
  const ticks = useMemo(() => withCardio(ownTicks, cardio), [ownTicks, cardio])
  const [metrics, setMetrics] = useState<MetricsMap>(() => loadMetrics())
  const [health, setHealth] = useState<HealthMap>(() => loadHealth())
  const [workouts, setWorkouts] = useState<WorkoutMap>(() => loadWorkouts())
  // the waking day: after midnight it stays yesterday until the band reads the night (lib/day.ts)
  const { today, calendar, startsAt } = useToday()
  // `habits` is the whole library, in one canonical order; the checklist is its
  // live slice and the shelf is the rest — same order, two sections.
  const habits = useHabits()
  const live = useMemo(() => habits.filter((h) => isLive(h) && !notYet(h, today)), [habits, today])
  const shelf = useMemo(() => habits.filter((h) => !isLive(h)), [habits])

  useEffect(() => saveTicks(ownTicks), [ownTicks])
  useEffect(() => saveMetrics(metrics), [metrics])
  useEffect(() => saveHealth(health), [health])
  useEffect(() => saveWorkouts(workouts), [workouts])

  const stores = useMemo(
    () => ({ ticks: ownTicks, metrics, health, workouts }),
    [ownTicks, metrics, health, workouts],
  )

  // Phone↔PC sync via Supabase event ledger
  const cloud = useCloudSync({ stores }, { setTicks, setMetrics, setHealth, setWorkouts })

  // Keep the running month's draft current and seal every month behind it.
  // Runs after each change so the draft is always one boot away from being the
  // sealed record — that is what lets habits be deleted without losing history.
  //
  // Held back until the ledger has finished replaying: a fresh device that
  // sealed first would stamp empty months over real history. (An earlier seal
  // from a peer still wins on merge, but not sealing garbage is cheaper.)
  const sleepLink = useGameLink()
  useEffect(() => {
    if (cloud.status === 'connecting') return
    setSleepScores(Object.fromEntries(Object.entries(sleepLink.body).flatMap(([d, b]) => (typeof b.sleepScore === 'number' ? [[d, b.sleepScore]] : []))))
    for (const snap of [...seedLegacyMonths(), ...ensureMonths(habits, ticks, today)])
      cloud.emit('month', { ym: snap.ym, snapshot: JSON.stringify(snap) }, `${snap.ym}-01`)
  }, [habits, ticks, today, cloud, sleepLink])

  // A drag fires onReorder on every frame it crosses a neighbour. Committing
  // locally each time is what makes the rows shove each other around; the cloud
  // only needs where they landed, so that half is coalesced.
  const emitTimer = useRef<number | undefined>(undefined)
  const emitConfig = useCallback(
    (cfg: HabitConfig) =>
      cloud.emit('config', {
        habits: JSON.stringify(cfg.habits),
        deleted: JSON.stringify(cfg.deleted),
      }),
    [cloud],
  )
  useEffect(() => () => window.clearTimeout(emitTimer.current), [])

  const pushConfig = (cfg: HabitConfig | null, coalesce = false) => {
    if (!cfg) return
    const next = commitConfig(cfg)
    window.clearTimeout(emitTimer.current)
    if (!coalesce) return emitConfig(next)
    emitTimer.current = window.setTimeout(() => emitConfig(getConfig()), 500)
  }

  // ── the plan: routines with steps, and what comes round now and then (lib/routines) ──
  const myPlan = usePlan()
  const planTimer = useRef<number | undefined>(undefined)
  const emitPlan = useCallback(() => { const p = getPlan(); if (p) cloud.emit('routines', { plan: JSON.stringify(p) }) }, [cloud])
  const pushPlan = useCallback((next: Plan, coalesce = false) => {
    savePlan(next)
    window.clearTimeout(planTimer.current)
    if (coalesce) planTimer.current = window.setTimeout(() => { planTimer.current = undefined; emitPlan() }, 700)
    else { planTimer.current = undefined; emitPlan() }
  }, [emitPlan])
  // an edit still waiting to go out goes when the page is left
  useEffect(() => {
    const out = () => { if (planTimer.current === undefined) return; window.clearTimeout(planTimer.current); planTimer.current = undefined; emitPlan() }
    window.addEventListener('pagehide', out)
    return () => window.removeEventListener('pagehide', out)
  }, [emitPlan])

  // ── linked habits (Arbor block, Strong-fed Gym) ──
  const arbor = useArbor()
  const { plan, frozen } = useMemo(() => planToday(arbor, today, workouts), [arbor, today, workouts])
  // True once the ledger has replayed successfully (or there is no ledger). It
  // stays true if realtime later drops: everything gated on it only needs the
  // history to have been folded once, and must never act on a half-loaded state.
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    if (cloud.status === 'live' || cloud.status === 'off') setSettled(true)
  }, [cloud.status])

  /** Apply one of our own Arbor events locally, then send it to the ledger. */
  const emitArbor = useCallback(
    (type: 'plan', payload: Record<string, string | number | boolean | null>) => {
      applyArborEvents([{ device: 'local', at: new Date().toISOString(), day: today, type, payload }])
      cloud.emit(type, payload, today)
    },
    [cloud, today],
  )

  // Freeze today's plan once we know no other device already did, so the phone,
  // the desktop and Strong all show the same skills all day.
  useEffect(() => {
    if (!settled || frozen || plan.morning.length + plan.gym.length === 0) return
    emitArbor('plan', { morning: JSON.stringify(plan.morning), gym: JSON.stringify(plan.gym) })
  }, [settled, frozen, plan, emitArbor])

  // Introduce the Arbor block once (second row; drag it wherever it belongs).
  useEffect(() => {
    if (!settled) return
    const cfg = configWithLinkedHabit({ id: ARBOR_HABIT, name: 'Arbor skills', emoji: '🌳', tier: 'pillar' }, 1, today)
    if (cfg) emitConfig(commitConfig(cfg))
  }, [settled, today, emitConfig])

  // Introduce the Woodshed block once (third row; drag it wherever it belongs).
  useEffect(() => {
    if (!settled) return
    const cfg = configWithLinkedHabit({ id: GUITAR_HABIT, name: 'Woodshed', emoji: '🎸', tier: 'pillar' }, 2, today)
    if (cfg) emitConfig(commitConfig(cfg))
  }, [settled, today, emitConfig])

  // Steps and Water, once: two core habits Google Health fills (lib/vitalHabits.ts). Fourth and fifth row, drag them wherever.
  // A habit thrown away later is not brought back (configWithLinkedHabit skips a deleted id).
  useEffect(() => {
    if (!settled) return
    const intro: [Omit<Habit, 'spans'>, number][] = [
      [{ id: STEPS_HABIT, name: 'Steps', emoji: '👟', tier: 'core' }, 3],
      [{ id: WATER_HABIT, name: 'Water', emoji: '💧', tier: 'core' }, 4],
    ]
    for (const [habit, at] of intro) {
      const cfg = configWithLinkedHabit(habit, at, today)
      if (cfg) emitConfig(commitConfig(cfg))
    }
  }, [settled, today, emitConfig])

  // Sleep comes back as a pillar the band fills (version 13): first row, never ticked by hand. Only once: a Sleep habit
  // the user closes again after that is left closed.
  useEffect(() => {
    if (!settled) return
    const cfg = getConfig()
    if (cfg.deleted.includes(SLEEP_HABIT)) return
    const h = cfg.habits.find((x) => x.id === SLEEP_HABIT)
    if (h && (isActiveOn(h, today) || h.spans.some((sp) => sp.to === null || sp.to > V13_START))) return
    const sleep = { id: SLEEP_HABIT, name: 'Sleep', emoji: '🌙', tier: 'pillar' as Tier, domain: 'sleep' as const }
    const rest = cfg.habits.filter((x) => x.id !== SLEEP_HABIT)
    const revived = h ? { ...h, ...sleep, spans: [...h.spans, { from: today, to: null }] } : { ...sleep, spans: [{ from: today, to: null }] }
    emitConfig(commitConfig({ ...cfg, habits: [revived, ...rest], at: new Date().toISOString(), source: 'app' }))
  }, [settled, today, emitConfig])

  // The game's tiers arrived after these habits did: lift the three pillars
  // once, so LeetCode, Gym and Woodshed carry the day's XP. Only ever runs on a
  // library that has no pillar yet, so later edits by hand are never undone.
  useEffect(() => {
    if (!settled || getConfig().habits.some((h) => h.tier === 'pillar')) return
    const lift: Record<string, Tier> = { 'leetcode-coding': 'pillar', gym: 'pillar', [GUITAR_HABIT]: 'pillar', [ARBOR_HABIT]: 'pillar', 'log-diary-plan-english-shadow': 'standard' }
    const habits = getConfig().habits.map((h) => (lift[h.id] ? { ...h, tier: lift[h.id] } : h))
    if (!habits.some((h) => h.tier === 'pillar')) return
    emitConfig(commitConfig({ ...getConfig(), habits, at: new Date().toISOString(), source: 'app' }))
  }, [settled, emitConfig])

  // The Arbor habit ticks itself when a lesson is finished in Arbor, or every planned skill is practised.
  useEffect(() => {
    if (!settled) return
    const all = arborDone(arbor, plan, today)
    if (!all && plan.morning.length === 0) return
    const ticked = Boolean(ticks[today]?.[ARBOR_HABIT])
    if (all === ticked) return
    const at = new Date().toISOString()
    setTicks((prev) => {
      const day = { ...(prev[today] ?? {}) }
      if (all) day[ARBOR_HABIT] = at
      else delete day[ARBOR_HABIT]
      return { ...prev, [today]: day }
    })
    if (all) cloud.emit('tick', { habitId: ARBOR_HABIT, at })
    else cloud.emit('untick', { habitId: ARBOR_HABIT })
  }, [settled, plan, arbor, ticks, today, cloud])

  const arborToday = useMemo(() => arborCard(arbor, plan, today), [arbor, plan, today])

  // ── Guitar: today's Woodshed session ──
  const shed = useShed()
  const { plan: wholeSession, frozen: sessionFrozen } = useMemo(() => sessionToday(shed, today), [shed, today])
  const session = useMemo(() => sessionLeft(shed, wholeSession, today), [shed, wholeSession, today])

  /** Apply one of our own Woodshed events locally, then send it to the ledger. */
  const emitGuitar = useCallback(
    (type: 'guitar' | 'guitar_plan', payload: Record<string, string | number | boolean | null>) => {
      applyShedEvents([{ device: 'local', at: new Date().toISOString(), day: today, type, payload }])
      cloud.emit(type, payload, today)
    },
    [cloud, today],
  )

  // Freeze today's session once we know no other device already did, so it is
  // the same list here and in Woodshed all day.
  useEffect(() => {
    if (!settled || sessionFrozen || wholeSession.length === 0) return
    emitGuitar('guitar_plan', { items: JSON.stringify(wholeSession) })
  }, [settled, sessionFrozen, wholeSession, emitGuitar])

  // The Guitar habit ticks itself when the whole session is logged. It only
  // un-ticks when a log was taken back, so a tick made by hand before the
  // session existed is left alone.
  useEffect(() => {
    if (!settled || session.length === 0) return
    const logs = session.map((id) => shed.logs[id]?.[today])
    const all = logs.every((l) => l?.done)
    const undone = logs.some((l) => l && !l.done)
    const ticked = Boolean(ticks[today]?.[GUITAR_HABIT])
    if (all === ticked || (!all && !undone)) return
    const at = new Date().toISOString()
    setTicks((prev) => {
      const day = { ...(prev[today] ?? {}) }
      if (all) day[GUITAR_HABIT] = at
      else delete day[GUITAR_HABIT]
      return { ...prev, [today]: day }
    })
    if (all) cloud.emit('tick', { habitId: GUITAR_HABIT, at })
    else cloud.emit('untick', { habitId: GUITAR_HABIT })
  }, [settled, session, shed, ticks, today, cloud])

  // A short session finished yesterday while this app was closed: only its short list says that it was the whole of the day, so the tick is put
  // in now, with the time of the last thing played.
  useEffect(() => {
    if (!settled) return
    const day = addDays(today, -1), plan = shed.plans[day]?.items ?? [], list = sessionLeft(shed, plan, day)
    if (list.length === plan.length || ticks[day]?.[GUITAR_HABIT]) return
    const logs = list.map((id) => shed.logs[id]?.[day])
    if (!logs.every((l) => l?.done)) return
    const at = logs.map((l) => l!.at).sort().at(-1)!
    setTicks((prev) => ({ ...prev, [day]: { ...(prev[day] ?? {}), [GUITAR_HABIT]: at } }))
    cloud.emit('tick', { habitId: GUITAR_HABIT, at }, day)
  }, [settled, shed, ticks, today, cloud])

  const link = useGameLink()
  // the weekly weigh-in: the newer of the ledger's weight and one just saved here
  const savedWeigh = useSavedWeigh()
  // a drink counts from the tap; the ledger's row follows (lib/drinks.ts)
  const drinks = useDrinks(link.water, () => window.dispatchEvent(new Event(CATCH_UP_EVENT))), water = shown(link.water[today], link.waterAt[today], drinks, today), lost = drinks.findLast((d) => d.state === 'failed')
  const drinkCtx = { onLog: (ml: number) => drink(ml, link.water), onSeen: forgive, waiting: !navigator.onLine && drinks.some((d) => d.state === 'waiting'), ...(lost ? { lost: { ml: lost.ml, why: lost.why ?? 'Not saved.' } } : {}),
    ...(calendar !== today ? { note: 'It is past midnight, so this counts for the new day’s water.' } : {}) }
  const weighed = savedWeigh && (!link.weigh || savedWeigh.day >= link.weigh.day) ? savedWeigh : link.weigh
  // while Sleep waits for today's reading, ask whether Google has the night (and fetch it if it does)
  const sleepCheck = useHealthCheck(sleepState(link, today) === 'waiting')
  // keep Steps and Water current while one of them is on the checklist and the app is open
  useVitalsRefresh(live.some((h) => isVitalHabit(h.id)))
  const facts = useFacts(habits, ticks, arbor, shed, link, today)
  // Record today's habit list, with each habit's tier and domain. From rules
  // version 17 the latest list of a day stands, so adding, removing or changing
  // a habit here is what the game counts at once; before it, the first list
  // stood and a later one could only add habits. It is written again only when
  // it differs from the one standing, and never the same list twice from this
  // device: two devices with different libraries would otherwise overwrite each
  // other's list for ever.
  useEffect(() => {
    if (!settled || habits.length === 0) return
    const own = habits.filter((h) => isActiveOn(h, today)).map((h) => ({ id: h.id, tier: h.tier, tag: domainOf(h) }))
    if (own.length === 0) return
    // something that came round is on the day's list only once it is done: it pays, and left undone it never costs a perfect day
    const list = [...own, ...(myPlan ? itemsToday(myPlan, ticks, today).filter((x) => x.done).map((x) => ({ id: x.key, tier: x.tier, tag: 'routine' as const })) : [])]
    const stands = link.lists[today]
    // how well each part of looking after yourself went, for the game's contests: how much, never what
    const care = JSON.stringify(myPlan ? careToday(myPlan, ticks, today, new Set(own.map((h) => h.id))) : {}), said = JSON.stringify(link.care[today] ?? {})
    if (!listAdds(stands, list, today) && care === said) return
    const payload = { habits: JSON.stringify(list), ...(care !== said || care !== '{}' ? { care } : {}) }
    const sentKey = `lifeos.listsent.${today}`
    try { const all = payload.habits + care; if (localStorage.getItem(sentKey) === all) return; localStorage.setItem(sentKey, all) } catch { /* private mode: it may be sent once more */ }
    applyGameEvents([{ type: 'day_list', day: today, at: new Date().toISOString(), payload }])
    cloud.emit('day_list', payload, today)
  }, [settled, link.lists, link.care, habits, myPlan, ticks, today, cloud])

  // cardio done last night after this app was closed: yesterday's list gets it too, or it would never pay
  useEffect(() => {
    const y = addDays(today, -1), stands = link.lists[y], item = myPlan?.items.find((x) => itemKey(x.id) === CARDIO_ITEM)
    if (!settled || !item || !stands?.length || !link.cardio[y] || stands.some((h) => h.id === CARDIO_ITEM)) return
    const payload = { habits: JSON.stringify([...stands, { id: CARDIO_ITEM, tier: item.tier, tag: 'routine' }]) }
    applyGameEvents([{ type: 'day_list', day: y, at: new Date().toISOString(), payload }])
    cloud.emit('day_list', payload, y)
  }, [settled, link.lists, link.cardio, myPlan, today, cloud])

  // Once the band reports sleep, the Sleep habit follows last night's score
  // (done at SLEEP_DONE or more) instead of a hand tick.
  useEffect(() => {
    if (!settled || !sleepMeasured(link, SLEEP_HABIT, today)) return
    const good = (link.body[today]?.sleepScore ?? 0) >= SLEEP_DONE
    if (good === Boolean(ticks[today]?.[SLEEP_HABIT])) return
    const at = new Date().toISOString()
    setTicks((prev) => {
      const day = { ...(prev[today] ?? {}) }
      if (good) day[SLEEP_HABIT] = at
      else delete day[SLEEP_HABIT]
      return { ...prev, [today]: day }
    })
    if (good) cloud.emit('tick', { habitId: SLEEP_HABIT, at })
    else cloud.emit('untick', { habitId: SLEEP_HABIT })
  }, [settled, link, ticks, today, cloud])

  // Steps and Water follow Google Health: ticked when the day's goal is reached, taken back if the reading falls below it.
  // Yesterday is judged too: its last steps and the water logged late can land after midnight.
  useEffect(() => {
    if (!settled) return
    const fixes = tickFixes(habits, ticks, (d) => ({ steps: link.body[d]?.steps, waterMl: link.water[d] }), [addDays(today, -1), today])
    if (fixes.length === 0) return
    const at = new Date().toISOString()
    setTicks((prev) => {
      const next = { ...prev }
      for (const f of fixes) {
        const d = { ...(next[f.day] ?? {}) }
        if (f.on) d[f.habitId] = at
        else delete d[f.habitId]
        next[f.day] = d
      }
      return next
    })
    for (const f of fixes) {
      if (f.on) cloud.emit('tick', { habitId: f.habitId, at }, f.day)
      else cloud.emit('untick', { habitId: f.habitId }, f.day)
    }
  }, [settled, habits, ticks, link, today, cloud])

  // every day's steps and water, for the graph's Steps and Water rows
  const dayVitals = useMemo(() => {
    const out: Record<string, { steps?: number; waterMl?: number }> = {}
    for (const [d, b] of Object.entries(link.body)) if (typeof b.steps === 'number') out[d] = { steps: b.steps }
    for (const [d, w] of Object.entries(link.water)) out[d] = { ...out[d], waterMl: w }
    return out
  }, [link])

  const toggle = (habitId: string) => {
    if (isLocked(habitId)) return // fed by Strong / Arbor — not ticked by hand
    // filled by the band's reading of the night; with no reading yet it can be reported by hand (version 14: a core habit, no Bells), and the reading replaces it
    if (habitId === SLEEP_HABIT && sleepMeasured(link, SLEEP_HABIT, today)) return
    if (habitId === GUITAR_HABIT && session.length > 0) return // ticks itself when the session is logged
    const wasTicked = Boolean(ticks[today]?.[habitId])
    const at = new Date().toISOString()
    setTicks((prev) => {
      const day = { ...(prev[today] ?? {}) }
      if (day[habitId]) delete day[habitId]
      else day[habitId] = at
      return { ...prev, [today]: day }
    })
    if (wasTicked) cloud.emit('untick', { habitId })
    else cloud.emit('tick', { habitId, at })
    // a tick is felt on a phone: a short double tap in, a single soft one out
    try {
      navigator.vibrate?.(wasTicked ? 8 : [14, 40, 22])
    } catch {
      /* no vibration here */
    }
  }

  // The graph's edit mode: fill in (or take back) a tick on one of the last few days. Stamped late on purpose, so the
  // game never counts it (lib/backfill.ts); the graph and the month's seal read the tick all the same.
  const backfill = (habitId: string, day: string, on: boolean) => {
    if (!canEditDay(day, today) || isHandLocked(habitId)) return
    const was = ticks[day]?.[habitId]
    if (on === Boolean(was) || (was && !cellEditable(was, day))) return
    const at = backfillStamp(day)
    setTicks((prev) => {
      const d = { ...(prev[day] ?? {}) }
      if (on) d[habitId] = at
      else delete d[habitId]
      return { ...prev, [day]: d }
    })
    if (on) cloud.emit('tick', { habitId, at }, day)
    else cloud.emit('untick', { habitId }, day)
  }

  /** Tick or un-tick several things at once, on today. */
  const setKeys = (on: string[], off: string[] = []) => {
    const at = new Date().toISOString(), was = ticks[today] ?? {}, add = on.filter((k) => !was[k]), drop = off.filter((k) => was[k])
    if (!add.length && !drop.length) return
    setTicks((prev) => { const d = { ...(prev[today] ?? {}) }; for (const k of add) d[k] = at; for (const k of drop) delete d[k]; return { ...prev, [today]: d } })
    for (const k of add) cloud.emit('tick', { habitId: k, at })
    for (const k of drop) cloud.emit('untick', { habitId: k })
  }
  const finishRoutine = (owner: string, isItem: boolean, shown: Shown[], done: string[]) => {
    if (!myPlan) return
    const kept = shown.filter((s) => s.kept), did = kept.filter((s) => done.includes(s.id))
    const next = did.reduce((p, s) => (s.rule ? settledPlan(p, s.key, s.rule, ticks, today) : p), myPlan)
    if (next !== myPlan) pushPlan(next)
    setKeys([isItem ? itemKey(owner) : owner, ...did.map((s) => s.key)], kept.filter((s) => !done.includes(s.id)).map((s) => s.key))
    try { navigator.vibrate?.([14, 40, 22]) } catch { /* no vibration here */ }
  }
  const undoRoutine = (owner: string, isItem: boolean, shown: Shown[]) => setKeys([], [isItem ? itemKey(owner) : owner, ...shown.filter((s) => s.kept).map((s) => s.key)])
  const startPlan = (s: Started) => { pushConfig({ ...getConfig(), habits: s.habits, at: new Date().toISOString(), source: 'app' }); pushPlan(s.plan) }

  // After midnight, before the band has read the night: the new day can be started by hand (one `day_start` for the date)
  const startDay = () => {
    const ev = { type: DAY_START_EVENT, day: calendar, at: new Date().toISOString(), payload: {} }
    applyGameEvents([ev])
    cloud.emit('day_start', {}, calendar)
  }

  // ── one-off tasks ──
  const oneOffs = useTasks()
  const taskCtx: TaskCtx = {
    tasks: useMemo(() => tasksToday(oneOffs, ticks, today), [oneOffs, ticks, today]),
    planning: useMemo(() => planning(oneOffs, today), [oneOffs, today]),
    onTick: (key, on) => setKeys(on ? [key] : [], on ? [] : [key]),
    onAdd: (text, how, day) => { const payload = newTask(crypto.randomUUID(), text, how); if (!payload) return; applyTasks([{ type: 'task', day, at: new Date().toISOString(), payload }]); cloud.emit('task', payload, day) },
    onRemove: (id) => { applyTasks([{ type: 'task_gone', day: today, at: new Date().toISOString(), payload: { id } }]); cloud.emit('task_gone', { id }, today) },
  }

  // ── not-every-day blocks: month-end review + Sunday reset ──
  const sundayTasks = useSundayTasks()
  const reviews = useMemo(() => reviewsToShow(ticks, today), [ticks, today])
  // Month the review's "Graph" button asked Monthly to open on (null = running month)
  const [monthFocus, setMonthFocus] = useState<string | null>(null)

  // A review is filed under the first day of the month it closes, not today —
  // so ticking it from the 1st of the next month still lands on the right month.
  const toggleReview = (ym: string) => {
    const day = reviewDay(ym)
    const wasDone = Boolean(ticks[day]?.[REVIEW_ID])
    const at = new Date().toISOString()
    setTicks((prev) => {
      const d = { ...(prev[day] ?? {}) }
      if (wasDone) delete d[REVIEW_ID]
      else d[REVIEW_ID] = at
      return { ...prev, [day]: d }
    })
    if (wasDone) cloud.emit('untick', { habitId: REVIEW_ID }, day)
    else cloud.emit('tick', { habitId: REVIEW_ID, at }, day)
  }

  // ── the week: looked back on once it has ended, with one thing to aim at in the next ──
  const guitarToday = useMemo(() => guitarCard(shed, session, today), [shed, session, today])
  const gains = useMemo(() => gainsOf(allDeeds(arbor, shed), link.game(today).marks), [arbor, shed, link, today])
  const lookBack = reviewWeek(today), nextMonday = addDays(lookBack, 7)
  const setDayTick = (day: string, id: string, on: boolean) => {
    const at = new Date().toISOString()
    setTicks((prev) => { const d = { ...(prev[day] ?? {}) }; if (on) d[id] = at; else delete d[id]; return { ...prev, [day]: d } })
    if (on) cloud.emit('tick', { habitId: id, at }, day)
    else cloud.emit('untick', { habitId: id }, day)
  }
  const week: WeekCtx = {
    week: useMemo(() => weekOf(facts, link.exercise, gains, lookBack, today), [facts, link.exercise, gains, lookBack, today]),
    closed: Boolean(ticks[lookBack]?.[WEEK_REVIEW_ID]),
    aim: readAim(metrics[nextMonday]?.[AIM_KEY]),
    onClose: (a) => {
      const value = a ? aimText(a) : ''
      if ((metrics[nextMonday]?.[AIM_KEY] ?? '') !== value) { setMetrics((prev) => ({ ...prev, [nextMonday]: { ...prev[nextMonday], [AIM_KEY]: value } })); cloud.emit('metric', { key: AIM_KEY, value }, nextMonday) }
      setDayTick(lookBack, WEEK_REVIEW_ID, true)
    },
    onReopen: () => setDayTick(lookBack, WEEK_REVIEW_ID, false),
  }
  const aim = readAim(metrics[mondayOf(today)]?.[AIM_KEY])

  const saveSundayTasks = (tasks: SundayTask[]) => {
    const next = commitSundayTasks(tasks)
    cloud.emit('sunday', { tasks: JSON.stringify(next.tasks) })
  }

  const weekly: WeeklyCtx = {
    reviews,
    onToggleReview: toggleReview,
    onOpenMonth: (ym) => {
      setMonthFocus(ym)
      setTab('monthly')
    },
    sunday: { tasks: sundayTasks, isSunday: isSunday(today), onChange: saveSundayTasks },
  }

  const actions: HabitActions = {
    onToggle: toggle,
    onToggleLive: (habitId, isOn) => pushConfig(configWithLive(habitId, isOn, today)),
    onEdit: (habitId, patch) => pushConfig(configWithEdit(habitId, patch)),
    onDelete: (habitId) => pushConfig(configWithoutHabit(habitId)),
    onDeleteMany: (ids) => pushConfig(configWithoutHabits(ids)),
    onReorder: (orderedIds) => pushConfig(configWithOrder(orderedIds), true),
    onAdd: ({ name, emoji, tier }: { name: string; emoji: string; tier: Tier }) => {
      const clash = habits.find((h) => h.name.toLowerCase() === name.toLowerCase())
      if (clash) return `"${clash.name}" is already in the library.`
      // deleted ids stay reserved: reusing one would be dropped again by any device that remembers it
      const id = habitIdFor(name, [...habits.map((h) => h.id), ...getConfig().deleted])
      const habit: Omit<Habit, 'spans'> = { id, name, emoji, tier }
      pushConfig(configWithNewHabit(habit, today))
      return null
    },
  }

  const syncLabel =
    (cloud.status === 'live' ? 'Cloud sync live' : cloud.status === 'connecting' ? 'Connecting to the cloud…' : cloud.status === 'error' ? 'Sync error: saved on this device' : 'Cloud sync off: saved on this device') +
    (cloud.pending > 0 ? ` · ${cloud.pending} waiting to send` : '')

  return (
    <div
      className={`safe-x safe-top mx-auto pb-28 ${
        tab === 'monthly'
          ? 'max-w-md sm:max-w-2xl lg:max-w-[1600px]'
          : 'max-w-md sm:max-w-2xl lg:max-w-4xl'
      }`}
    >
      <header className="app-head">
        <h1 className="app-logo">LifeOS</h1>
        <div className="app-date">
          <b>{new Date(today + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long' })}</b>
          <span>{new Date(today + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
        {(cloud.pending > 0 || cloud.status === 'error') && <span className="sync-say" role="status">{cloud.pending > 0 ? `${cloud.pending} to send` : 'Offline'}</span>}
        <span
          className={`sync-dot is-${cloud.status}`}
          role="img"
          aria-label={syncLabel}
          title={syncLabel}
        />
      </header>

      <motion.main
        key={tab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      >
        {tab === 'daily' && today !== calendar && (
          <div className="wake-banner neo-card" role="status">
            <span className="wake-moon" aria-hidden>🌙</span>
            <span className="min-w-0 flex-1">
              <b className="block">Still {new Date(today + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long' })}</b>
              <small className="block">Your day ends when you wake: it rolls over once the band reads the night, or at {clockOf(startsAt)}, two hours before you usually wake. Ticks now still count for {new Date(today + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long' })}.</small>
            </span>
            <button type="button" className="wake-start" onClick={startDay}>Start my day</button>
          </div>
        )}
        {tab === 'daily' && (
          <HabitsScreen
            habits={habits}
            live={live}
            shelf={shelf}
            ticks={ticks}
            today={today}
            facts={facts}
            exercise={link.exercise}
            actions={actions}
            linked={{ workout: workouts[today], gymNext: nextGymDay(workouts, today).name, arbor: arborToday, guitar: guitarToday, cardio: link.cardio[today], sleep: { state: sleepState(link, today), night: link.nights[today], nights: link.nights, check: sleepCheck }, vitals: { steps: link.body[today]?.steps, waterMl: water.ml, waterAt: water.at, drinks: drinkCtx } }}
            weekly={weekly}
            week={week}
            weigh={settled && weighDue(today, weighed) ? { last: weighed } : null}
            taskCtx={taskCtx}
            planCtx={{ plan: myPlan, reserved: getConfig().deleted, onPlan: pushPlan, onFinish: finishRoutine, onUndo: undoRoutine, onAnswer: (q, yes) => myPlan && pushPlan(answered(myPlan, q, yes, today)), onTick: (k, on) => setKeys(on ? [k] : [], on ? [] : [k]), onKey: (k, on, days) => days.forEach((d) => setDayTick(d, k, on)), onStart: startPlan }}
            aim={aim ? { ...aim, have: aimNow(aim, facts, link.exercise, today) } : null}
          />
        )}
        {tab === 'monthly' && (
          <MonthView habits={habits} ticks={ticks} today={today} initialYm={monthFocus ?? undefined} nights={link.nights} vitals={dayVitals} onBackfill={backfill} isHandLocked={isHandLocked} />
        )}
      </motion.main>

      <TabBar
        tab={tab}
        onChange={(t) => {
          setMonthFocus(null)
          setTab(t)
        }}
      />
    </div>
  )
}
