import { useEffect, useRef, useState } from 'react'
import { countLines, keepLines, readLines, useOwnLines } from '../lib/voice/lines'
import { nextUp, react, reactWater, speak, undone, type Reaction, type World } from '../lib/voice/mind'

/** A tick this fresh was made just now, here or in one of the other apps; an older one only came in with the sync. */
const JUST = 120_000, TAKEN_BACK = 600_000
const near = (at: string | undefined, ms: number): boolean => Boolean(at) && Math.abs(Date.now() - Date.parse(at!)) < ms

/** The voice above the day (lib/voice/mind.ts): what it notices, what is next, and an answer to whatever was just ticked. */
export function VoiceCard({ world, drankAt }: { world: World; /** the last drink */ drankAt?: string }) {
  const own = useOwnLines(), box = useRef<HTMLDivElement>(null), [inView, setInView] = useState(true)
  const [turn, setTurn] = useState(0), [said, setSaid] = useState<Reaction | null>(null)
  const was = useRef<{ day: string; done: Map<string, string | undefined> } | null>(null)
  const speech = speak(world, own, turn), next = world.list.find((o) => o.id === speech.target) ?? nextUp(world), task = world.tasks?.find((t) => t.id === speech.target)
  const goal = said || world.late ? null : task ? { id: task.id, name: task.text } : speech.target === 'planning' ? { id: 'planning', name: 'Planning' } : speech.mood !== 'done' && next ? next : null

  // a new mood opens with what matters most in it
  useEffect(() => setTurn(0), [speech.mood, world.today])
  const mine = world.list.filter((o) => !o.band), sig = mine.filter((o) => o.done).map((o) => o.id).join('|')
  useEffect(() => {
    const done = new Map(mine.filter((o) => o.done).map((o) => [o.id, o.at])), before = was.current
    was.current = { day: world.today, done }
    if (!before || before.day !== world.today) return
    const fresh = mine.filter((o) => o.done && !before.done.has(o.id) && near(o.at, JUST)).sort((a, b) => b.xp - a.xp)[0]
    const gone = fresh ? undefined : [...before.done].find(([id, at]) => !done.has(id) && near(at, TAKEN_BACK))
    const answer = fresh ? react(world, own, fresh.id) : gone ? undone(world, own, gone[0]) : null
    if (answer) setSaid(answer)
    // only what is ticked can call for an answer
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, world.today])
  const drunk = world.water?.now ?? 0, sips = useRef<{ day: string; drunk: number } | null>(null)
  useEffect(() => {
    const before = sips.current
    sips.current = { day: world.today, drunk }
    if (!before || before.day !== world.today || drunk <= before.drunk || !near(drankAt, JUST)) return
    const answer = reactWater(world, own)
    if (answer) setSaid(answer)
    // only a drink can call for this one
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drunk, world.today])
  useEffect(() => {
    if (!said) return
    const t = window.setTimeout(() => setSaid(null), said.big ? 12_000 : 5_000)
    return () => window.clearTimeout(t)
  }, [said])
  useEffect(() => {
    if (!box.current || !('IntersectionObserver' in window)) return
    const eye = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    eye.observe(box.current)
    return () => eye.disconnect()
  }, [])

  const mood = said?.big ? said.mood : speech.mood
  const go = (id: string) => {
    const row = document.querySelector<HTMLElement>(`[data-habit-row="${CSS.escape(id)}"]`)
    row?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    row?.classList.add('is-pointed'); window.setTimeout(() => row?.classList.remove('is-pointed'), 1800)
  }
  return (
    <>
      <div ref={box} className={`voice is-${mood}`}>
        <button type="button" className="voice-say" onClick={() => (said ? setSaid(null) : setTurn((t) => t + 1))} aria-label={`${said?.head ?? speech.head} ${said?.line ?? speech.line} Tap for another line`}>
          <b>{said?.head ?? speech.head}</b>
          <span>{said?.line ?? speech.line}</span>
        </button>
        {goal && <button type="button" className="voice-go" onClick={() => go(goal.id)}>Next: {goal.name}</button>}
      </div>
      {/* a row ticked further down is answered where it was ticked */}
      <div role="status" className="voice-pop-at">{said && !inView && <button type="button" className={`voice voice-pop is-${mood}`} onClick={() => setSaid(null)}><b>{said.head}</b><span>{said.line}</span></button>}</div>
    </>
  )
}

/** Lines of your own, from a file. They stay on this device. */
export function LoadReminders() {
  const file = useRef<HTMLInputElement>(null), own = useOwnLines(), [said, setSaid] = useState('')
  const read = async (f: File | undefined) => {
    if (!f) return
    let got = null
    try { got = f.size < 500_000 ? readLines(JSON.parse(await f.text())) : null } catch { /* said below */ }
    if (got) keepLines(got)
    setSaid(got ? `${countLines(got)} lines of yours, kept on this device only.` : 'That file has no reminders in it.')
    if (file.current) file.current.value = ''
  }
  return (
    <>
      <input ref={file} type="file" accept=".json,application/json" hidden aria-label="Reminders file" onChange={(e) => void read(e.target.files?.[0])} />
      <button type="button" className="link-btn" onClick={() => file.current?.click()}>Open a reminders file</button>
      {own && <button type="button" className="link-btn" onClick={() => { keepLines(null); setSaid('Your lines are gone from this device.') }}>Remove my lines</button>}
      {said && <p role="status" className="voice-said">{said}</p>}
    </>
  )
}
