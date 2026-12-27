// Tiles for the habits that other apps feed (see lib/arborLink.ts and
// lib/guitarLink.ts). Each wears its own app's look so it is obvious at a
// glance that it is not an ordinary tick: Strong's is a yellow neo-brutalist
// slab with a padlock, Arbor's is a dark pixel-art panel that opens
// today's lesson, Woodshed's is its shed at night, with
// today's lanterns.
import { useMemo, useState } from 'react'
import type { ArborCard } from '../lib/arborDay'
import { G, renderPose } from '../arbor-core/pixel/figure.js'
import { POSES } from '../arbor-core/pixel/poses.js'
import { poseOf } from '../arbor-core/pixel/skillPoses.js'
import { startsAt } from '../lib/day'
import { getGameLink } from '../lib/gameLink'
const practiceUrl = (app:string, today:string) => app+'/?day='+today+'&start='+startsAt(getGameLink())
import { ARBOR_URL, STRONG_URL } from '../lib/arborLink'
import { WOODSHED_URL } from '../lib/guitarLink'
import lanternDim from '../assets/woodshed/lantern-dim.svg'
import lanternLit from '../assets/woodshed/lantern-lit.svg'
import wickGlad from '../assets/woodshed/wick-delighted.svg'
import wickIdle from '../assets/woodshed/wick-idle.svg'
import type { GuitarCard } from '../lib/guitarDay'
import type { DayWorkout } from '../lib/ledger'
import { NIGHT_FROM, nightOf } from '../../bridge/night'
import { SleepSheet } from './BodySheets'
import type { SleepNight } from '../game-core/events.ts'
import type { SleepState } from '../lib/gameLink'
import type { CheckAnswer } from '../lib/healthCheck'
import type { DrinkCtx } from './VitalTile'

export interface LinkedCtx {
  workout: DayWorkout | undefined
  /** name of the session that is next in the split (follows the last workout, not the calendar) */
  gymNext: string
  arbor: ArborCard
  guitar: GuitarCard
  /** cardio done in Strong today */
  cardio: { min: number } | undefined
  /** last night: measured by the band, waiting for its reading, or no band in use */
  sleep: { state: SleepState; night: SleepNight | undefined; nights: Record<string, SleepNight>; check?: CheckAnswer | null }
  /** today's readings from Google Health, for the Steps and Water tiles (absent = nothing reported yet) */
  vitals: { steps: number | undefined; waterMl: number | undefined; /** the last drink */ waterAt: string | undefined; drinks: DrinkCtx }
}

// ── pixel pictograms (same engine Arbor draws its tree with) ────────────────
const TONES_TODO = ['', '#f2efe6', '#a8a2bd', '#5f5980', '#f2c14e']
const TONES_DONE = ['', '#d3f79a', '#7fb63f', '#4b6a2a', '#f2efe6']
const figureCache = new Map<string, string>()

function figureURL(skillId: string, done: boolean): string {
  const key = `${poseOf(skillId)}|${done ? 1 : 0}`
  const hit = figureCache.get(key)
  if (hit) return hit
  const px = renderPose(POSES[poseOf(skillId)] ?? POSES.stand)
  const tones = done ? TONES_DONE : TONES_TODO
  const c = document.createElement('canvas')
  c.width = G
  c.height = G
  const ctx = c.getContext('2d')
  if (ctx) {
    for (let y = 0; y < G; y++)
      for (let x = 0; x < G; x++) {
        const t = px[y * G + x]
        if (t) {
          ctx.fillStyle = tones[t]
          ctx.fillRect(x, y, 1, 1)
        }
      }
  }
  const url = c.toDataURL()
  figureCache.set(key, url)
  return url
}

const Dumbbell = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" className="shrink-0">
    <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11" />
    </g>
  </svg>
)

const Lock = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0">
    <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d={open ? 'M8 11V7.5a4 4 0 0 1 7.6-1.7' : 'M8 11V7.5a4 4 0 0 1 8 0V11'} />
    </g>
  </svg>
)

/**
 * Body of the Gym row. Once Strong is linked it is not tickable: it opens
 * Strong, and Strong ticks it. Before the first workout has come through, it
 * still ticks by hand so you are never locked out.
 */
