// The one screen that both runs the day and shapes it.
//
// Everything a habit needs is here: drag it into place, tap it to tick, open
// its row to rename / re-tier / switch off / delete, and add new ones from the
// same place. The old split (add in Library → walk to Daily to arrange) is gone.
// Habits you switch off drop into the Shelf below, still ordered, one tap from
// coming back.
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion'
import * as kit from '../ui-kit/motion.js'
import { TIERS, TIER_XP, domainOf, type Habit, type Tier } from '../config/habits'
import { dateISO, streakFor, type Ticks } from '../lib/store'
import { ConditionCard } from '../components/ConditionCard'
import type { DayFacts } from '../game-core/facts.ts'
import type { ExerciseDay } from '../game-core/events.ts'
import { SLEEP_HABIT, TAGS, tierXp, type Tag } from '../game-core/rules.ts'
import { WeekReview, type WeekCtx } from '../components/WeekReview'
import { AREA_NAME, type Aim } from '../lib/weekReview'
import { GYM_HABIT } from '../lib/arborLink'
import { LoadReminders, VoiceCard } from '../components/VoiceCard'
import type { One, World } from '../lib/voice/mind'
import { STEPS_GOAL, STEPS_HABIT, WATER_GOAL_ML, WATER_HABIT, isVitalHabit } from '../lib/vitalHabits'
import { NIGHT_FROM, nightOf } from '../../bridge/night'
import { calendarDay } from '../lib/day'
import { CARDIO_ITEM } from '../game-core/cardio.ts'
import { ArborTile, CardioRow, GuitarTile, PillarTile, SleepTile, StrongTile, type LinkedCtx } from '../components/LinkedTiles'
import { VitalTile } from '../components/VitalTile'
import { hoursOf, paceOf, type Pace } from '../lib/waterPace'
import { WeighCard } from '../components/WeighCard'
import type { Weigh } from '../lib/weighDay'
import { NewTask, PlanningRow, TaskRow, type TaskCtx } from '../components/TaskRows'
import { creatineOf, creatineWord, type Load } from '../lib/creatine'
import { CreatineSheet } from '../components/BodySheets'
import { DueRow, Row, RoutineSheet, todayLine, type RoutineCtx, partFill, useStepsDone } from '../components/RoutineSheet'
import { LoadPlan, NewItem, StepsEditor, emptyPlan } from '../components/PlanEditor'
import { AskCard, Counts } from '../components/PlanCards'
import { BLOCKS, BLOCK_NAME, awaySaid, itemKey, itemsToday, nextDue, questions, ruleSaid, stepsToday, type Block, type DueItem, type Item, type Plan, type Question, type Shown } from '../lib/routines/rules'
import { PLANNING, inOrder, moved, partOf, type Row as Placed } from '../lib/routines/order'
import type { Started } from '../lib/routines/store'
import { MonthReviews, SundayPanel, type WeeklyCtx } from '../components/WeeklyPanels'
import { linkOf, useStrongLinked } from '../lib/arborLink'

export interface HabitActions {
  onToggle: (habitId: string) => void
  onToggleLive: (habitId: string, live: boolean) => void
  onEdit: (habitId: string, patch: Partial<Pick<Habit, 'name' | 'emoji' | 'tier' | 'domain'>>) => void
  onDelete: (habitId: string) => void
  onDeleteMany: (habitIds: string[]) => void
  onAdd: (draft: { name: string; emoji: string; tier: Tier }) => string | null
  onReorder: (orderedIds: string[]) => void
}
/** The plan (lib/routines) and what can be done with it. */
export interface PlanCtx {
  plan: Plan | null
  reserved: readonly string[]
  onPlan: (plan: Plan, coalesce?: boolean) => void
  onFinish: RoutineCtx['onFinish']
  onUndo: RoutineCtx['onUndo']
  onAnswer: (q: Question, yes: boolean) => void
  onTick: (key: string, on: boolean) => void
  onKey: RoutineCtx['onKey']
  onStart: (s: Started) => void
}

const HANDLE = (
  <span aria-hidden className="select-none text-xl leading-none text-black/50">
    ⠿
  </span>
)

/**
 * Grab bar. Dragging lives here only, so the rest of the row stays tappable.
 * Arrow keys move the row too — dropping the old ▲▼ buttons shouldn't cost
 * keyboard users the ability to reorder at all.
 */
function Grip({
  onPointerDown,
  onNudge,
  label,
}: {
  onPointerDown: (e: React.PointerEvent) => void
  onNudge: (dir: -1 | 1) => void
  label: string
}) {
  return (
    <button
      type="button"
      onPointerDown={onPointerDown}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
        e.preventDefault()
        onNudge(e.key === 'ArrowUp' ? -1 : 1)
      }}
      aria-label={`Reorder ${label} — drag, or use the arrow keys`}
      title="Drag to reorder (or use ↑ ↓)"
      className="shrink-0 cursor-grab touch-none px-2 py-3 active:cursor-grabbing"
    >
      {HANDLE}
    </button>
  )
}

function TierPicker({ value, onChange }: { value: Tier; onChange: (t: Tier) => void }) {
  return (
    <div className="flex gap-1">
      {TIERS.map((t) => (
        <button
          key={t}
          // TierPicker also renders inside the add-habit <form>; without this a
          // tier tap submits it.
          type="button"
          onClick={() => onChange(t)}
          className={`neo-button px-2 py-1 text-[10px] font-bold uppercase ${
            t === value ? 'neo-card-yellow' : 'bg-white'
          }`}
        >
          {t} · {TIER_XP[t]}
        </button>
      ))}
    </div>
  )
}

/** Whether today's water is on time. Not after midnight: what is drunk then is the next day's (lib/waterPace.ts). */
function waterPace({ vitals, sleep }: LinkedCtx, today: string): Pace | undefined {
  if (calendarDay() !== today) return undefined
  const min = (d: Date): number => d.getHours() * 60 + d.getMinutes(), at = min(new Date()), last = vitals.waterAt ? Math.min(at, min(new Date(vitals.waterAt))) : undefined
  return paceOf({ now: vitals.waterMl ?? 0, goal: WATER_GOAL_ML, at, ...(last === undefined ? {} : { last }), ...hoursOf(sleep.nights, today) })
}
const DOMAIN_NAME: Record<Tag, string> = { code: 'Code', fitness: 'Gym', guitar: 'Guitar', arbor: 'Arbor', sleep: 'Sleep', routine: 'Chore' }

