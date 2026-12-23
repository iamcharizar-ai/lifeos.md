// The game, in one card, and its news. Everything else lives on the Pokedex site.
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { nameOf, type Game, type Moment } from '../game-core/fold.ts'
import { POKEDEX_URL, freshMoments, momentKey, momentText, spriteUrl } from '../lib/game'
import { newsKey } from '../game-core/events.ts'
import { goTo } from '../lib/nextUp'
import type { TripsCard } from '../lib/tripsCard'

/** A sprite from the Pokedex site; a plain block with the initial if it cannot load. */
function Sprite({ form, shiny, size }: { form: string; shiny?: boolean; size: number }) {
  const [broken, setBroken] = useState<string | null>(null)
  const src = spriteUrl(form, shiny)
  if (broken === src)
    return (
      <span className="partner-blank" style={{ width: size, height: size, fontSize: size / 2.4 }} aria-hidden>
        {nameOf(form).slice(0, 1)}
      </span>
    )
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      onError={() => setBroken(src)}
      className="partner-sprite"
      style={{ width: size, height: size }}
    />
  )
}

/** The game, in one small card: who is with you, what today has earned, and what earns the next trip. One tap opens the Pokédex where it matters. */
export function PartnerStrip({ game, card, known = true }: { game: Game; card: TripsCard; /** false until this device has heard who your partner is */ known?: boolean }) {
  if (!known) return <section className="trip-card" aria-label="Pokédex" aria-busy="true"><span className="trip-mon" /><span className="trip-body"><b>Finding your partner</b></span></section>
  const got = card.slots.filter((s) => s.on).length
  return (
    <a className={`trip-card ${game.aura ? `aura-${game.aura}` : ''}`} href={POKEDEX_URL ? goTo(POKEDEX_URL, card.go) : undefined} target="_blank" rel="noreferrer" aria-label={`Pokédex. ${card.say}.${card.slots.length ? ` ${got} of ${card.slots.length} trips earned today.` : ''}${card.hint ? ` ${card.hint}.` : ''}`}>
      <span className="trip-mon" data-reward-target="xp"><Sprite form={game.display} shiny={game.partner.shiny} size={60} /></span>
      <span className="trip-body">
        <b>{card.say}</b>
        {card.slots.length > 0 && <span className="trip-slots" aria-hidden>{card.slots.map((s) => <i key={s.key} className={s.on ? 'on' : ''} title={s.name}>{s.icon}</i>)}{card.winds > 0 && <em title="Second winds waiting">💨 {card.winds}</em>}</span>}
        {card.hint && <small>{card.hint}</small>}
      </span>
    </a>
  )
}

/** Level-ups, evolutions and catches, said once each, a few seconds at a time. */
/** The moments worth stopping for: they are staged in the middle of the screen, not slipped in at the bottom. */
const BIG = new Set<string>(['evolve', 'catch', 'graduate', 'gym', 'league', 'key', 'mega', 'hatch'])

export function Moments({ game, today, ready, told, onTold }: { game: Game; today: string; ready: boolean; told: Set<string>; onTold: (keys: string[]) => void }) {
  const [line, setLine] = useState<Moment[]>([])
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!ready) return // never announce a half-loaded ledger
    const fresh = freshMoments(game, today, told)
    if (!fresh.length) return
    // what is announced here is recorded as told, so the Pokedex does not say it again
    onTold(fresh.map(newsKey))
    // several level-ups in one tick: only the last one is worth saying
    const last = fresh.filter((m, i) => m.kind !== 'level' || !fresh.slice(i + 1).some((x) => x.kind === 'level'))
    // and a level-up still waiting its turn is stale once a newer one arrives
    const newerLevel = last.some((m) => m.kind === 'level')
    setLine((q) => [...q.filter((m) => !(newerLevel && m.kind === 'level')), ...last])
  }, [game, today, ready])

  const current = line[0]
  useEffect(() => {
    if (!current) return
    timer.current = window.setTimeout(() => setLine((q) => q.slice(1)), current.kind === 'level' ? 2600 : 5200)
    return () => window.clearTimeout(timer.current)
  }, [current])

  const text = current ? momentText(current) : null
  return (
    <div className={`moment-wrap ${current && BIG.has(current.kind) ? 'is-big' : ''}`} aria-live="polite">
      <AnimatePresence>
        {current && text && (
          <motion.button
            key={momentKey(current)}
            type="button"
            onClick={() => setLine((q) => q.slice(1))}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className={`moment moment-${current.kind} ${BIG.has(current.kind) ? 'moment-big' : ''}`}
          >
            {text.form && <span className="moment-art"><Sprite form={text.form} shiny={text.shiny} size={BIG.has(current.kind) ? 96 : 56} /></span>}
            <span className="min-w-0 text-left">
              <span className="moment-title">{text.title}</span>
              <span className="moment-text">{text.line}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
