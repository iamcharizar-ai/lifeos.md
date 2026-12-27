// The words of Life OS, one pool for each thing it can notice (mind.ts decides which). A {word} is filled from the day's own numbers, and a line that
// asks for something the day does not have is never said.
//
// What is written here is for anybody: this repo is public. Lines of your own come from a file opened on the device, under the same names, and stay on
// it. They are never sent: the ledger can be read by whoever holds the app's key.
//
// Who is speaking: you, at your peak. The one who has everything you are working for, looking at the one who still has to. Patient and wise, proud of what the two of
// you become, on your side in everything, and with no mercy for sloth. It says "I" about what you will be and "we" about what you both are.
// Harsh lines are about what was done or left, never a body, looks, or what somebody is worth.
import { useSyncExternalStore } from 'react'

export const KINDS = [
  // for no reason but the mood
  'push', 'harsh', 'good', 'done',
  // noticed
  'morning', 'morningGood', 'morningBad', 'night', 'nightDone', 'back', 'tired', 'rested', 'slip', 'slipCold', 'never', 'streak', 'streakLate', 'left', 'open', 'better', 'worse', 'weekday', 'evenings', 'aim',
  'water', 'waterOn', 'waterAhead', 'waterOver', 'steps', 'task', 'bed', 'plan', 'just',
  // why this kind of work, said after a slip or a finish
  'code', 'fitness', 'arbor', 'guitar', 'sleep', 'cardio',
  // answers to something ticked, or taken back
  'didPillar', 'didCore', 'didSmall', 'didComeback', 'didStreak', 'didPart', 'didBody', 'didPillars', 'didPerfect', 'didWater', 'didWaterAll', 'undo',
] as const
export type Kind = (typeof KINDS)[number]
export type Lines = Partial<Record<Kind, string[]>> & { name?: string }