/** What kind of work a habit is, for the game: which gym leaders it hits hardest, which way a partner leans. */
function DomainPicker({ value, onChange }: { value: Tag; onChange: (t: Tag) => void }) {
  return (
    <div className="flex flex-wrap gap-1" role="group" aria-label="Kind of work">
      {TAGS.map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={t === value}
          onClick={() => onChange(t)}
          className={`neo-button px-2 py-1 text-[10px] font-bold uppercase ${t === value ? 'neo-card-yellow' : 'bg-white'}`}
        >
          {DOMAIN_NAME[t]}
        </button>
      ))}
    </div>
  )
}

/** The run a habit is on: counted through today when it is ticked, else through yesterday (today can still keep it going). */
function runOf(ticks: Ticks, id: string, today: string): number {
  if (ticks[today]?.[id]) return streakFor(ticks, id, today)
  const y = new Date(today + 'T12:00:00')
  y.setDate(y.getDate() - 1)
  return streakFor(ticks, id, dateISO(y))
}

/** The expandable editor shared by checklist rows and shelf rows. */
function RowEditor({
  habit,
  live,
  ticked,
  onEdit,
  onToggleLive,
  onDelete,
  onClose,
  onSteps,
  block,
  onBlock,
}: {
  /** the part of the day it stands in, and putting it in another */
  block?: Block
  onBlock?: (b: Block | undefined) => void
  habit: Habit
  live: boolean
  ticked: number
  onEdit: HabitActions['onEdit']
  onToggleLive: HabitActions['onToggleLive']
  onDelete: HabitActions['onDelete']
  onClose: () => void
  /** open the steps inside it */
  onSteps?: () => void
}) {
  const [confirm, setConfirm] = useState(false)
  // Text fields are local until blur — otherwise every keystroke would commit a
  // config and fire a cloud event.
  const [name, setName] = useState(habit.name)
  const [emoji, setEmoji] = useState(habit.emoji)
  const commitName = () => {
    const v = name.trim()
    if (!v) return setName(habit.name)
    if (v !== habit.name) onEdit(habit.id, { name: v })
  }
  const commitEmoji = () => {
    const v = emoji.trim() || '⭐'
    setEmoji(v)
    if (v !== habit.emoji) onEdit(habit.id, { emoji: v })
  }
  return (
    <div className="overflow-hidden border-x-2 border-b-2 border-black bg-white">
      <div className="space-y-2 p-3">
        <div className="flex flex-wrap gap-2">
          <input
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            onBlur={commitEmoji}
            aria-label="Emoji"
            className="w-12 border-2 border-black bg-neo-bg px-1 py-1.5 text-center text-sm font-bold"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            aria-label="Habit name"
            className="min-w-[140px] flex-1 border-2 border-black bg-neo-bg px-2 py-1.5 text-sm font-bold"
          />
        </div>
        {onBlock && <div className="ed-tabs is-blocks" role="group" aria-label="Part of the day">{BLOCKS.map((b) => <button key={b} type="button" aria-pressed={b === block} onClick={() => onBlock(b === block ? undefined : b)}>{BLOCK_NAME[b]}</button>)}</div>}
        <TierPicker value={habit.tier} onChange={(tier) => onEdit(habit.id, { tier })} />
        <DomainPicker value={domainOf(habit)} onChange={(domain) => onEdit(habit.id, { domain })} />
        <p className="text-[11px] font-medium opacity-60">
          {habit.tier === 'pillar' && domainOf(habit) === 'routine'
            ? 'A pillar counted as a chore: pick what kind of work it is, so it hits the right gym leaders.'
            : 'Tier and kind change from tomorrow: today’s list is already set.'}
        </p>
        <div className="flex flex-wrap items-center gap-2 border-t-2 border-black/10 pt-2">
          <button
            onClick={() => {
              commitName()
              commitEmoji()
              onToggleLive(habit.id, !live)
              onClose()
            }}
            className="neo-button bg-white px-3 py-1.5 text-[11px] font-bold uppercase"
          >
            {live ? '↓ Move to shelf' : '↑ Put on today'}
          </button>
          {onSteps && <button type="button" onClick={onSteps} className="neo-button bg-white px-3 py-1.5 text-[11px] font-bold uppercase">Steps</button>}
          {confirm ? (
            <>
              <button
                onClick={() => onDelete(habit.id)}
                className="neo-button neo-card-red px-3 py-1.5 text-[11px] font-bold uppercase"
              >
                Delete for good
              </button>
              <button
                onClick={() => setConfirm(false)}
                className="neo-button bg-white px-3 py-1.5 text-[11px] font-bold uppercase"
              >
                Keep
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirm(true)}
              className="neo-button bg-white px-3 py-1.5 text-[11px] font-bold uppercase text-neo-red"
            >
              🗑 Delete
            </button>
          )}
          <span className="ml-auto text-[10px] font-bold text-neo-gray-dark">
            {ticked}✓ all-time
          </span>
        </div>
        {confirm && (
          <p className="text-[10px] font-bold leading-relaxed text-neo-gray-dark">
            Gone from the library and from this month. Finished months are already sealed —
            they keep showing it.
          </p>
        )}
      </div>
    </div>
  )
}

