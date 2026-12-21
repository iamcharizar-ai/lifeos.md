// Helpers for writing course content (the stage files in core/stages/). Tab notation is described in tools/gp2json.py
// and in docs/COURSE-BLUEPRINT.md. Strings count from 0 = lowest. New items are in E standard unless they say otherwise.
import type { AmpHint, Item, Lane } from './model.ts'

export const E_STANDARD = [40, 45, 50, 55, 59, 64]
/** Amp and pickup settings: amp('cw', gain 3, isf 5, pickup 5, 'Reverb: Plate') */
export const amp = (voice: AmpHint['voice'], gain: number, isf: number, pickup: AmpHint['pickup'], fx?: string): AmpHint => ({ voice, gain, isf, pickup, ...(fx ? { fx } : {}) })
/** the same note, the same duration, repeated */
export const rep = (tok: string, n: number) => Array(n).fill(tok).join(' ')
/** one beat: the same duration and mark on several notes at once: chord('4', ['0:0', '1:2'], 'pm') */
export const chord = (dur: string, notes: readonly string[], mark = '') => `${dur}(${notes.map((n) => n + mark).join(' ')})`
/** a four-beat bar of one chord, strummed once per beat: strum4(EM) */
export const strum4 = (notes: string[]) => rep(chord('4', notes), 4)

// open chord shapes in E standard (string:fret, string 0 = low E)
export const SHAPES = {
  Em: ['0:0', '1:2', '2:2', '3:0', '4:0', '5:0'],
  Am: ['1:0', '2:2', '3:2', '4:1', '5:0'],
  E: ['0:0', '1:2', '2:2', '3:1', '4:0', '5:0'],
  A: ['1:0', '2:2', '3:2', '4:2', '5:0'],
  D: ['2:0', '3:2', '4:3', '5:2'],
  Dm: ['2:0', '3:2', '4:3', '5:1'],
  C: ['1:3', '2:2', '3:0', '4:1', '5:0'],
  G: ['0:3', '1:2', '2:0', '3:0', '4:0', '5:3'],
  Cadd9: ['1:3', '2:2', '3:0', '4:3', '5:3'],
  Em7: ['0:0', '1:2', '2:0', '3:0', '4:0', '5:0'],
  A7: ['1:0', '2:2', '3:0', '4:2', '5:0'],
  D7: ['2:0', '3:2', '4:1', '5:2'],
  E7: ['0:0', '1:2', '2:0', '3:1', '4:0', '5:0'],
  G7: ['0:3', '1:2', '2:0', '3:0', '4:0', '5:1'],
  B7: ['1:2', '2:1', '3:2', '4:0', '5:2'],
} as const

export interface DrillInput {
  id: string
  name: string
  lane: Lane
  fret: number
  req?: string[]
  mins?: number
  start?: number
  target?: number
  own?: number
  why: string
  how: string[]
  tab: string[]
  tuning?: number[]
  gear?: string
  collection?: string
  time?: string
  amp?: AmpHint
}
/** A technique drill: a few bars you repeat with the click. */
export const drill = (d: DrillInput): Item => ({ kind: 'drill', req: [], mins: 4, tuning: E_STANDARD, ...d })

export interface PhraseInput {
  id: string
  name: string
  /** defaults to the previous phrase (the first one defaults to the part's `req`, or nothing) */
  req?: string[]
  how: string[]
  tab: string[]
  mins?: number
  own?: number
  start?: number
  target?: number
  why?: string
  amp?: AmpHint
}
export interface PartInput {
  id: string
  name: string
  fret: number
  collection: string
  why: string
  how?: string[]
  tuning?: number[]
  start?: number
  target?: number
  own?: number
  time?: string
  /** drills or items the FIRST phrase needs */
  req?: string[]
  /** extra items the whole part needs (besides its phrases) */
  extraReq?: string[]
  gear?: string
  amp?: AmpHint
}
/**
 * A piece or exercise written out as tab: its phrases (a few bars each, in order), then the part played whole.
 * The part's own tab is the phrases' bars joined, so write each bar once.
 */