export const BUILT_IN: Record<Kind, string[]> = {
  push: [
    'I am the you who has all of it. I remember this exact hour. Get up.', 'I did not reach the top on the good days. I got here on days like today.', 'Everything I have, you paid for. Pay today’s part.', 'You do not need to feel ready. I never did.',
    'I know the excuse you are about to use. I used it too. It cost me weeks.', 'One warm-up set. I will take it from there.', 'I do not remember a single thing you scrolled past. I remember every session.', 'You are the only one who can send me the help I need.',
    'A missed day is small. I worry about the second one.', 'You are waiting for motivation. I can tell you when it came: after the first set.', 'The mountain does not come closer because you looked at it.', 'Stop planning me. Start building me.',
    'You said you wanted to be me. This is the hour that decides it.', 'Still water looks calm. It also goes nowhere.', 'Start small if you must. I came from small starts.', 'Put the phone down. Nothing on it knows your name. I do.',
    'You have done harder things than this. I was there.', 'The first five minutes are the whole fight. After that it is me doing it.', 'What you repeat, I become. Choose well.', 'A seed does not argue with the soil. Get in and grow.',
    'A short session still reaches me. A skipped one never does.', 'I am one decision away from you right now.', 'Do it tired. Do it bored. I only ever saw that you did it.', 'By now I would already be changing clothes.',
    '{name}. Quietly, without drama: go and do it.', '{name}, I would not ask if it did not matter.', 'I have everything you want. I got it by doing what is on this list.', 'You will feel better after. You always do. You always forget. I do not.',
    'I am proud of what we become. Do not make me wait for it.', 'You are allowed to dislike it. You are not allowed to leave it to someone else, because there is no one else.',
  ],
  harsh: [
    'I stand where you want to stand, and I am watching you sit.', 'You had the whole day. I would have needed one hour of it.', 'I expected more. From myself, I always do.', 'This is not effort. I know what our effort looks like.',
    'You talk like me. You do not move like me. Not yet.', 'Another excuse? Keep it. It is all you made today.', 'Stay comfortable, then. I will be up here with everything you want, wondering what is taking you so long.', 'Unimpressive. Change that before the day closes.',
    'You know what to do and you are not doing it. That is the only kind of failure I do not forgive quickly.', 'The top is not crowded. You could check, if you ever climbed.', 'Get up. This is beneath us.', 'You are losing to a sofa, {name}. A sofa.',
    'I love you too much to lie: today was nothing.', 'So this is how we behave when nobody is watching. Somebody is. Me.', 'You want my life and flinch at my mornings.', 'How many more of these days do you plan to hand me?',
    'I am not angry. I am bored. That is worse.', 'Prove me wrong. You have a few hours. I would love to be wrong.', 'Ambition without a single rep. I outgrew that. Your turn.', '{name}. Look at this list. Now look at me. One of us is pretending.',
    'I did not bleed for this so that you could rest before the work.', 'You are not tired. You are untested today. There is a difference, and I can smell it.',
  ],
  good: [
    'I felt that one arrive. Keep sending them.', 'There. That is how I walk into a room.', 'Momentum is yours now. Spend it on the next one before it cools.', 'One stone placed. The river moves a little already.', 'This is what keeping our word looks like.',
    'You are closer to me than you were this morning.', 'Eat your protein and keep moving. I need the material.', 'I like this version of you. I recognise it.', 'Half a day won. I never settled for half.', 'Proof, not promises. That is my language.',
    'Good. Do not stop to admire it. I will do the admiring.', 'See? You were never unable. Only unstarted.', 'Good pace, {name}. Do not sit down yet.', 'The day is leaning your way. Push it over.',
  ],
  done: [
    'That is me. That was me, today, in your clothes.', 'You did the work. Rest is part of it now: eat and sleep, like I do.', 'Banked. Nobody can take a finished session back from us.', 'The bow is unstrung at night so that it stays strong. Rest.',
    'Proud of you, {name}. I do not say it often. I mean it every time.', 'No pushing from me. You earned the quiet.', 'I remember today. It is one of the ones that made me.', 'Strong day. Enjoy it without guilt. I do.',
    'You did not need me today. That is the whole idea.', 'They will call it talent one day. We will know.', 'The hard part of today is behind you, and I am one day nearer.', 'I had a speech ready. You made it useless. Good.',
    'Whatever is left is small. You already won the day.', 'Remember how this feels. On a bad day, I will remind you.',
  ],
  morning: ['A clean page. Write something on it that I will want to read.', 'Water first, then the first row. That is how all my mornings go.', 'Start with something small and let it roll. Rivers do.', 'The day is still yours. It gets less yours every hour.', 'I won my life in first hours. Here is one.'],
  morningGood: ['Yesterday was mine. Give me another.', 'You are carrying speed from yesterday. Use it early.', 'Yesterday you showed up. Today, repeat it. That is all I ever did.'],
  morningBad: ['Yesterday is closed. I have forgiven it. Do not visit it again.', 'You owe yesterday nothing. You owe me one honest start.', 'Yesterday got away. Get the first pillar in before noon and we never speak of it.'],
  night: ['Nothing on that screen is for me. Sleep is. Send me that.', 'You cannot win today any more. You can still lose my tomorrow. Go to bed.', 'Every hour now is taken from me. Lights out.', 'I was built asleep, after days of work. Do your half. Go.', '{name}. Enough. The list will be there in the morning, and so will I.'],
  nightDone: ['You did your part today. Now let sleep make it mine.', 'Good day. Close it properly: lights out.', 'The work is in. Sleep turns it into me.'],
  back: ['No speech. You came back, and so did I. Pick one thing.', 'I never left. I only went quiet. Start with the smallest row.', 'I am made of returns like this one. Welcome back.', 'I do not count the days you were gone. I count from now.'],
  tired: ['Go lighter today. Even I train light. I do not vanish.', 'A short night is a reason to scale down, not to disappear. Strong has a lighter day on its home.', 'Protect tonight’s sleep first. Then do the small version of the big things.'],
  rested: ['You slept. We have no excuse left, and that is good news.', 'Rested body. Spend it on something heavy.', 'That is the kind of night I am made of.'],
  slip: ['{habit} is worth {xp}. It is not a side quest. It is half of who I am.', 'One day off is rest. {n} is a direction, and it does not lead to me.', 'Do a small {habit} today. Break the run, that is all I ask.', 'It gets heavier every day you leave it. I have carried it. Pick it up today.', 'You do not have to catch up with me. You have to stop drifting. {habit}, today.', '{n} days is still easy to turn round. Ten was not. Trust me on that.'],
  slipCold: ['{n} days. I can do {habit} because of days you have not lived yet. Live one.', 'You left {xp} on the floor again. I had plans for it.', '{habit} did not get harder. You got quieter.', 'Tell me again how much {habit} matters to you. {n} days say otherwise.', 'Even your excuses about {habit} have stopped trying, {name}.', 'I kept my seat by doing {habit}. You have kept yours by sitting in it. {n} days.'],
  never: ['{habit} is on your list and has not been done once since it got there. I need a first time.', 'You added {habit} yourself. Was that a promise to me or a decoration?', 'The first time is the hardest one. Give {habit} ten minutes. I will thank you.'],
  streak: ['Do not be the one of us who breaks it.', 'Today makes it {next}. Keep walking towards me.', 'This is where most people get casual. We are not most people.', '{habit} is becoming who we are. Feed it.'],
  streakLate: ['{n} days, and you would let it end tonight? Go.', 'The chain ends at bedtime unless you move.', '{n} days of work, one evening from nothing. I would not allow it.'],
  left: ['It is all still there to take. I took it.', 'Pick the biggest one first. Everything after it feels small.', 'You will not do all of it. So do the one that I would miss.', 'That is a whole day of me sitting untouched.'],
  open: ['Only if you want all of it. You already did the hard part.', 'The day is good. This would make it one of mine.', 'Still time, no pressure. You are ahead.'],
  better: ['You are climbing. From up here it is easy to see.', 'Same person, better week. Keep coming.', 'That is not luck. That is you, repeating me.'],
  worse: ['You were nearer to me seven days ago. Same body, same hours.', 'The slope is small. Small slopes are how people slide.', 'Turn it round today and this week still reads well.'],
  weekday: ['A pattern is only a pattern until you break it once. I did, on a day like this.', 'I know this day. So do you. Surprise us both.', 'You will find a reason around now. I know, I used to find it for you.'],
  evenings: ['You win the easy half and hand back the hard one. I live in the hard one.', 'Mornings are on autopilot. Evenings need a decision. Make it at dinner, not at midnight.', 'Tonight, do just the first evening row. The rest usually follows.', 'The day does not end when the sun does. Yours keeps ending there.'],
  aim: ['You set that aim yourself. I am only holding it up.', 'Do the arithmetic. It is not many days.', 'One today keeps it possible.'],
  water: ['Even the still pond has to be filled. Drink.', 'Drink one bottle now, while you are reading me.', 'You are not tired. You might just be dry.', 'It is water. We lose to nothing, and certainly not to water.', 'I train on a full tank. You are asking a dry one to keep up.', 'The easiest thing on the list, and you are late for it.'],
  waterOn: ['On time, bottle by bottle. This is how anything gets done.', 'Steady. A river does not hurry, and it arrives.', 'Nothing to fix here. Keep the bottle where you can see it.'],
  waterAhead: ['Ahead of the clock. I like the view from here.', 'You can slow down. That is not something I say often.', 'Well poured. Now spend that discipline on something bigger.'],
  waterOver: ['You cannot drink a whole day in its last hour. Do not try. Start earlier tomorrow.', 'Let the rest go. Tomorrow, the first bottle is before the phone.', 'That one is lost. Forcing it now would only be foolish. Morning, first bottle.'],
  steps: ['Walk while you call someone. It counts.', 'Fifteen minutes outside fixes more than it should. I still do it daily.', 'Our legs have barely been told it is daytime.'],
  task: ['Do it or take it off. Do not leave it for me.', 'It would have taken less time than ignoring it did.', 'Two minutes of courage. Then it is gone.'],
  bed: ['Start closing the day now, not then.', 'Screens down a little before. Sleep is a pillar too, and I guard mine.', 'Tomorrow’s session is decided by this one thing.'],
  plan: ['Five minutes with Claude tonight saves me an hour tomorrow.', 'A day without a plan belongs to other people. I do not lend mine.', 'Say “plan tomorrow” before you close your eyes.'],
  just: ['Still warm. Eat, drink, enjoy it.', 'I saw that. Of course I did. Good.', 'That is the feeling you skip when you skip.'],
  code: ['I walked into the interview calm. This is where the calm came from. One problem.', 'One problem a day looks like nothing until it is three hundred. I have done the three hundred.', 'Open the sheet. Read the first question. We never stop at reading.', 'My work, my money, my freedom: you are typing them, or you are not.'],
  fitness: ['I did not get this body for wanting it. Go and earn it for me.', 'Iron does not lie and does not wait.', 'Go for the first exercise only. I know us. We stay.', 'Every set you skip, you meet again later, heavier.'],
  arbor: ['My handstand is made of your wobbling ones. Kick up.', 'Ten minutes on the floor. No gym, no excuse.', 'I did a thousand boring wall holds. You are somewhere in the middle of them.', 'Balance is not a gift. It is a number of tries.'],
  guitar: ['I can play for people. You are the one who learned it. Pick it up.', 'Eight minutes in Woodshed. That is shorter than one video.', 'Nobody becomes a guitarist by owning a guitar.', 'Play it slowly and badly. I still do, before I play it well.'],
  sleep: ['Everything I am was built on the night before.', 'Sleep is the cheapest strength there is.', 'We cannot out-train bad nights. I tried.'],
  cardio: ['Twelve minutes with a rope and you are done.', 'I take stairs without noticing. You are why.', 'No gym needed. Stairs, rope or the room.'],
  didPillar: ['That is {xp} worth of keeping our word.', 'Now that is a day I can use.', 'Yes. That. More of that.', 'You just did the thing most people only talk about.', 'Pillar down. I stand on that.', 'I felt that from here.', 'There I am. Hello, {name}.'],
  didCore: ['Solid. That one moves things.', 'Good. Not flashy, just right.', 'Counted, and it counts.'],
  didSmall: ['Noted.', 'One less.', 'Clean.', 'Tick. Next.', 'Small, done, gone.', 'That is how I get built.', 'Easy. Keep rolling.', 'Mm. Good.', 'No reminder needed. I like that.'],
  didComeback: ['{n} days of silence, and then this. Good. Do it again tomorrow.', 'There you are. I was starting to fade.', 'The first one back is the heaviest. It is behind us.', 'I had almost stopped asking. Almost. I never do.'],
  didStreak: ['{n} in a row. This is not a phase any more. This is me.', '{n} days. You are getting hard to stop.', 'Chain at {n}. Protect it.'],
  didPart: ['{part}: finished. One whole piece of the day, sent on to me.', 'All of {part}, done. Clean work.', '{part} is closed. On to the next.'],
  didBody: ['Everything for the body is done. Eat big, sleep long. I will handle the rest.', 'Gym, skill and heart in one day. That is what I do up here.', 'Nothing left to ask your body today. Feed it.'],
  didPillars: ['Every pillar standing. I have nothing to say. Rare.', 'All pillars. Today there was no difference between us.', 'The big ones are all in. Bow, then rest.'],
  didPerfect: ['Everything. Every single row. I remember this date.', 'A perfect day. Today you were not chasing me. You were me.', 'Nothing left on the list. Go and be proud somewhere, {name}.'],
  didWater: ['Good. The bottle, not the phone. More of that.', 'I felt that.', 'Small, boring, exactly right.', 'That is one more brick, even if it is made of water.'],
  didWaterAll: ['All of it, before the day ran out. Most people never manage one.', 'Full. Muscles, head, skin: they all got paid today.', 'The whole goal. No more bottles, just sleep well later.'],
  undo: ['Taken back. Honest, at least. I respect honest.', 'Fine. It never happened. Yet.', 'Back on the list it goes. I will ask again.'],
}