function ChecklistRow({
  habit,
  ticks,
  today,
  open,
  onOpen,
  onNudge,
  arranging,
  tickCount,
  actions,
  linked,
  load,
  routine,
  onSteps,
  head,
  block,
  onBlock,
  onGrab,
}: {
  habit: Habit
  /** the part of the day it opens */
  head?: React.ReactNode
  ticks: Ticks
  today: string
  open: boolean
  onOpen: (id: string | null) => void
  onNudge: (dir: -1 | 1) => void
  arranging: boolean
  tickCount: number
  actions: HabitActions
  linked: LinkedCtx
  /** it is creatine: the row says about how full the muscles are */
  load?: Load
  /** the steps inside it today, when it has any */
  routine?: { shown: Shown[]; ctx: RoutineCtx }
  onSteps: () => void
  block?: Block
  onBlock: (b: Block | undefined) => void
  onGrab: () => void
}) {
  const controls = useDragControls()
  const ticked = Boolean(ticks[today]?.[habit.id])
  // a tick lands with a flash on the row and the XP stamped in (and not on load, or when it is un-ticked)
  const rowEl = useRef<HTMLDivElement>(null)
  const xpEl = useRef<HTMLSpanElement>(null)
  const wasTicked = useRef(ticked)
  useEffect(() => {
    if (ticked && !wasTicked.current && rowEl.current && !kit.config.reduced) {
      void kit.flash(rowEl.current, '#ffffff', { dur: 300, peak: 0.55 })
      if (xpEl.current) void kit.motion.stampIn(xpEl.current, { from: 1.5, flashColor: '#fff' })
    }
    wasTicked.current = ticked
  }, [ticked])
  const xp = tierXp(habit.tier)
  // Linked habits are fed by Strong / Arbor and wear that app's look.
  // once the band is in use the Sleep row shows the night, or says it is waiting for it
  // Sleep is the band's (version 13): it always wears the night-sky tile and is never ticked by hand
  const link = habit.id === SLEEP_HABIT ? ('vitals' as const) : linkOf(habit.id)
  // a pillar no app feeds wears the default pillar look, charged in its kind of work's colour
  const pillar = !link && habit.tier === 'pillar'
  const run = useMemo(() => (pillar ? runOf(ticks, habit.id, today) : 0), [pillar, ticks, habit.id, today])
  const strongLinked = useStrongLinked()
  const [stepsOpen, setStepsOpen] = useState(false)
  // part way through its steps: the whole bar is green that far (a pillar, a linked habit and creatine show their own)
  const inside = routine && !link && !pillar && !load ? routine.shown : NO_STEPS, stepsDone = useStepsDone(today, habit.id, inside), going = ticked ? 0 : stepsDone, fill = partFill(inside.length ? going / inside.length : 0)
  const creatine = useMemo(() => (load ? creatineOf(habit.id, load, ticks, today) : null), [load, habit.id, ticks, today])

  return (
    <Reorder.Item
      value={habit.id}
      dragListener={false}
      dragControls={controls}
      // position-only: the default also animates size, which scale-squashes the
      // row whenever its editor panel opens.
      layout="position"
      data-habit-row={habit.id}
      // leaving after its 10 seconds: shrinks away while its XP flies to the bar
      exit={{ opacity: 0, scale: 0.9, height: 0, marginTop: 0, transition: { duration: 0.28 } }}
      className="list-none"
      // Springy neighbours: rows shove each other aside while you drag.
      transition={{ type: 'spring', stiffness: 600, damping: 42 }}
      whileDrag={{ scale: 1.03, zIndex: 30 }}
    >
      {head}
      <div
        ref={rowEl}
        className={`neo-button relative flex w-full items-center gap-1 py-1 pl-1 pr-3 text-left ${
          link ? `tile-${link} ${ticked ? 'is-done' : ''}` : pillar ? `tile-pillar ${ticked ? 'is-done' : ''}` : ticked ? 'neo-card-green' : 'bg-neo-white'
        } ${open ? 'mb-0' : ''}${fill.className}`}
        style={fill.style}
        data-tag={pillar ? domainOf(habit) : undefined}
      >
        {arranging ? (
          <Grip
            label={habit.name}
            onNudge={onNudge}
            onPointerDown={(e) => {
              onOpen(null) // never drag a row with its editor panel hanging off it
              onGrab()
              controls.start(e)
            }}
          />
        ) : (
          <span className="w-2 shrink-0" aria-hidden />
        )}
        {link === 'strong' ? (
          <StrongTile today={today}
            name={habit.name}
            xp={xp}
            ticked={ticked}
            next={linked.gymNext}
            workout={linked.workout}
            locked={strongLinked}
            onToggle={() => actions.onToggle(habit.id)}
          />
        ) : link === 'arbor' ? (
          <ArborTile today={today} xp={xp} ticked={ticked} card={linked.arbor} />
        ) : link === 'vitals' ? (
          <SleepTile name={habit.name} state={linked.sleep.state} night={linked.sleep.night} nights={linked.sleep.nights} today={today} ticked={ticked} selfXp={TIER_XP.core} onToggle={() => actions.onToggle(habit.id)} check={linked.sleep.check} />
        ) : link === 'steps' || link === 'water' ? (
          <VitalTile kind={link} name={habit.name} emoji={habit.emoji} reading={link === 'steps' ? linked.vitals.steps : linked.vitals.waterMl} ticked={ticked} xp={xp} {...(link === 'water' ? { pace: waterPace(linked, today), drinks: linked.vitals.drinks } : {})} />
        ) : link === 'woodshed' ? (
          <GuitarTile xp={xp} ticked={ticked} card={linked.guitar} />
        ) : creatine ? (
          <Row emoji={habit.emoji} name={habit.name} sub={creatineWord(creatine)} done={ticked} onOpen={() => { if (!arranging) setStepsOpen(true) }} onCheck={() => { if (!arranging) actions.onToggle(habit.id) }}
            xp={<span ref={xpEl} className="num shrink-0 text-base font-bold text-neo-gray-dark">{ticked ? `+${xp}` : xp}</span>}>
            <i className="load-bar" aria-hidden><u style={{ width: `${creatine.pct}%` }} /></i>
            {stepsOpen && <CreatineSheet c={creatine} done={ticked} onToggle={() => actions.onToggle(habit.id)} onClose={() => setStepsOpen(false)} />}
          </Row>
        ) : routine && !pillar ? (
          <Row emoji={habit.emoji} name={habit.name} sub={going ? `${going} of ${inside.length} done` : todayLine(routine.shown)} done={ticked} onOpen={() => { if (!arranging) setStepsOpen(true) }}
            onCheck={() => { if (arranging) return; if (ticked) routine.ctx.onUndo(habit.id, false, routine.shown); else routine.ctx.onFinish(habit.id, false, routine.shown, routine.shown.map((s) => s.id)) }}
            xp={<span ref={xpEl} className="num shrink-0 text-base font-bold text-neo-gray-dark">{ticked ? `+${xp}` : xp}</span>}>
            {stepsOpen && <RoutineSheet owner={habit.id} name={habit.name} emoji={habit.emoji} shown={routine.shown} done={ticked} ctx={routine.ctx} onClose={() => setStepsOpen(false)} onEdit={() => { setStepsOpen(false); onSteps() }} />}
          </Row>
        ) : pillar ? (
          <PillarTile name={habit.name} emoji={habit.emoji} xp={xp} ticked={ticked} run={run} onToggle={() => actions.onToggle(habit.id)} xpRef={xpEl} />
        ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => actions.onToggle(habit.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              actions.onToggle(habit.id)
            }
          }}
          className="flex min-w-0 flex-1 items-center gap-3 py-2"
        >
          <motion.span
            animate={ticked ? { scale: [1, 1.3, 1], rotate: [0, -8, 0] } : {}}
            transition={{ duration: 0.3 }}
            className="text-xl leading-none"
          >
            {habit.emoji}
          </motion.span>
          <span
            className={`flex-1 truncate text-base font-bold ${
              ticked ? 'text-black line-through opacity-80' : 'text-neo-black'
            }`}
          >
            {habit.name}
          </span>
          <span
            ref={xpEl}
            className={`num relative shrink-0 text-base font-bold ${
              ticked ? 'text-black' : 'text-neo-gray-dark'
            }`}
          >
            {ticked ? `+${xp}` : xp}
          </span>
        </div>
        )}
        <button
          onClick={() => onOpen(open ? null : habit.id)}
          aria-label={`Edit ${habit.name}`}
          aria-expanded={open}
          className="shrink-0 px-1 py-2 text-sm font-bold text-black/40"
        >
          {open ? '✕' : '⋯'}
        </button>
      </div>
      {open && (
        <RowEditor
          habit={habit}
          live
          onSteps={link ? undefined : () => { onOpen(null); onSteps() }}
          block={block}
          onBlock={onBlock}
          ticked={tickCount}
          onEdit={actions.onEdit}
          onToggleLive={actions.onToggleLive}
          onDelete={actions.onDelete}
          onClose={() => onOpen(null)}
        />
      )}
    </Reorder.Item>
  )
}