export function tabPart(p: PartInput, phrases: PhraseInput[]): Item[] {
  const tuning = p.tuning ?? E_STANDARD
  const out: Item[] = phrases.map((ph, i) => ({
    id: ph.id, name: ph.name, lane: 'songs', fret: p.fret, kind: 'phrase', mins: ph.mins ?? 5,
    req: ph.req ?? (i === 0 ? p.req ?? [] : [phrases[i - 1].id]),
    start: ph.start ?? p.start, target: ph.target ?? p.target, own: ph.own ?? p.own,
    why: ph.why ?? `${p.name}, part ${i + 1} of ${phrases.length}.`,
    how: ph.how, tab: ph.tab, tuning, part: p.id, collection: p.collection, gear: p.gear, time: p.time, amp: ph.amp ?? p.amp,
  }))
  out.push({
    id: p.id, name: p.name, lane: 'songs', fret: p.fret, kind: 'song', mins: 8,
    req: [...phrases.map((x) => x.id), ...(p.extraReq ?? [])],
    start: p.start, target: p.target, own: p.own, why: p.why,
    how: p.how ?? [
      'Play it from the first bar to the last without stopping, with the click.',
      'A mistake is not a reason to stop: keep your place and come back in.',
      'Log it clean only when the whole pass was clean.',
    ],
    tab: phrases.flatMap((x) => x.tab), tuning, collection: p.collection, gear: p.gear, time: p.time, amp: p.amp,
  })
  return out
}

export interface SongPhraseInput {
  id: string
  name: string
  /** bar numbers in the song file, inclusive */
  from: number
  to: number
  req?: string[]
  how: string[]
  mins?: number
  own?: number
  start?: number
  target?: number
  why?: string
  amp?: AmpHint
}
export interface SongPartInput {
  id: string
  name: string
  /** the stage (1-16) it belongs to */
  fret: number
  collection: string
  /** data/songs/<song>.json and the track in it */
  song: string
  track: number
  bars: [number, number]
  why: string
  how?: string[]
  start?: number
  target?: number
  own?: number
  tuning?: number[]
  gear?: string
  amp?: AmpHint
  inferred?: boolean
  req?: string[]
  extraReq?: string[]
}
/** A part (and its phrases) whose bars come from a song file in data/songs. Same shape as tabPart(), but with `src` instead of written bars. */
export function songPart(p: SongPartInput, phrases: SongPhraseInput[]): Item[] {
  const out: Item[] = phrases.map((ph, i) => ({
    id: ph.id, name: ph.name, lane: 'songs', fret: p.fret, kind: 'phrase', mins: ph.mins ?? 5,
    req: ph.req ?? (i === 0 ? p.req ?? [] : [phrases[i - 1].id]),
    start: ph.start ?? p.start, target: ph.target ?? p.target, own: ph.own ?? p.own,
    why: ph.why ?? `${p.name}, part ${i + 1} of ${phrases.length}.`,
    how: ph.how, src: { song: p.song, track: p.track, from: ph.from, to: ph.to }, part: p.id,
    collection: p.collection, tuning: p.tuning ?? E_STANDARD, gear: p.gear, amp: ph.amp ?? p.amp, inferred: p.inferred,
  }))
  out.push({
    id: p.id, name: p.name, lane: 'songs', fret: p.fret, kind: 'song', mins: 8,
    req: [...phrases.map((x) => x.id), ...(p.extraReq ?? [])],
    start: p.start, target: p.target, own: p.own, why: p.why,
    how: p.how ?? [
      'Play it from the first bar to the last without stopping, with the click.',
      'A mistake is not a reason to stop: keep your place and come back in.',
      'Log it clean only when the whole pass was clean.',
    ],
    src: { song: p.song, track: p.track, from: p.bars[0], to: p.bars[1] },
    collection: p.collection, tuning: p.tuning ?? E_STANDARD, gear: p.gear, amp: p.amp, inferred: p.inferred,
  })
  return out
}
