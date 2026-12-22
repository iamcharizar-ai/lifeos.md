// Changing a routine: its steps, their order and detail, what comes round now and then, and how often. And reading a plan written elsewhere, with what
// it would change said before anything does.
import { useMemo, useRef, useState } from 'react'
import { TIERS, habitIdFor, type Habit, type Tier } from '../config/habits'
import { BLOCKS, BLOCK_NAME, ruleSaid, toStage, stepKey, type Block, type Item, type Plan, type Rule, type Step, type Weekday } from '../lib/routines/rules'
import { readOffer, startOffer, type Offer, type Started } from '../lib/routines/store'
import { Sheet } from './Sheet'

const DAYS: [Weekday, string][] = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']]
export const emptyPlan = (today: string): Plan => ({ v: 1, from: today, routines: {}, items: [], marks: {} })

/** How often: every time (steps only), on days of the week, or so many days after it was last done. A course or a staged rule is only named: it is changed by going through it. */
function Often({ rule, always, onChange }: { rule: Rule | undefined; always?: boolean; onChange: (r: Rule | undefined) => void }) {
  const [gap, setGap] = useState(rule?.k === 'gap' ? String(rule.days) : '14')
  if (rule && rule.k !== 'days' && rule.k !== 'gap') return <p className="ed-said">{ruleSaid(rule)}</p>
  const setDays = (n: string) => { setGap(n.replace(/\D/g, '').slice(0, 4)); const v = Number(n); if (Number.isInteger(v) && v > 0 && v <= 3650) onChange({ k: 'gap', days: v }) }
  const flip = (d: Weekday) => { if (rule?.k !== 'days') return; const on = rule.on.includes(d) ? rule.on.filter((x) => x !== d) : [...rule.on, d]; if (on.length) onChange({ ...rule, on }) }
  return (
    <div className="ed-often">
      <div className="ed-tabs" role="group" aria-label="How often">
        {always && <button type="button" aria-pressed={!rule} onClick={() => onChange(undefined)}>Every time</button>}
        <button type="button" aria-pressed={rule?.k === 'days'} onClick={() => rule?.k !== 'days' && onChange({ k: 'days', on: [0] })}>On days</button>
        <button type="button" aria-pressed={rule?.k === 'gap'} onClick={() => rule?.k !== 'gap' && setDays(gap || '14')}>Every so often</button>
      </div>
      {rule?.k === 'days' && <div className="ed-days">{DAYS.map(([d, n]) => <button key={d} type="button" aria-pressed={rule.on.includes(d)} onClick={() => flip(d)}>{n}</button>)}</div>}
      {rule?.k === 'gap' && <label className="ed-gap"><input inputMode="numeric" value={gap} onChange={(e) => setDays(e.target.value)} aria-label="Days" /> days after I last did it</label>}
    </div>
  )
}

function StepRow({ step, i, n, open, onOpen, onChange, onMove, onDelete, stage }: { step: Step; i: number; n: number; open: boolean; onOpen: () => void; onChange: (s: Step) => void; onMove: (d: -1 | 1) => void; onDelete: () => void; stage?: { at: number; to: (n: number) => void } }) {
  const patch = (p: Partial<Step>) => onChange(Object.fromEntries(Object.entries({ ...step, ...p }).filter(([, v]) => v !== undefined && v !== '')) as unknown as Step)
  return (
    <li className={open ? 'is-open' : ''}>
      <div className="ed-row"><button type="button" className="ed-name" aria-expanded={open} onClick={onOpen}><b>{step.text}</b>{(step.rule || step.on) && <small>{step.rule ? ruleSaid(step.rule, stage && { stage: stage.at }) : ruleSaid({ k: 'days', on: step.on! })}</small>}</button>
        <button type="button" disabled={i === 0} onClick={() => onMove(-1)} aria-label={`Move ${step.text} up`}>▲</button><button type="button" disabled={i === n - 1} onClick={() => onMove(1)} aria-label={`Move ${step.text} down`}>▼</button></div>
      {open && <div className="ed-in">
        <input defaultValue={step.text} maxLength={120} aria-label="Step" onBlur={(e) => { const v = e.target.value.trim(); if (v && v !== step.text) patch({ text: v }); else e.target.value = step.text }} />
        <textarea defaultValue={step.how ?? ''} maxLength={400} rows={3} aria-label="How" placeholder="How: the small details" onBlur={(e) => { const v = e.target.value.trim(); if (v !== (step.how ?? '')) patch({ how: v || undefined }) }} />
        <Often rule={step.rule} always onChange={(rule) => patch({ rule })} />
        {step.rule?.k === 'stages' && stage && <div className="ed-tabs" role="group" aria-label="Stage">{step.rule.list.map((p, k) => <button key={p.name} type="button" aria-pressed={k === stage.at} onClick={() => stage.to(k)}>{p.name}</button>)}</div>}
        <button type="button" className="ed-del" onClick={onDelete}>Remove this step</button>
      </div>}
    </li>
  )
}