/** Something that is on today's list and not every day, while the list is arranged: only its name and the handle. It keeps its place for the next time it comes round. */
function PlacedRow({ id, emoji, name, sub, onNudge, onGrab }: { id: string; emoji: string; name: string; sub: string; onNudge: (dir: -1 | 1) => void; onGrab: () => void }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} layout="position" data-habit-row={id} className="list-none" transition={{ type: 'spring', stiffness: 600, damping: 42 }} whileDrag={{ scale: 1.03, zIndex: 30 }}>
      <div className="neo-button placed-row">
        <Grip label={name} onNudge={onNudge} onPointerDown={(e) => { onGrab(); controls.start(e) }} />
        <span aria-hidden className="due-icon">{emoji}</span><span className="min-w-0 flex-1"><b>{name}</b><small>{sub}</small></span>
      </div>
    </Reorder.Item>
  )
}

function ShelfRow({
  habit,
  open,
  onOpen,
  onNudge,
  arranging,
  tickCount,
  actions,
  picking,
  picked,
  onPick,
}: {
  habit: Habit
  open: boolean
  onOpen: (id: string | null) => void
  onNudge: (dir: -1 | 1) => void
  arranging: boolean
  tickCount: number
  actions: HabitActions
  picking: boolean
  picked: boolean
  onPick: (id: string) => void
}) {
  const controls = useDragControls()
  // pillars keep their own look on the shelf, just greyed and still
  const link = habit.id === SLEEP_HABIT ? ('vitals' as const) : linkOf(habit.id)
  const pillar = !link && habit.tier === 'pillar'
  const tile = link ? `tile-${link}` : pillar ? 'tile-pillar' : ''
  const titleClass = link === 'woodshed' ? 'shed-title' : link === 'arbor' ? 'arbor-title' : pillar ? 'pillar-title' : 'text-sm font-bold'
  return (
    <Reorder.Item
      value={habit}
      dragListener={false}
      dragControls={controls}
      // position-only: the default also animates size, which scale-squashes the
      // row whenever its editor panel opens.
      layout="position"
      className="list-none"
      transition={{ type: 'spring', stiffness: 600, damping: 42 }}
      whileDrag={{ scale: 1.03, zIndex: 30 }}
    >
      <div
        data-tag={pillar ? domainOf(habit) : undefined}
        className={`neo-button flex w-full items-center gap-1 py-1 pl-1 pr-3 ${
          tile ? `${tile} is-shelved grayscale ${picked ? 'opacity-100 ring-4 ring-neo-red' : 'opacity-70'}` : picked ? 'bg-neo-red/20 opacity-100' : 'bg-neo-white opacity-70'
        }`}
      >
        {picking ? (
          <input
            type="checkbox"
            checked={picked}
            onChange={() => onPick(habit.id)}
            aria-label={`Select ${habit.name} for deletion`}
            className="mx-1.5 h-4 w-4 shrink-0 accent-neo-red"
          />
        ) : arranging ? (
          <Grip
            label={habit.name}
            onNudge={onNudge}
            onPointerDown={(e) => {
              onOpen(null)
              controls.start(e)
            }}
          />
        ) : (
          <span className="w-2 shrink-0" aria-hidden />
        )}
        <button
          onClick={() => (picking ? onPick(habit.id) : actions.onToggleLive(habit.id, true))}
          title={picking ? `Select ${habit.name}` : `Put ${habit.name} on today's checklist`}
          className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left"
        >
          <span className="text-lg leading-none grayscale">{habit.emoji}</span>
          <span className={`flex-1 truncate ${titleClass} ${tile ? '' : 'text-neo-black'}`}>{habit.name}</span>
          <span className={`num shrink-0 text-[10px] font-bold ${tile ? 'opacity-80' : 'text-neo-gray-dark'}`}>
            {TIER_XP[habit.tier]} XP · {tickCount}✓
          </span>
          {!picking && (
            <span className="shrink-0 border-2 border-black bg-white px-1.5 text-[10px] font-bold">
              ＋
            </span>
          )}
        </button>
        <button
          onClick={() => onOpen(open ? null : habit.id)}
          aria-label={`Edit ${habit.name}`}
          aria-expanded={open}
          className="shrink-0 px-1 py-2 text-sm font-bold text-black/40"
        >
          {open ? '✕' : '⋯'}
        </button>
      </div>
      {open && (
        <RowEditor
          habit={habit}
          live={false}
          ticked={tickCount}
          onEdit={actions.onEdit}
          onToggleLive={actions.onToggleLive}
          onDelete={actions.onDelete}
          onClose={() => onOpen(null)}
        />
      )}
    </Reorder.Item>
  )
}

/** What comes round and is not due today: when it is, and the way in to change it. */
function Coming({ plan, ticks, today, onEdit }: { plan: Plan; ticks: Ticks; today: string; onEdit: (id: string) => void }) {
  const rows = plan.items.map((x: Item) => ({ x, on: nextDue(x.rule, itemKey(x.id), plan, ticks, today) })).sort((a, b) => (a.on ?? '9999').localeCompare(b.on ?? '9999'))
  return (
    <details className="coming neo-card">
      <summary>Coming up <b>{rows.length}</b></summary>
      <ul>{rows.map(({ x, on }) => <li key={x.id}><button type="button" onClick={() => onEdit(x.id)}><span aria-hidden>{x.emoji}</span><span className="min-w-0 flex-1"><b>{x.name}</b><small>{ruleSaid(x.rule, plan.marks[itemKey(x.id)])}</small></span><em>{on ? awaySaid(on, today) : 'finished'}</em></button></li>)}</ul>
    </details>
  )
}