export function StrongTile({
  today, name, xp, ticked, next, workout, locked, onToggle,
}: {
  today: string
  name: string
  xp: number
  ticked: boolean
  next: string
  workout: DayWorkout | undefined
  locked: boolean
  onToggle: () => void
}) {
  const s = workout?.session
  const sub = ticked
    ? s
      ? `Done · ${s.durationMin} min · ${s.totalSets} sets`
      : 'Done'
    : `Next up: ${next}`
  if (!locked) {
    return (
      <div className="flex min-w-0 flex-1 items-center gap-3 py-2">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left" title="Tap to tick. Locks to Strong after your first workout logged there.">
          <Dumbbell />
          <span className="min-w-0 flex-1">
            <span className={`block truncate text-base font-bold ${ticked ? 'line-through opacity-80' : ''}`}>{name}</span>
            <span className="block truncate text-[11px] font-bold opacity-75">{ticked ? 'Done' : `Next up: ${next}`}</span>
          </span>
        </button>
        <a href={practiceUrl(STRONG_URL,today)} target="_blank" rel="noreferrer" className="shrink-0 border-2 border-black bg-white px-1.5 py-0.5 text-[10px] font-bold uppercase no-underline" title="Open Strong">Strong ↗</a>
        <span className="num shrink-0 text-base font-bold">{ticked ? `+${xp}` : xp}</span>
      </div>
    )
  }
  return (
    <a
      href={practiceUrl(STRONG_URL,today)}
      target="_blank"
      rel="noreferrer"
      title={ticked ? 'Logged in Strong' : 'Locked: finish the workout in Strong and this ticks itself'}
      className="flex min-w-0 flex-1 items-center gap-3 py-2 no-underline"
    >
      <Dumbbell />
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-base font-bold ${ticked ? 'line-through opacity-80' : ''}`}>{name}</span>
        <span className="block truncate text-[11px] font-bold opacity-75">{sub}{!ticked && ' ↗'}</span>
      </span>
      <Lock open={ticked} />
      <span className="num shrink-0 text-base font-bold">{ticked ? `+${xp}` : xp}</span>
    </a>
  )
}

/** Cardio, in the look of its own side of Strong (Second Wind): what it is gets decided there, and it is ticked from there, so a tap opens it. */
export function CardioRow({ today, name, xp, due, done, onEdit }: { today: string; name: string; xp: number; due: boolean; done: { min: number } | undefined; onEdit?: () => void }) {
  const line = done ? `Done · ${done.min} min` : due ? 'Ready when you are ↗' : 'Rest today, or go anyway ↗'
  return (
    <div className={`wind-row neo-button ${done ? 'is-done' : due ? '' : 'is-rest'}`}>
      <a href={practiceUrl(STRONG_URL, today) + '&open=cardio'} target="_blank" rel="noreferrer" className="routine-open" aria-label={`${name}. ${line.replace(' ↗', '')}. Opens Second Wind, which ticks it`}>
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" className="shrink-0"><path d="M2 9h11.5a3 3 0 1 0-2.8-4" /><path d="M2 14h16a3 3 0 1 1-2.8 4" /></svg>
        <span className="min-w-0 flex-1"><b>{name}</b><small>{line}</small></span>
        <span className="num shrink-0 text-base font-bold">{done ? `+${xp}` : xp}</span>
      </a>
      {onEdit && <button type="button" className="wind-more" onClick={onEdit} aria-label={`Edit ${name}`}>⋯</button>}
    </div>
  )
}

/** The Arbor row: today's lesson, and one tap into it. Nothing is logged from here: the lesson is where the practice is. */
export function ArborTile({ today, xp, ticked, card }: { today: string; xp: number; ticked: boolean; card: ArborCard }) {
  return (
    <a href={practiceUrl(ARBOR_URL, today) + (card.state === 'ready' ? '&open=lesson' : '')} target="_blank" rel="noreferrer" className="arbor-lesson" aria-label={`${card.title}. ${card.line}. ${card.action} in Arbor`}>
      <img src={figureURL(card.skill, ticked)} alt="" width={56} height={56} className="arbor-fig" />
      <span className="arbor-words">
        <b>{card.title}</b>
        <span>{card.line}</span>
        {card.steps && <i className="arbor-pips" role="img" aria-label={`${card.steps.met} of ${card.steps.of} steps met`}>{Array.from({ length: card.steps.of }, (_, i) => <u key={i} className={i < card.steps!.met ? 'on' : ''} />)}</i>}
        {card.gain && <small>{card.gain}</small>}
      </span>
      <b className="arbor-xp num">{ticked ? `+${xp}` : xp}</b>
      {card.state !== 'done' && <em>{card.action}</em>}
    </a>
  )
}

/** The Woodshed row, as the shed looks: what is next, and a lantern for each thing in the session, lit once it is played. One tap opens it there. */
export function GuitarTile({ xp, ticked, card }: { xp: number; ticked: boolean; card: GuitarCard }) {
  const all = card.of > 0 && card.done === card.of
  return (
    <a href={WOODSHED_URL ? WOODSHED_URL + '/#resume' : undefined} target="_blank" rel="noreferrer" className="shed-row" aria-label={`Woodshed. ${card.title}. ${card.line}.${card.of > 0 ? ` ${card.done} of ${card.of} played.` : ''} Open in Woodshed`}>
      <svg className="shed-lights" viewBox="0 0 360 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1Q90 13 180 5T360 2" fill="none" stroke="#05081c" strokeWidth="1.5" />{LIGHTS.map(([x, y, c]) => <ellipse key={x} cx={x} cy={y} rx="2.6" ry="2.8" fill={c} />)}</svg>
      <img className="shed-wick" src={all ? wickGlad : wickIdle} alt="" />
      <span className="shed-words">
        <b>{card.title}</b>
        <span>{card.line}</span>
        {card.of > 0 && <span className="shed-lans">{Array.from({ length: Math.min(card.of, 8) }, (_, i) => <img key={i} src={i < card.done ? lanternLit : lanternDim} alt="" className={i < card.done ? undefined : 'is-dim'} />)}</span>}
      </span>
      <b className="shed-xp num">{ticked ? `+${xp}` : xp}</b>
    </a>
  )
}
/** The bulbs, on the string above them. */
const LIGHTS: [number, number, string][] = Array.from({ length: 18 }, (_, i) => { const x = 10 + i * 20, t = x <= 180 ? x / 180 : (x - 180) / 180, [a, b, c] = x <= 180 ? [1, 13, 5] : [5, -3, 2]; return [x, 2.5 + (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c, ['#ffc857', '#ffb347', '#ffe9c2'][i % 3]] })

// ── Sleep: the night as the band measured it ────────────────────────────────
const Moon = () => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" className="shrink-0">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor" />
  </svg>
)
const hm = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
const clock = (s?: string) => (s ? s.slice(11, 16) : '')

/** Samsung Health's words for a score (the ones Vitals uses). */
const scoreWord = (n: number) => (n >= 90 ? 'Excellent' : n >= 80 ? 'Good' : n >= 70 ? 'Fair' : 'Poor')
const STAGES: [keyof SleepNight, string][] = [['deepMin', '#6b5be0'], ['remMin', '#63c6ff'], ['lightMin', '#a9b3d6'], ['awakeMin', '#ff7aa8']]

/**
 * Sleep, the pillar the band fills. With last night's reading it is a small sleep card in the Vitals way (the score on a ring, how
 * long, from when to when, the stages, and what it paid). Without one it waits and says what it is waiting on (the phone has not
 * synced, or the night is being scored); from version 14 the night can be reported by hand, paid as a core habit with no Bells,
 * until the reading comes and replaces it. Left alone, a night with no reading is simply not part of the day.
 */
export function SleepTile({ name, state, night, nights, today, ticked, selfXp, onToggle, check }: { name: string; state: SleepState; night: SleepNight | undefined; nights: Record<string, SleepNight>; today: string; ticked?: boolean; selfXp?: number; onToggle?: () => void; check?: CheckAnswer | null }) {
  const [open, setOpen] = useState(false), why = useMemo(() => (state === 'measured' && today >= NIGHT_FROM ? nightOf(nights, today) : null), [state, nights, today])
  if (state === 'measured' && night) {
    const score = night.score ?? 0
    const bells = score >= 90 ? 2 : score >= 80 ? 1 : 0
    const total = STAGES.reduce((n, [k]) => n + ((night[k] as number | undefined) ?? 0), 0)
    const r = 15, c = 2 * Math.PI * r
    return (
      <>
      <div className="flex min-w-0 flex-1 items-center gap-3 py-2" title="Measured by your band: the score is the pillar's XP; 80 or more fills it and pays a Bell, 90 two." {...(why ? { role: 'button', tabIndex: 0, 'aria-haspopup': 'dialog' as const, 'aria-label': `${name}, score ${score}. See why`, onClick: () => setOpen(true), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(true) } } } : {})}>
        <span className="sleep-ring" aria-label={`Sleep score ${score}`}>
          <svg viewBox="0 0 36 36" width="46" height="46" aria-hidden>
            <circle cx="18" cy="18" r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="4" />
            <circle cx="18" cy="18" r={r} fill="none" stroke={score >= 80 ? '#f2c14e' : '#8f86ff'} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(c * score) / 100} ${c}`} transform="rotate(-90 18 18)" />
          </svg>
          <b className="num">{score}</b>
        </span>
        <span className="min-w-0 flex-1">
          <span className="vit-title block truncate">{name} <small className="sleep-word">{scoreWord(score)}</small></span>
          <span className="block truncate text-[11px] font-bold opacity-85">
            {[night.sleepMin !== undefined ? hm(night.sleepMin) : '', night.bed && night.wake ? `${clock(night.bed)} to ${clock(night.wake)}` : ''].filter(Boolean).join(' · ')}
          </span>
          {total > 0 && (
            <span className="sleep-stages" aria-hidden>
              {STAGES.map(([k, col]) => ((night[k] as number | undefined) ? <i key={k} style={{ flex: night[k] as number, background: col }} /> : null))}
            </span>
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="num text-base font-bold">+{score}</span>
          {bells > 0 && <span className="sleep-bells">{bells === 2 ? '🔔🔔' : '🔔'}</span>}
        </span>
      </div>
      {open && why && <SleepSheet night={why} score={score} onClose={() => setOpen(false)} />}
      </>
    )
  }
  const line = state !== 'waiting' ? 'Filled by your band\'s reading of the night'
    : ticked ? 'Reported by hand · the band\'s reading replaces it'
      : check && check.state !== 'measured' ? (check.warning ?? check.message)
        : 'Waiting for last night\'s reading · it fills when the band syncs'
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3 py-2" title="Filled by your band's reading of the night. A night with no reading is never a miss; you can report it by hand for a core habit's XP.">
      <span className={`sleep-ring waiting ${check?.state === 'not-synced' ? 'nudge' : ''}`} aria-hidden><Moon /></span>
      <span className="min-w-0 flex-1">
        <span className="vit-title block truncate">{name}</span>
        <span className="block text-[11px] font-bold leading-tight opacity-80">{line}</span>
      </span>
      {state === 'waiting' && onToggle
        ? <button type="button" className={`sleep-self num shrink-0 ${ticked ? 'on' : ''}`} aria-pressed={Boolean(ticked)} onClick={onToggle} title={ticked ? 'Take the hand report back' : `No reading yet: report the night yourself (+${selfXp ?? 30} XP, no Bells). The band's reading replaces it when it comes.`}>{ticked ? `✓ +${selfXp ?? 30}` : 'Slept?'}</button>
        : <span className="num shrink-0 text-sm font-bold opacity-70">0 to 100</span>}
    </div>
  )
}

// ── Pillars with no app of their own (LeetCode, and any pillar added later) ──
/**
 * The default look for a pillar that no other app feeds: an ink slab charged in
 * its kind of work's colour. A bar along the bottom runs while it is waiting and
 * fills when it is done, and the line under the name is the run it is on. Being
 * built differently from an ordinary row is what says "pillar"; it needs no badge.
 */
export function PillarTile({ name, emoji, xp, ticked, run, onToggle, xpRef }: { name: string; emoji: string; xp: number; ticked: boolean; run: number; onToggle: () => void; xpRef?: React.Ref<HTMLSpanElement> }) {
  const line = ticked
    ? run > 1 ? `Done · ${run} days running` : 'Done · a run starts today'
    : run > 0 ? `${run}-day run · keep it going` : 'Start a run today'
  return (
    <button type="button" onClick={onToggle} aria-pressed={ticked} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
      <span className="pillar-key" aria-hidden>{ticked ? '✓' : emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="pillar-title block truncate">{name}</span>
        <span className="pillar-line block truncate">{run > 1 && <i className="pillar-run" aria-hidden />}{line}</span>
      </span>
      <span ref={xpRef} className="pillar-xp num shrink-0">{ticked ? `+${xp}` : xp}</span>
    </button>
  )
}
