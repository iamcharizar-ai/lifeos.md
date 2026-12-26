// What Life OS says above the day: pushing while the work that changes the body is undone, cold and above you when it is being let slide, warm once it is done.
// The harsh lines are about what was done, never about what somebody is: no body, no looks, no worth.
// The lines written here are for anybody. Lines of your own come from a file opened on the device and stay on it: they are never sent anywhere,
// because the ledger can be read by whoever holds the app's key, and this repo is public.
import { useSyncExternalStore } from 'react'

export type Mood = 'push' | 'harsh' | 'good' | 'done'
export interface Big { name: string; done: boolean }
export type Lines = Record<Mood, string[]>

/** The gym and one more of the big ones is a day that needs no pushing. Nothing done, two days off the gym or the evening gone: that is slacking. */
export const moodOf = (big: readonly Big[], away: number | null = null, hour = 12): Mood => {
  const n = big.filter((b) => b.done).length
  if (n > 0) return n === big.length || (n >= 2 && big.some((b) => b.name === 'Gym' && b.done)) ? 'done' : 'good'
  // after midnight it is still the day that began before it
  return (away !== null && away >= 2) || hour >= 18 || hour < 5 ? 'harsh' : 'push'
}
export function headOf(mood: Mood, away: number | null, hour: number): string {
  if (mood === 'done') return 'That is how it’s done.'
  if (mood === 'good') return 'Good. Now finish it.'
  if (mood === 'harsh') return away !== null && away >= 2 ? `${away} days since your last gym. Pathetic.` : 'Is that all you have?'
  return hour >= 5 && hour < 11 ? 'The day is still blank.' : 'Your body is still waiting.'
}
/** Said in its place the whole of the same three hours; a tap moves on. */
export function lineAt(pool: readonly string[], day: string, hour: number, turn: number): string {
  if (!pool.length) return ''
  let h = 0
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) % 100_003
  return pool[(h + Math.floor(hour / 3) * 7 + turn * 13) % pool.length]
}

export const BUILT_IN: Lines = {
  push: [
    'You asked me to remind you. This is me reminding you.',
    'Nobody is coming to lift it for you.',
    'You do not need to feel ready. You need to start.',
    'The body you want is built on days exactly like this one.',
    'Skipping is also a choice. It has a price, paid later.',
    'One warm-up set. That is all I am asking first.',
    'You will not remember the scroll. Your body will remember the session.',
    'Tomorrow you is counting on today you.',
    'A missed day is small. A missed habit is not.',
    'Motivation left the room. Discipline is still here. Use it.',
    'The work does not care about your mood.',
    'Stop planning it. Stand up and do it.',
    'You said this was the goal. Act like it for one hour.',
    'Comfort is expensive. You pay for it in the mirror.',
    'Start small if you must. Just do not start never.',
    'Every week you wait, the finish line stays where it is and you do not move.',
    'Put the phone down. I will still be here after your set.',
    'You have done hard things before. This one is an hour long.',
    'The first five minutes are the whole fight.',
    'What you repeat, you become. What are you repeating today?',
    'Excuses feel true at the time. They never look true later.',
    'Short session beats no session, every single time.',
    'You are one decision away from a good day.',
    'Do it tired. Do it bored. Do it anyway.',
    'The person you want to be would already be changing clothes.',
    'I cannot do it for you. I can only keep asking.',
  ],
  harsh: [
    'You had the whole day. Look what you did with it.',
    'Plans are cheap. Yours are getting cheaper.',
    'I expected more. Perhaps that was my mistake.',
    'This is not effort. It is an imitation of it.',
    'You talk like someone who trains. Curious.',
    'Another excuse? Keep it. It is all you made today.',
    'Stay comfortable, then. Stay exactly where you are.',
    'Unimpressive. Change that before the day closes.',
    'You know what to do and you are not doing it. Weak.',
    'The goal is high. Today you did not even look up.',
    'Get up. This is beneath you, or it should be.',
  ],
  good: [
    'Seen. That one counts.',
    'You showed up. That was the hard part.',
    'Momentum is yours now. Spend it on the next one.',
    'One down. The next one is easier than the first was.',
    'This is what keeping your word looks like.',
    'You are not behind today. Stay in front.',
    'Nice. Eat your protein and keep moving.',
    'I like this version of you. Keep him around.',
    'Half a day won. Take the other half too.',
    'Proof, not promises. You just added some.',
    'Quietly getting better. Do not stop to admire it yet.',
  ],
  done: [
    'You did the work. Rest is part of it now: eat and sleep.',
    'Today you were the person you said you would be.',
    'Banked. Nobody can take a finished session back.',
    'Muscle is built tonight. Get to bed on time.',
    'Proud of you. Same again tomorrow.',
    'No pushing from me today. You earned the quiet.',
    'This is a brick. Enough of these and it is a wall.',
    'Strong day. Enjoy it without guilt.',
    'Look at you, not needing a reminder.',
    'Do this often enough and people will call it talent.',
    'The hard part of today is behind you.',
  ],
}

const MOODS: Mood[] = ['push', 'harsh', 'good', 'done']
/** A reminders file: `{ "push": [...], "harsh": [...], "good": [...], "done": [...] }`. Null when there is nothing in it to say. */
export function readLines(v: unknown): Lines | null {
  const o = v as Partial<Record<Mood, unknown>> | null
  if (!o || typeof o !== 'object') return null
  const of = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string' && Boolean(s.trim())).map((s) => s.trim().slice(0, 220)).slice(0, 500) : [])
  const out = { push: of(o.push), harsh: of(o.harsh), good: of(o.good), done: of(o.done) }
  return MOODS.some((m) => out[m].length) ? out : null
}
/** Your own lines come twice as often as the built-in ones. */
export const poolOf = (mood: Mood, own: Lines | null): string[] => [...(own?.[mood] ?? []), ...(own?.[mood] ?? []), ...BUILT_IN[mood]]

const KEY = 'lifeos.reminders.v1'
let own: Lines | null = (() => { try { return readLines(JSON.parse(localStorage.getItem(KEY) ?? 'null')) } catch { return null } })()
const ears = new Set<() => void>()
export function keepLines(next: Lines | null): void {
  own = next
  try { if (next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY) } catch { /* no room: they last until the app is closed */ }
  ears.forEach((f) => f())
}
export const useOwnLines = (): Lines | null => useSyncExternalStore((f) => { ears.add(f); return () => { ears.delete(f) } }, () => own, () => own)
