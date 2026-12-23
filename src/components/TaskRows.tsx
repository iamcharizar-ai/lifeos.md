// A one-off task on the day, and the window to write one down.
import { useState } from 'react'
import { HOW_MAX, TASK_MAX, type TaskToday } from '../lib/taskList'
import { Row } from './RoutineSheet'
import { Sheet } from './Sheet'

export interface TaskCtx { tasks: TaskToday[]; onTick: (key: string, on: boolean) => void; onAdd: (text: string, how: string, day: string) => void; onRemove: (id: string) => void }
const since = (day: string) => new Date(day + 'T12:00:00').toLocaleDateString('en-IN', { weekday: 'long' }), far = (day: string) => new Date(day + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export function TaskRow({ t, today, ctx }: { t: TaskToday; today: string; ctx: TaskCtx }) {
  const [open, setOpen] = useState(false), days = Math.round((Date.parse(today) - Date.parse(t.from)) / 86_400_000), sub = days <= 0 ? 'Once' : `Since ${days < 7 ? since(t.from) : far(t.from)}`
  return (
    <Row emoji="📌" name={t.text} sub={sub} done={t.done} due onOpen={() => setOpen(true)} onCheck={() => ctx.onTick(t.key, !t.done)}>
      {open && <Sheet title={t.text} sub={sub} onClose={() => setOpen(false)} foot={<button type="button" className={`sheet-go ${t.done ? 'is-undo' : ''}`} onClick={() => { ctx.onTick(t.key, !t.done); setOpen(false) }}>{t.done ? '✓ Done · Undo' : 'Done'}</button>}>
        {t.how && <p className="step-lead">{t.how}</p>}
        <div className="step-more"><button type="button" onClick={() => { ctx.onRemove(t.id); setOpen(false) }}>Take it off the list</button></div>
      </Sheet>}
    </Row>
  )
}

export function NewTask({ today, onAdd, onClose }: { today: string; onAdd: TaskCtx['onAdd']; onClose: () => void }) {
  const [text, setText] = useState(''), [how, setHow] = useState(''), [day, setDay] = useState(today), ok = Boolean(text.trim()) && day >= today
  const add = () => { if (ok) { onAdd(text, how, day); onClose() } }
  return (
    <Sheet title="Task" sub="Stays on your list until it is ticked" onClose={onClose} foot={<button type="button" className="sheet-go" disabled={!ok} onClick={add}>Add</button>}>
      <form className="task-form" onSubmit={(e) => { e.preventDefault(); add() }}>
        <label>What<input autoFocus value={text} maxLength={TASK_MAX} onChange={(e) => setText(e.target.value)} /></label>
        <label>Details, if any<input value={how} maxLength={HOW_MAX} onChange={(e) => setHow(e.target.value)} /></label>
        <label>From<input type="date" value={day} min={today} onChange={(e) => setDay(e.target.value)} /></label>
        <button type="submit" hidden />
      </form>
    </Sheet>
  )
}