function AddHabit({ onAdd }: { onAdd: HabitActions['onAdd'] }) {
  const [open, setOpen] = useState(false)
  const [emoji, setEmoji] = useState('⭐')
  const [name, setName] = useState('')
  const [tier, setTier] = useState<Tier>('standard')
  const [error, setError] = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    const err = onAdd({ name: trimmed, emoji: emoji.trim() || '⭐', tier })
    if (err) {
      setError(err)
      return
    }
    setName('')
    setEmoji('⭐')
    setError(null)
    nameRef.current?.focus()
  }

  if (!open)
    return (
      <button
        onClick={() => {
          setOpen(true)
          setTimeout(() => nameRef.current?.focus(), 0)
        }}
        className="neo-button w-full bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black"
      >
        ＋ New habit
      </button>
    )

  return (
    <form onSubmit={submit} className="neo-card space-y-2 bg-white p-3">
      <div className="flex flex-wrap gap-2">
        <input
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          aria-label="Emoji"
          className="w-12 border-2 border-black bg-neo-bg px-1 py-1.5 text-center text-sm font-bold"
        />
        <input
          ref={nameRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Habit name"
          aria-label="Habit name"
          className="min-w-[140px] flex-1 border-2 border-black bg-neo-bg px-3 py-1.5 text-sm font-bold"
        />
        <button type="submit" className="neo-button neo-card-yellow px-4 py-1.5 text-xs font-bold uppercase">
          Add
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false)
            setError(null)
          }}
          className="neo-button bg-white px-3 py-1.5 text-xs font-bold uppercase"
        >
          Done
        </button>
      </div>
      <TierPicker value={tier} onChange={setTier} />
      {error && <div className="text-[11px] font-bold text-neo-red">{error}</div>}
    </form>
  )
}

/** none: a stable list for a row with no steps */
const NO_STEPS: Shown[] = []
/** A tick stays on the checklist this long, so a mis-tap can be undone. After it, the habit leaves today's view. */
const DONE_HIDE_MS = 10_000

/** A plan's item with this id is the last thing of the day (the words on it are the plan's). */
const BEDTIME_ITEM = itemKey('lights-out')