export function StepsEditor({ owner, name, plan, today, item, onPlan, onClose }: { owner: string; name: string; plan: Plan | null; today: string; item?: Item; onPlan: (p: Plan, coalesce?: boolean) => void; onClose: () => void }) {
  const base = plan ?? emptyPlan(today), steps = (item ? item.steps : base.routines[owner]?.steps) ?? [], [open, setOpen] = useState<string | null>(null), [text, setText] = useState('')
  const save = (next: Step[], p: Plan = base) => {
    const list = next.length ? { steps: next } : {}
    if (item) { onPlan({ ...p, items: p.items.map((x) => { if (x.id !== owner) return x; const { steps: _, ...rest } = x; return { ...rest, ...list } }) }, true); return }
    const { steps: _, ...rest } = p.routines[owner] ?? {}, r = { ...rest, ...list }, routines = { ...p.routines }
    if (Object.keys(r).length) routines[owner] = r; else delete routines[owner]
    onPlan({ ...p, routines }, true)
  }
  const add = (e: React.FormEvent) => { e.preventDefault(); const t = text.trim(); if (!t) return; const id = habitIdFor(t, steps.map((s) => s.id)).slice(0, 61); save([...steps, { id, text: t }]); setText(''); setOpen(id) }
  const move = (i: number, d: -1 | 1) => { const n = [...steps]; [n[i], n[i + d]] = [n[i + d], n[i]]; save(n) }
  const patch = (p: Partial<Item>) => onPlan({ ...base, items: base.items.map((x) => (x.id === owner ? { ...x, ...p } : x)) }, true)
  const block = item ? item.block : base.routines[owner]?.block
  const setBlock = (b: Block | undefined) => { if (item) { const { block: _, ...rest } = item; onPlan({ ...base, items: base.items.map((x) => (x.id === owner ? { ...rest, ...(b ? { block: b } : {}) } : x)) }, true); return } const { block: _, ...rest } = base.routines[owner] ?? {}, r = { ...rest, ...(b ? { block: b } : {}) }, routines = { ...base.routines }; if (Object.keys(r).length) routines[owner] = r; else delete routines[owner]; onPlan({ ...base, routines }, true) }
  return (
    <Sheet title={name} sub={item ? ruleSaid(item.rule, base.marks[`r:${owner}`]) : 'Steps'} onClose={onClose} foot={<button type="button" className="sheet-go" onClick={onClose}>Done</button>}>
      {item && <Often rule={item.rule} onChange={(rule) => rule && patch({ rule })} />}
      <div className="ed-tabs is-blocks" role="group" aria-label="Part of the day">{BLOCKS.map((b) => <button key={b} type="button" aria-pressed={b === block} onClick={() => setBlock(b === block ? undefined : b)}>{BLOCK_NAME[b]}</button>)}</div>
      {steps.length > 0 && <ol className="ed-steps">{steps.map((s, i) => { const key = stepKey(owner, s.id); return <StepRow key={s.id} step={s} i={i} n={steps.length} open={open === s.id} onOpen={() => setOpen(open === s.id ? null : s.id)} onChange={(x) => save(steps.map((y) => (y.id === s.id ? x : y)))} onMove={(d) => move(i, d)} onDelete={() => { setOpen(null); save(steps.filter((y) => y.id !== s.id)) }} stage={{ at: base.marks[key]?.stage ?? 0, to: (n) => onPlan(toStage(base, key, n, today), true) }} /> })}</ol>}
      <form className="ed-add" onSubmit={add}><input value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="A step" aria-label="New step" /><button type="submit" disabled={!text.trim()}>Add</button></form>
      {item && <Remove name={item.name} onYes={() => { onPlan({ ...base, items: base.items.filter((x) => x.id !== owner) }); onClose() }} />}
    </Sheet>
  )
}
function Remove({ name, onYes }: { name: string; onYes: () => void }) {
  const [sure, setSure] = useState(false)
  return sure ? <div className="ed-sure"><span>Remove {name}?</span><button type="button" className="ed-del" onClick={onYes}>Remove</button><button type="button" onClick={() => setSure(false)}>Keep</button></div> : <button type="button" className="ed-del" onClick={() => setSure(true)}>Remove {name}</button>
}

