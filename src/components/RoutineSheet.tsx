// The steps of a routine, in the order they are done, each with its fine detail in sight. Tap them off one by one or all at once: what matters to the
// schedule (a step that is not for every day) is remembered; an everyday step left out simply lapses.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { itemKey, listOf, ruleSaid, stageOf, toStage, putOff, doneBefore, type Item, type Plan, type Shown, type Step } from '../lib/routines/rules'
import { setProgress, useProgress } from '../lib/routines/store'
import type { Ticks } from '../lib/store'
import { BreathPacer } from './BreathPacer'
import { Sheet } from './Sheet'

export interface RoutineCtx {
  plan: Plan
  ticks: Ticks
  today: string
  /** tick it, with the steps that were done */
  onFinish: (owner: string, isItem: boolean, shown: Shown[], done: string[]) => void
  onUndo: (owner: string, isItem: boolean, shown: Shown[]) => void
  onPlan: (plan: Plan, coalesce?: boolean) => void
  /** one key on or off, on these days */
  onKey: (key: string, on: boolean, days: string[]) => void
}
/** A row with several things in it, part way through: it is green from the left by the share ticked (index.css, `.has-part`). `none`: nothing to show. */
export const partFill = (share: number | undefined): { className: string; style?: CSSProperties } => (share && share < 1 ? { className: ' has-part', style: { ['--part' as string]: `${Math.round(share * 100)}%` } } : { className: '' })
/** The steps of this routine ticked today and not yet finished with. */
export const useStepsDone = (today: string, owner: string, shown: readonly Shown[]): number => { const part = useProgress(today, owner); return shown.filter((s) => part.includes(s.id)).length }
const LATER: [string, number][] = [['3 days', 3], ['1 week', 7], ['2 weeks', 14], ['1 month', 30], ['3 months', 91]]

export function RoutineSheet({ owner, isItem = false, name, emoji, shown, how, turn, delay, done, ctx, onClose, onEdit }: { owner: string; isItem?: boolean; name: string; emoji: string; shown: Shown[]; how?: string; turn?: string; delay?: boolean; done: boolean; ctx: RoutineCtx; onClose: () => void; onEdit?: () => void }) {
  const { plan, ticks, today } = ctx, part = useProgress(today, owner), [later, setLater] = useState(false)
  // once it is finished, a step with a rule says what was written; the others were all done unless they were left out here
  const isOn = (s: Shown): boolean => (done ? (s.kept ? Boolean(ticks[today]?.[s.key]) : !part.length || part.includes(s.id)) : part.includes(s.id))
  const some = shown.filter((s) => part.includes(s.id)).length, all = some === shown.length
  const flip = (s: Shown) => { if (done) return; const next = part.includes(s.id) ? part.filter((x) => x !== s.id) : [...part, s.id]; setProgress(today, owner, next); try { navigator.vibrate?.(10) } catch { /* no vibration here */ } }
  const finish = (ids: string[]) => { setProgress(today, owner, ids); ctx.onFinish(owner, isItem, shown, ids); onClose() }
  let group: string | undefined
  return (
    <Sheet title={`${emoji} ${name}`} sub={shown.length ? `${shown.length} ${shown.length === 1 ? 'step' : 'steps'}` : undefined} onClose={onClose} foot={
      done ? <button type="button" className="sheet-go is-undo" onClick={() => { ctx.onUndo(owner, isItem, shown); onClose() }}>✓ Done · Undo</button> : (
        <div className="sheet-two">
          {some > 0 && !all && <button type="button" className="sheet-go is-part" onClick={() => finish(part)}>Only these {some}</button>}
          <button type="button" className="sheet-go" onClick={() => finish(shown.map((s) => s.id))}>{shown.length > 1 ? 'All done' : 'Done'}</button>
        </div>)
    }>
      {(turn || how) && <p className="step-lead">{turn && <b>{turn}</b>}{how}</p>}
      {shown.length > 0 && <ol className="steps">
        {shown.map((s, i) => {
          const head = s.group && s.group !== group ? s.group : null; group = s.group
          return (
            <li key={s.id}>
              {head && <h3>{head}</h3>}
              <button type="button" role="checkbox" aria-checked={isOn(s)} disabled={done} onClick={() => flip(s)}>
                <i aria-hidden>{isOn(s) ? '✓' : i + 1}</i>
                <span><b>{s.text}{s.star && <em>Core</em>}</b>{s.turn && <strong>{s.turn}</strong>}{s.how && <small>{s.how}</small>}</span>
              </button>
              {s.pace && !done && <BreathPacer pace={s.pace} onFull={() => { if (!part.includes(s.id)) setProgress(today, owner, [...part, s.id]) }} />}
              {s.rule?.k === 'stages' && <Stage step={s} ctx={ctx} />}
            </li>
          )
        })}
      </ol>}
      <div className="step-more">
        {delay && !done && <button type="button" aria-expanded={later} onClick={() => setLater((v) => !v)}>Not now…</button>}
        {onEdit && <button type="button" onClick={onEdit}>Edit</button>}
      </div>
      {later && !done && <div className="log-picks is-later" role="group" aria-label="Ask me again in">{LATER.map(([w, n]) => <button key={n} type="button" onClick={() => { ctx.onPlan(putOff(plan, `r:${owner}`, n, today)); onClose() }}>{w}</button>)}</div>}
    </Sheet>
  )
}