/** Put the day's numbers into a line; null when it asks for one there is not. */
export function fill(line: string, vars: Readonly<Record<string, string | number | undefined>>): string | null {
  let ok = true
  const out = line.replace(/\{(\w+)\}/g, (_, k: string) => { const v = vars[k]; if (v === undefined || v === '') { ok = false; return '' } return String(v) })
  return ok ? out : null
}
export const hash = (s: string): number => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1_000_003; return h }
/** Your own lines come twice as often as the built-in ones. `kinds`: the first is meant, the others are mixed in. */
export const poolOf = (own: Lines | null, ...kinds: Kind[]): string[] => kinds.flatMap((k) => [...(own?.[k] ?? []), ...(own?.[k] ?? []), ...BUILT_IN[k]])
/** One line out of these pools: the same for the same seed. */
export function say(own: Lines | null, kinds: readonly Kind[], vars: Readonly<Record<string, string | number | undefined>>, seed: string): string {
  const l = poolOf(own, ...kinds).map((x) => fill(x, { name: own?.name, ...vars })).filter((x): x is string => x !== null)
  return l.length ? l[hash(seed) % l.length] : ''
}

/** A file of lines: `{ "name": "…", "push": [...], "slip": [...], … }`, any of the kinds above. Null when there is nothing in it to say. */
export function readLines(v: unknown): Lines | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>, out: Lines = {}
  for (const k of KINDS) { const l = Array.isArray(o[k]) ? (o[k] as unknown[]).filter((s): s is string => typeof s === 'string' && Boolean(s.trim())).map((s) => s.trim().slice(0, 220)).slice(0, 500) : []; if (l.length) out[k] = l }
  if (!Object.keys(out).length) return null
  if (typeof o.name === 'string' && o.name.trim()) out.name = o.name.trim().slice(0, 30)
  return out
}
export const countLines = (l: Lines): number => KINDS.reduce((n, k) => n + (l[k]?.length ?? 0), 0)

const KEY = 'lifeos.reminders.v1'
let own: Lines | null = (() => { try { return readLines(JSON.parse(localStorage.getItem(KEY) ?? 'null')) } catch { return null } })()
const ears = new Set<() => void>()
export function keepLines(next: Lines | null): void {
  own = next
  try { if (next) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY) } catch { /* no room: they last until the app is closed */ }
  ears.forEach((f) => f())
}
export const useOwnLines = (): Lines | null => useSyncExternalStore((f) => { ears.add(f); return () => { ears.delete(f) } }, () => own, () => own)