export function HabitsScreen({
  habits,
  live,
  shelf,
  ticks,
  today,
  facts,
  exercise,
  actions,
  linked,
  weekly,
  week,
  aim,
  weigh,
  planCtx,
  taskCtx,
}: {
  /** whole registry, in order */
  habits: Habit[]
  live: Habit[]
  shelf: Habit[]
  ticks: Ticks
  today: string
  facts: DayFacts[]
  /** day -> exercise recorded in Google Health */
  exercise: Record<string, ExerciseDay>
  actions: HabitActions
  linked: LinkedCtx
  /** month-end review + Sunday reset — the not-every-day blocks */
  weekly: WeeklyCtx
  /** last week, looked back on, and what this one is aimed at */
  week: WeekCtx
  aim: (Aim & { have: number }) | null
  /** the weekly weigh-in, when it is due (lib/weighDay.ts) */
  weigh: { last: Weigh | null } | null
  planCtx: PlanCtx
  taskCtx: TaskCtx
}) {
  const dueRef = useRef<DueItem[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const [shelfOpen, setShelfOpen] = useState(false)
  // Dragging only works in arrange mode, so a scroll that starts on a row can never reorder it
  const [arranging, setArranging] = useState(false)
  // Bulk clean-up: deleting a long shelf one row at a time is three taps each.
  const [picking, setPicking] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const togglePick = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const endPicking = () => {
    setPicking(false)
    setPicked([])
  }

  const todayRaw = ticks[today]
  const todayTicks = todayRaw ?? {}
  // a measured night is logged whatever its score, so it counts as done even when too low to tick
  const isDone = (id: string): boolean => Boolean(todayTicks[id]) || (id === SLEEP_HABIT && linked.sleep.state === 'measured')
  const doneCount = live.filter((h) => isDone(h.id)).length
  const pillars = live.filter((h) => h.tier === 'pillar')
  // the clock the hiding is judged against; moved on by a timer for the next tick to expire
  const [now, setNow] = useState(() => Date.now())
  const [showDone, setShowDone] = useState(false)
  // arranging shows everything, so the order of hidden rows is never lost
  const showAll = showDone || arranging
  // `now` only moves when the timer below fires, which needs a tick that has not expired yet. A tick can arrive already
  // expired: made on the phone while this tab was asleep, or brought by a catch-up. Then `now` is still where it was
  // left (before the tick was made), the tick looks new for ever and the row stays green until a reload. So whenever
  // today's ticks change, bring the clock up to date first.
  useEffect(() => setNow(Date.now()), [todayRaw, taskCtx.planning.at])
  useEffect(() => {
    let soonest = Infinity
    for (const at of [...Object.values(todayRaw ?? {}), ...(taskCtx.planning.at ? [taskCtx.planning.at] : [])]) {
      const t = Date.parse(at) + DONE_HIDE_MS
      if (t > Date.now() && t < soonest) soonest = t
    }
    if (soonest === Infinity) return
    const id = window.setTimeout(() => {
      setNow(Date.now())
    }, soonest - Date.now() + 20)
    return () => window.clearTimeout(id)
    // `now` re-arms the timer for the next tick in line once one has expired;
    // without it only the first tick ever disappeared.
  }, [todayRaw, now, live, showAll, taskCtx.planning.at])
  // a tick older than DONE_HIDE_MS (or one with no usable time) is done and out of the way
  const isHidden = (id: string): boolean => {
    // a measured night is done whatever its score, so it leaves like anything done; a low one is never ticked. "show" brings it back, with its reasons
    if (id === SLEEP_HABIT && !todayTicks[id] && isDone(id)) return true
    const at = todayTicks[id]
    if (!at) return false
    const t = Date.parse(at)
    return Number.isNaN(t) || now - t >= DONE_HIDE_MS
  }
  // Planning is not ticked here: it is done when Claude has planned tomorrow with them, and then it goes the way of everything done
  const planned = taskCtx.planning.at, planHidden = planned !== null && !(now - Date.parse(planned) < DONE_HIDE_MS)
  const shown = showAll ? live : live.filter((h) => !isHidden(h.id))

  // ── the plan: steps inside a habit, and what comes round today ──
  const { plan } = planCtx
  const routineCtx: RoutineCtx | null = plan && { plan, ticks, today, onFinish: planCtx.onFinish, onUndo: planCtx.onUndo, onPlan: planCtx.onPlan, onKey: planCtx.onKey }
  const due = useMemo(() => (plan ? itemsToday(plan, ticks, today) : []), [plan, ticks, today])
  dueRef.current = due
  const steps = useMemo(() => Object.fromEntries((plan ? live : []).flatMap((h) => { const s = stepsToday(h.id, plan!.routines[h.id]?.steps, plan!, ticks, today); return s.length ? [[h.id, s] as const] : [] })), [plan, live, ticks, today])
  const asks = useMemo(() => (plan ? questions(plan, ticks, today, (id) => live.find((h) => h.id === id)?.name) : []), [plan, live, ticks, today])
  const [editing, setEditing] = useState<{ id: string; item: boolean } | null>(null), [adding, setAdding] = useState(false), [writing, setWriting] = useState(false)
  const doneHidden = [...live.map((h) => h.id), ...due.map((x) => x.key), ...taskCtx.tasks.map((t) => t.key)].filter(isHidden).length + (planHidden ? 1 : 0)
  // what comes round stands at the end of its part of the day; the weigh-in is a morning thing
  const blockOf = (h: Habit): Block | undefined => plan?.routines[h.id]?.block, parts = live.some(blockOf)
  type Extra = { block?: Block; key: string; until?: Placed['until']; emoji: string; name: string; sub: string; node: React.ReactNode }
  const place = (key: string, own?: Block) => { const b = partOf(plan, key, own); return { key, ...(b ? { block: b } : {}) } }
  const cardio = plan?.items.find((x) => itemKey(x.id) === CARDIO_ITEM), gym = shown.find((h) => h.id === GYM_HABIT), order = plan?.rows?.order ?? []
  // cardio stands right under Gym until it is moved, rest days too: it is the other half of training, and the way into its own side of Strong
  const cardioBlock = gym && !order.includes(CARDIO_ITEM) ? blockOf(gym) : cardio?.block
  const extra: Extra[] = [
    // the weigh-in is a morning thing
    ...(weigh ? [{ ...place('weigh', 'waking'), emoji: '⚖️', name: 'Weigh-in', sub: 'Once a week', node: <WeighCard today={today} last={weigh.last} /> }] : []),
    ...due.filter((x) => x.key !== CARDIO_ITEM && (showAll || !isHidden(x.key))).map((x) => ({ block: x.block, key: x.key, emoji: x.emoji, name: x.name, sub: ruleSaid(x.rule, plan!.marks[x.key]), node: <DueRow item={x} shown={stepsToday(x.id, x.steps, plan!, ticks, today)} ctx={routineCtx!} onEdit={() => setEditing({ id: x.id, item: true })} /> })),
    ...(showAll || !planHidden ? [{ ...place(PLANNING, 'evening'), emoji: '🗓️', name: 'Planning', sub: 'Plan tomorrow with Claude', node: <PlanningRow p={taskCtx.planning} /> }] : []),
    // one-offs stand at the top (so they are put in last): they are the only things on the list that are not here every day or by themselves
    ...taskCtx.tasks.filter((t) => showAll || !isHidden(t.key)).reverse().map((t) => ({ ...place(t.key), key: t.key, until: 'top' as const, emoji: '📌', name: t.text, sub: 'Task', node: <TaskRow t={t} today={today} ctx={taskCtx} /> })),
    ...(cardio && (showAll || !isHidden(CARDIO_ITEM)) ? [{ block: cardioBlock, key: CARDIO_ITEM, until: { under: GYM_HABIT }, emoji: cardio.emoji, name: cardio.name, sub: ruleSaid(cardio.rule, plan!.marks[CARDIO_ITEM]), node: <CardioRow today={today} name={cardio.name} xp={TIER_XP[cardio.tier]} due={due.some((x) => x.key === CARDIO_ITEM)} done={linked.cardio} onEdit={() => setEditing({ id: cardio.id, item: true })} /> }] : []),
  ]
  // the card that ends the day is the very last row, under Planning too, and is not moved: it is what they see lying down
  const last = extra.find((x) => x.key === BEDTIME_ITEM)
  type Entry = { habit: Habit } | Extra
  // each part of the day stands once, in the day's order; inside it the rows keep the order they were given (lib/routines/order.ts), and Arrange shows that order plainly
  const byKey = new Map<string, Entry>([...shown.map((habit) => [habit.id, { habit }] as const), ...extra.map((x) => [x.key, x] as const)])
  const rows: Placed[] = inOrder([...shown.map((h) => ({ key: h.id, habit: true as const, ...(blockOf(h) ? { block: blockOf(h) } : {}) })), ...extra.filter((x) => x !== last).map(({ key, block, until }) => ({ key, ...(block ? { block } : {}), ...(until ? { until } : {}) }))], order, parts)
  const entries: Entry[] = [...rows.map((x) => byKey.get(x.key)!), ...(last ? [last] : [])]
  const partName = (e: Entry | undefined): string => { if (!e) return ''; const b = 'habit' in e ? blockOf(e.habit) : e.block; return b ? BLOCK_NAME[b] : 'Any time' }

  const tickCounts = useMemo(() => {
    const out: Record<string, number> = {}
    for (const day of Object.values(ticks))
      for (const id of Object.keys(day)) out[id] = (out[id] ?? 0) + 1
    return out
  }, [ticks])

  // while arranging, a tap on a row does nothing (no stray ticks)
  const idle: HabitActions = { ...actions, onToggle: () => {} }
  const commit = (next: Habit[]) => actions.onReorder(next.map((h) => h.id))
  // the day as the voice above it sees it (lib/voice/mind.ts). Cardio is on its list only when it comes round, or was done anyway
  const hand = (id: string): boolean => !isVitalHabit(id) && !(id === SLEEP_HABIT && linked.sleep.state !== 'off'), stamp = new Date(), monday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7
  const cardioItem = plan?.items.find((x) => itemKey(x.id) === CARDIO_ITEM), cardioDone = Boolean(linked.cardio) || isDone(CARDIO_ITEM)
  const things: One[] = [
    ...live.map((h): One => ({ id: h.id, name: h.name, xp: TIER_XP[h.tier], tag: domainOf(h), pillar: h.tier === 'pillar', block: blockOf(h), from: h.spans[h.spans.length - 1].from, done: isDone(h.id), at: todayTicks[h.id], ...(hand(h.id) ? {} : { band: true as const }) })),
    ...(plan && cardioItem && (cardioDone || due.some((x) => x.key === CARDIO_ITEM)) ? [{ id: CARDIO_ITEM, name: cardioItem.name, xp: TIER_XP[cardioItem.tier], tag: 'cardio' as const, pillar: false, block: cardioItem.block, from: plan.from, done: cardioDone, at: todayTicks[CARDIO_ITEM], ...(cardioItem.rule.k === 'days' ? { on: cardioItem.rule.on } : {}) }] : []),
  ]
  const pace = waterPace(linked, today)
  const lastNight = linked.sleep.nights[today], aimed = aim && things.find((o) => o.tag === aim.area)
  const world: World = {
    today, late: calendarDay() !== today, clock: `${String(stamp.getHours()).padStart(2, '0')}:${String(stamp.getMinutes()).padStart(2, '0')}`, list: things, ticks,
    night: { score: linked.sleep.night?.score, min: lastNight?.sleepMin, tonight: (today >= NIGHT_FROM ? nightOf(linked.sleep.nights, today)?.tonight : null) ?? undefined },
    ...(live.some((h) => h.id === WATER_HABIT) && pace ? { water: { ...pace, id: WATER_HABIT } } : {}),
    ...(live.some((h) => h.id === STEPS_HABIT) && linked.vitals.steps !== undefined ? { steps: { now: linked.vitals.steps, goal: STEPS_GOAL } } : {}),
    tasks: taskCtx.tasks.filter((t) => !t.done).map((t) => ({ id: t.key, text: t.text, days: Math.round((Date.parse(today) - Date.parse(t.from)) / 864e5) })),
    aim: aim ? { name: AREA_NAME[aim.area], have: aim.have, days: aim.days, left: 7 - monday - (aimed?.done ? 1 : 0), ...(aimed && !aimed.done ? { id: aimed.id } : {}) } : null,
    planned: planned !== null,
  }
  const setBlock = (id: string, b: Block | undefined) => {
    const base = plan ?? emptyPlan(today), { block: _, ...rest } = base.routines[id] ?? {}, r = { ...rest, ...(b ? { block: b } : {}) }, routines = { ...base.routines }
    if (Object.keys(r).length) routines[id] = r; else delete routines[id]
    planCtx.onPlan({ ...base, routines }, true)
  }
  // while arranging, a row dragged past one that stands in another part of the day goes into that part
  const grabbed = useRef<string | null>(null)
  const move = (next: string[], id: string) => {
    planCtx.onPlan(moved(plan ?? emptyPlan(today), rows, next, id, parts, habits.map((h) => h.id)), true)
    if (live.some((h) => h.id === id)) actions.onReorder(next.filter((k) => live.some((h) => h.id === k)))
  }
  /** Keyboard equivalent of a drag: swap one row with its neighbour. */
  const swap = <T,>(list: readonly T[], index: number, dir: -1 | 1): T[] | null => {
    const to = index + dir
    if (to < 0 || to >= list.length) return null
    const next = [...list]
    ;[next[index], next[to]] = [next[to], next[index]]
    return next
  }
  const nudge = (key: string, dir: -1 | 1) => { const l = rows.map((x) => x.key), next = swap(l, l.indexOf(key), dir); if (next) move(next, key) }

  return (
    <div className="space-y-4">
      {!arranging && things.length > 0 && <VoiceCard world={world} drankAt={linked.vitals.waterAt} />}
      <div className="today-head">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 className="today-title">Today</h2>
            <span className="num text-sm font-bold">
              {doneCount}/{live.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setArranging((a) => !a)
              setOpenId(null)
            }}
            aria-pressed={arranging}
            className={`neo-button px-3 py-1 text-[11px] font-bold uppercase ${arranging ? 'neo-card-yellow' : 'bg-white'}`}
          >
            {arranging ? '✓ Done arranging' : '⠿ Arrange'}
          </button>
        </div>
        {live.length > 0 && (
          <>
            <div
              className="day-track"
              role="progressbar"
              aria-label="Habits ticked today"
              aria-valuemin={0}
              aria-valuemax={live.length}
              aria-valuenow={doneCount}
              style={{ ['--n' as string]: live.length }}
            >
              {live.map((h) => (
                <i key={h.id} className={isDone(h.id) ? (h.tier === 'pillar' ? 'on is-pillar' : 'on') : h.tier === 'pillar' ? 'is-pillar' : ''} data-tag={h.tier === 'pillar' ? domainOf(h) : undefined} />
              ))}
            </div>
            {aim && <p className="day-aim"><b>{AREA_NAME[aim.area]}</b> on {aim.days} {aim.days === 1 ? 'day' : 'days'} this week: {aim.have >= aim.days ? 'met' : `${aim.have} so far`}</p>}
            <p className="day-caption">
              {doneCount === live.length
                ? 'Perfect day. Everything on the list is done.'
                : `${live.length - doneCount} to a perfect day${pillars.length ? ` · ${pillars.filter((h) => isDone(h.id)).length}/${pillars.length} pillars` : ''}`}
            </p>
          </>
        )}
      </div>

      {arranging && (
        <p className="text-[11px] font-bold leading-relaxed text-neo-gray-dark">
          Arranging: drag the ⠿ handle, or focus it and press ↑ ↓. Drag past a row in another part of the day to move it there. What is not here every day is on the list today, and keeps its place for the next time. Ticking is paused until you are done.
        </p>
      )}

      {!arranging && asks.map((q) => <AskCard key={q.key} q={q} onAnswer={(yes) => planCtx.onAnswer(q, yes)} />)}

      {live.length === 0 && extra.length === 0 ? (
        <div className="neo-card bg-white px-4 py-6 text-center text-sm font-bold text-neo-gray-dark">
          Nothing on today&apos;s checklist. Add one below, or pull one off the shelf.
        </div>
      ) : entries.length === 0 ? (
        <div className="all-done neo-card neo-card-yellow px-4 py-6 text-center">
          <div className="font-display text-2xl font-bold uppercase tracking-wider">All done</div>
          <div className="mt-1 text-sm font-bold opacity-75">Everything on today&apos;s list is ticked. Tap “show” below to look back over it.</div>
        </div>
      ) : (
        <Reorder.Group axis="y" values={rows.map((x) => x.key)} onReorder={(next) => { if (grabbed.current) move(next, grabbed.current) }} className="space-y-2">
          <AnimatePresence initial={false}>
          {entries.flatMap((e, n) => {
            const head = parts && partName(e) !== partName(entries[n - 1]) ? <h3 className="part-head">{partName(e)}</h3> : null
            // while arranging the heading stands apart, or it would be dragged along with the first row under it
            const apart = arranging && head ? [<li key={`head:${partName(e)}`} className="list-none">{head}</li>] : []
            if (!('habit' in e) && arranging) return [...apart, e === last
              ? <li key={e.key} data-habit-row={e.key} className="list-none"><div className="neo-button placed-row is-fixed"><span aria-hidden className="due-icon">{e.emoji}</span><span className="min-w-0 flex-1"><b>{e.name}</b><small>Always last</small></span></div></li>
              : <PlacedRow key={e.key} id={e.key} emoji={e.emoji} name={e.name} sub={e.sub} onNudge={(dir) => nudge(e.key, dir)} onGrab={() => { grabbed.current = e.key }} />]
            if (!('habit' in e)) return <motion.li key={e.key} layout="position" data-habit-row={e.key} className="list-none" exit={{ opacity: 0, scale: 0.9, height: 0, marginTop: 0, transition: { duration: 0.28 } }}>{head}{e.node}</motion.li>
            const { habit: h } = e
            return [...apart,
            <ChecklistRow
              key={h.id}
              head={arranging ? null : head}
              block={blockOf(h)}
              onBlock={(b) => setBlock(h.id, b)}
              onGrab={() => { grabbed.current = h.id }}
              load={plan?.routines[h.id]?.load}
              routine={routineCtx && steps[h.id] ? { shown: steps[h.id], ctx: routineCtx } : undefined}
              onSteps={() => setEditing({ id: h.id, item: false })}
              habit={h}
              onNudge={(dir) => nudge(h.id, dir)}
              arranging={arranging}
              ticks={ticks}
              today={today}
              open={openId === h.id}
              onOpen={setOpenId}
              tickCount={tickCounts[h.id] ?? 0}
              actions={arranging ? idle : actions}
              linked={linked}
            />,
            ]
          })}
          </AnimatePresence>
        </Reorder.Group>
      )}
      {!arranging && !showDone && doneHidden > 0 && (
        <button type="button" onClick={() => setShowDone(true)} className="w-full text-center text-[11px] font-bold uppercase text-neo-gray-dark underline">
          {doneHidden} done today · show
        </button>
      )}
      {!arranging && showDone && doneCount > 0 && (
        <button type="button" onClick={() => setShowDone(false)} className="w-full text-center text-[11px] font-bold uppercase text-neo-gray-dark underline">
          Hide done ones
        </button>
      )}

      <ConditionCard facts={facts} exercise={exercise} today={today} />

      <WeekReview {...week} />

      {weekly.reviews.length>0 && <details className="neo-card px-3">
        <summary className="cursor-pointer py-3 text-sm font-bold">
          Monthly reviews · {weekly.reviews.filter(r=>!r.done).length} open
        </summary>
        <MonthReviews reviews={weekly.reviews} onToggle={weekly.onToggleReview} onOpen={weekly.onOpenMonth}/>
      </details>}

      {weekly.sunday.tasks.length > 0 && <SundayPanel
        tasks={weekly.sunday.tasks}
        isSunday={weekly.sunday.isSunday}
        ticks={ticks}
        today={today}
        onToggle={actions.onToggle}
        onChange={weekly.sunday.onChange}
      />}

      <button type="button" className="neo-button task-add" onClick={() => setWriting(true)}>＋ Task</button>
      {writing && <NewTask today={today} onAdd={taskCtx.onAdd} onClose={() => setWriting(false)} />}
      <div className="add-two"><AddHabit onAdd={actions.onAdd} /><button type="button" className="neo-button" onClick={() => setAdding(true)}>＋ Now and then</button></div>
      {plan && plan.items.length > 0 && <Coming plan={plan} ticks={ticks} today={today} onEdit={(id) => setEditing({ id, item: true })} />}
      {adding && <NewItem plan={plan} today={today} onPlan={planCtx.onPlan} onClose={() => setAdding(false)} />}
      {editing && (() => {
        const item = editing.item ? plan?.items.find((x) => x.id === editing.id) : undefined, name = editing.item ? item?.name : habits.find((h) => h.id === editing.id)?.name
        return name ? <StepsEditor owner={editing.id} item={item} name={name} plan={plan} today={today} onPlan={planCtx.onPlan} onClose={() => setEditing(null)} /> : null
      })()}

      {shelf.length > 0 && (
        <>
          <button
            onClick={() => setShelfOpen((s) => !s)}
            aria-expanded={shelfOpen}
            className="flex w-full items-center justify-between border-b-2 border-black pb-1"
          >
            <span className="hud-label border-black text-sm">Shelf · {shelf.length} off</span>
            <span className="text-xs font-bold text-neo-gray-dark">
              {shelfOpen ? 'Hide ▲' : 'Show ▼'}
            </span>
          </button>
          {shelfOpen && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex-1 text-[11px] font-bold leading-relaxed text-neo-gray-dark">
                  {picking
                    ? 'Pick the ones to erase. Sealed months keep showing them; this month will not.'
                    : 'Off the checklist, and off this month’s graph until you put one back. Tap one to return it to today, ⋯ to rename or delete it. Use Arrange to reorder.'}
                </p>
                {picking ? (
                  <div className="flex gap-2">
                    <button
                      onClick={endPicking}
                      className="neo-button bg-white px-3 py-1.5 text-[11px] font-bold uppercase"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={picked.length === 0}
                      onClick={() => {
                        actions.onDeleteMany(picked)
                        endPicking()
                      }}
                      className="neo-button neo-card-red px-3 py-1.5 text-[11px] font-bold uppercase disabled:pointer-events-none disabled:opacity-40"
                    >
                      Delete {picked.length}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setPicking(true)}
                    className="neo-button bg-white px-3 py-1.5 text-[11px] font-bold uppercase"
                  >
                    🗑 Clean up
                  </button>
                )}
              </div>
              <Reorder.Group axis="y" values={shelf} onReorder={commit} className="space-y-2">
                {shelf.map((h, i) => (
                  <ShelfRow
                    key={h.id}
                    habit={h}
                    onNudge={(dir) => { const next = swap(shelf, i, dir); if (next) commit(next) }}
                    arranging={arranging}
                    open={openId === h.id}
                    onOpen={setOpenId}
                    tickCount={tickCounts[h.id] ?? 0}
                    actions={actions}
                    picking={picking}
                    picked={picked.includes(h.id)}
                    onPick={togglePick}
                  />
                ))}
              </Reorder.Group>
            </>
          )}
        </>
      )}

      <div className="text-center text-[10px] font-bold text-neo-gray-dark">
        {habits.length} habits in the library
      </div>
      <div className="text-center"><LoadPlan habits={habits} reserved={planCtx.reserved} today={today} onStart={planCtx.onStart} /></div>
      <div className="text-center flex flex-wrap justify-center gap-3"><LoadReminders /></div>
      {plan && <Counts plan={plan} ticks={ticks} today={today} onTick={planCtx.onTick} />}
    </div>
  )
}