/** Where a step that grows stands, and the way back when it is too much. */
function Stage({ step, ctx: { plan, ticks, today, onPlan } }: { step: Shown; ctx: RoutineCtx }) {
  const [sure, setSure] = useState(false), rule = step.rule
  if (rule?.k !== 'stages') return null
  const past = doneBefore(ticks, step.key, today), n = stageOf(rule, plan.marks[step.key], past[past.length - 1], today)
  const back = () => { onPlan(n > 0 ? toStage(plan, step.key, n - 1, today) : putOff(plan, step.key, 7, today)); setSure(false) }
  return (
    <div className="step-stage">
      <span>{rule.list[n].name}</span>
      {rule.back && (n > 0 || rule.slip) && (sure ? <><button type="button" onClick={back}>{n > 0 ? `Go back to ${rule.list[n - 1].name.toLowerCase()}` : 'Rest it for a week'}</button><button type="button" onClick={() => setSure(false)}>Keep going</button></> : <button type="button" onClick={() => setSure(true)}>{rule.back}</button>)}
    </div>
  )
}

/** A checklist that waits: what is ticked stays ticked, what is not stays in sight, for as many days as it takes. */
function ListRow({ item, ctx, onEdit }: { item: Item & { done: boolean }; ctx: RoutineCtx; onEdit?: () => void }) {
  const [open, setOpen] = useState(false), { ticks, today } = ctx, all = listOf(item, ticks, today), left = all.filter((x) => !x.on.length), key = itemKey(item.id)
  const sub = item.done ? 'All there' : left.length === all.length ? `${all.length} to check` : left.length === 0 ? 'All there' : `Left: ${left.map((x) => x.step.text).join(', ')}`
  const flip = (x: (typeof all)[number]) => { if (item.done) return; ctx.onKey(x.key, !x.on.length, x.on.length ? x.on : [today]); if (!x.on.length && left.length === 1) { ctx.onKey(key, true, [today]); setOpen(false) } }
  const finish = () => { for (const x of left) ctx.onKey(x.key, true, [today]); ctx.onKey(key, true, [today]); setOpen(false) }
  let group: string | undefined
  return (
    <Row emoji={item.emoji} name={item.name} sub={sub} done={item.done} share={item.done ? 0 : (all.length - left.length) / Math.max(1, all.length)} due onOpen={() => setOpen(true)} onCheck={() => (item.done ? ctx.onKey(key, false, [today]) : setOpen(true))}>
      {open && <Sheet title={`${item.emoji} ${item.name}`} sub={item.done || !left.length ? 'All there' : `${left.length} left`} onClose={() => setOpen(false)} foot={item.done ? <button type="button" className="sheet-go is-undo" onClick={() => { ctx.onKey(key, false, [today]) }}>✓ Done · Undo</button> : <button type="button" className="sheet-go" onClick={finish}>{left.length === all.length ? 'Have it all' : left.length ? `Have the other ${left.length} too` : 'Done'}</button>}>
        {item.how && <p className="step-lead">{item.how}</p>}
        <ul className="steps is-list">{all.map((x) => { const head = x.step.group && x.step.group !== group ? x.step.group : null; group = x.step.group; return (
          <li key={x.key}>{head && <h3>{head}</h3>}<button type="button" role="checkbox" aria-checked={x.on.length > 0} disabled={item.done} onClick={() => flip(x)}><i aria-hidden>{x.on.length ? '✓' : ''}</i><span><b>{x.step.text}</b>{x.step.how && <small>{x.step.how}</small>}</span></button></li>
        ) })}</ul>
        {onEdit && <div className="step-more"><button type="button" onClick={() => { setOpen(false); onEdit() }}>Edit</button></div>}
      </Sheet>}
    </Row>
  )
}