/** Something that comes round now and then: added here, then opened for its steps. */
export function NewItem({ plan, today, onPlan, onClose }: { plan: Plan | null; today: string; onPlan: (p: Plan) => void; onClose: () => void }) {
  const [name, setName] = useState(''), [emoji, setEmoji] = useState('⭐'), [rule, setRule] = useState<Rule>({ k: 'gap', days: 14 }), [tier, setTier] = useState<Exclude<Tier, 'pillar'>>('basic')
  const base = plan ?? emptyPlan(today), t = name.trim()
  const add = () => { if (!t) return; const id = habitIdFor(t, base.items.map((x) => x.id)).slice(0, 61); onPlan({ ...base, items: [...base.items, { id, name: t, emoji: emoji.trim() || '⭐', tier, rule, delay: true }] }); onClose() }
  return (
    <Sheet title="Now and then" sub="Shows only when it is due" onClose={onClose} foot={<button type="button" className="sheet-go" disabled={!t} onClick={add}>Add</button>}>
      <form className="ed-add is-first" onSubmit={(e) => { e.preventDefault(); add() }}><input className="is-emoji" value={emoji} onChange={(e) => setEmoji(e.target.value)} aria-label="Emoji" /><input autoFocus value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" /></form>
      <Often rule={rule} onChange={(r) => r && setRule(r)} />
      <div className="ed-tabs" role="group" aria-label="Worth">{TIERS.filter((x): x is Exclude<Tier, 'pillar'> => x !== 'pillar').map((x) => <button key={x} type="button" aria-pressed={x === tier} onClick={() => setTier(x)}>{x}</button>)}</div>
    </Sheet>
  )
}

/** A plan from a file: what it would change, then a yes. */
export function LoadPlan({ habits, reserved, today, onStart }: { habits: Habit[]; reserved: readonly string[]; today: string; onStart: (s: Started) => void }) {
  const file = useRef<HTMLInputElement>(null), [offer, setOffer] = useState<Offer | null>(null), [bad, setBad] = useState('')
  const start = useMemo(() => (offer ? startOffer(offer, habits, reserved, today) : null), [offer, habits, reserved, today])
  const read = async (f: File | undefined) => {
    if (!f) return
    let got: Offer | null = null
    try { got = f.size < 500_000 ? readOffer(JSON.parse(await f.text())) : null } catch { /* said below */ }
    setBad(got ? '' : 'That file is not a plan.'); setOffer(got); if (file.current) file.current.value = ''
  }
  const list = (title: string, xs: string[]) => xs.length > 0 && <section className="load-part"><h3>{title} <b>{xs.length}</b></h3><p>{xs.join(' · ')}</p></section>
  return (
    <>
      <input ref={file} type="file" accept=".json,application/json" hidden aria-label="Plan file" onChange={(e) => void read(e.target.files?.[0])} />
      <button type="button" className="link-btn" onClick={() => file.current?.click()}>Open a plan file</button>
      {bad && <p role="alert" className="log-bad">{bad}</p>}
      {offer && start && <Sheet title={offer.title} sub="Nothing changes until you start it" onClose={() => setOffer(null)} foot={<button type="button" className="sheet-go" onClick={() => { onStart(start); setOffer(null) }}>Start today</button>}>
        {list('New on your list', start.news.added)}{list('Renamed', start.news.changed)}{list('To the shelf', start.news.shelved)}
        {list('With steps', start.habits.filter((h) => start.plan.routines[h.id]?.steps).map((h) => `${h.emoji} ${h.name}`))}
        {list('Now and then', start.plan.items.map((i) => `${i.emoji} ${i.name} (${ruleSaid(i.rule)})`))}
        <p className="ed-said">Nothing is deleted. What goes to the shelf can be put back.</p>
      </Sheet>}
    </>
  )
}