/** Something due today that is not an everyday habit. */
export function DueRow({ item, shown, ctx, onEdit }: { item: Item & { done: boolean; turn?: string; since: string | null }; shown: Shown[]; ctx: RoutineCtx; onEdit?: () => void }) {
  return item.list ? <ListRow item={item} ctx={ctx} onEdit={onEdit} /> : <OnceRow item={item} shown={shown} ctx={ctx} onEdit={onEdit} />
}
function OnceRow({ item, shown, ctx, onEdit }: { item: Item & { done: boolean; turn?: string; since: string | null }; shown: Shown[]; ctx: RoutineCtx; onEdit?: () => void }) {
  const [open, setOpen] = useState(false), ticked = useStepsDone(ctx.today, item.id, shown), going = item.done ? 0 : ticked
  const waited = item.since ? `Since ${new Date(item.since + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long' })}` : null
  const sub = [item.turn, going ? `${going} of ${shown.length} done` : shown.length ? `${shown.length} steps` : null, waited].filter(Boolean).join(' · ') || ruleSaid(item.rule, ctx.plan.marks[`r:${item.id}`])
  return (
    <Row emoji={item.emoji} name={item.name} sub={sub} done={item.done} share={going / Math.max(1, shown.length)} due onOpen={() => setOpen(true)} onCheck={() => (item.done ? ctx.onUndo(item.id, true, shown) : ctx.onFinish(item.id, true, shown, shown.map((s) => s.id)))}>
      {open && <RoutineSheet owner={item.id} isItem name={item.name} emoji={item.emoji} shown={shown} how={item.how} turn={item.turn} delay={item.delay} done={item.done} ctx={ctx} onClose={() => setOpen(false)} onEdit={onEdit && (() => { setOpen(false); onEdit() })} />}
    </Row>
  )
}

/** A row that opens on a tap and is ticked by its own box. */
export function Row({ emoji, name, sub, done, due, xp, share, onOpen, onCheck, children }: { emoji: string; name: string; sub: string; done: boolean; due?: boolean; /** how much of it is ticked, 0 to 1 */ share?: number; xp?: ReactNode; onOpen: () => void; onCheck: () => void; children?: ReactNode }) {
  const fill = partFill(due && !done ? share : 0)
  return (
    <div className={`${due ? 'due-row neo-button' : 'routine-in'} ${done ? 'is-done' : ''}${fill.className}`} style={fill.style}>
      <button type="button" className="routine-open" onClick={onOpen} aria-haspopup="dialog"><span aria-hidden className="due-icon">{emoji}</span><span className="min-w-0 flex-1"><b>{name}</b><small>{sub}</small></span>{xp}</button>
      <button type="button" className="routine-check" role="checkbox" aria-checked={done} aria-label={`${name}: ${done ? 'done' : 'mark all done'}`} onClick={onCheck}><span aria-hidden>{done ? '✓' : ''}</span></button>
      {children}
    </div>
  )
}

/** What a routine says about today under its name: the steps that are not for every day, or how many there are. */
export function todayLine(shown: readonly Shown[]): string {
  const special = shown.filter((s: Step) => s.rule).map((s) => s.text)
  return special.length ? special.join(' · ') : shown.length === 1 ? shown[0].text : `${shown.length} ${shown.length === 1 ? 'step' : 'steps'}`
}
