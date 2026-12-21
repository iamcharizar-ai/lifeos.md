// Stage 14: Lead technique. Trills, legato, string skipping, speed bursts, harmonics, double stops, bends to pitch.
// Sound: OD 1 with the gain up, bridge pickup. Everything is in E standard.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, drill, rep, tabPart } from '../course-kit.ts'

const COL = 's14-lead'
const LEAD = amp('o1', 6, 5, 1)
const LEAD_DLY = amp('o1', 6, 5, 1, 'Delay: Analogue')
const LEAD_HI = amp('o1', 7, 5, 1)

// legato groups of four on one string: 1 2 3 2 of the frets given (hammer, hammer, pull-off, picked only once)
const four = (s: number, a: number, b: number, c: number) => `16(${s}:${a}h) 16(${s}:${b}h) 16(${s}:${c}h) 16(${s}:${b})`
// four legato notes in a row on one string (hammer or pull for the last three): run4(4, 5, 6, 8, 10)
const run4 = (s: number, a: number, b: number, c: number, d: number) => `16(${s}:${a}h) 16(${s}:${b}h) 16(${s}:${c}h) 16(${s}:${d})`
// legato groups of three: hammer, hammer (up) or pull-off, pull-off (down)
const three = (s: number, a: number, b: number, c: number) => `8t(${s}:${a}h) 8t(${s}:${b}h) 8t(${s}:${c})`

export const ITEMS_14: Item[] = [
  drill({
    id: 's14-trill', name: 'Trills', lane: 'fret', fret: 14, mins: 4, start: 60, target: 100,
    why: 'A trill is two notes swapped quickly with hammer-ons and pull-offs, from one pick. It builds the finger strength and the evenness that all legato playing needs.',
    how: [
      'Pick the first note once. Then hammer on, pull off, hammer on, and keep going with the fretting fingers only.',
      'Use the index and ring fingers on frets 8 and 10. Keep both fingers close to the string, never flying.',
      'Aim for even notes, not loud ones. Weak pull-offs are the usual problem: flick each finger sideways as it lifts.',
    ],
    tab: [
      rep('8(4:8h) 8(4:10h)', 4),
      rep('16(4:8h) 16(4:10h)', 8),
      `${rep('16(4:10h) 16(4:12h)', 5)} 16(4:10h) 16(4:12) 4(4:12~)`,
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's14-legato3', name: 'Legato in groups of three', lane: 'voice', fret: 14, req: ['s14-trill', 'v-hammer'], mins: 5, start: 50, target: 90,
    why: 'Legato means smooth: you pick the first note of a group and hammer or pull the rest. Three notes to a beat is the easiest group to feel.',
    how: [
      'Pick once per group of three. The other two notes are hammered on going up and pulled off going down, and they must be as loud as the picked one.',
      'Bar one climbs the B string in groups, bar two comes back down. Bar three crosses strings: pick the first note on each new string.',
      'Count in triplets, "1 and a, 2 and a". Keep the three notes of each group even.',
    ],
    tab: [
      rep(three(4, 8, 10, 12), 4),
      rep(three(4, 12, 10, 8), 4),
      `${three(3, 7, 9, 10)} ${three(4, 8, 10, 12)} ${three(5, 8, 10, 12)} ${three(5, 12, 10, 8)}`,
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's14-legato4', name: 'Legato in groups of four', lane: 'voice', fret: 14, req: ['s14-legato3'], mins: 5, start: 50, target: 90,
    why: 'Four notes to a beat is the speed of most fast lead lines. The pattern is hammer, hammer, pull-off: one pick, four sounds.',
    how: [
      'Each beat is one pick followed by three legato notes, going up two steps and back one: 1 2 3 2 of the scale.',
      'Keep the fingers curved and the notes even. If the last note is weak, pull off with a small flick.',
      'Bar three moves the same four-note shape up the scale, then crosses to the B string.',
    ],
    tab: [
      rep(four(3, 7, 9, 10), 4),
      rep(four(4, 8, 10, 12), 4),
      `${four(3, 7, 9, 10)} ${four(3, 9, 10, 12)} ${four(4, 8, 10, 12)} ${four(4, 10, 12, 13)}`,
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's14-skip', name: 'String skipping', lane: 'pick', fret: 14, mins: 5, start: 60, target: 100,
    why: 'Jumping over a string gives a lead line wide, open leaps that scales alone cannot. The pick has to travel exactly the right distance with no extra noise.',
    how: [
      'Pick strictly down-up. Bar one jumps from the G string to the high E, over the B string. Mute the B string with a finger so it does not ring.',
      'Bar two jumps from the D string to the B string over the G. Move only as far as the pick must; a small motion is the secret.',
      'Bar three climbs in leaps of a sixth and then a third. All the notes belong to C major, the same notes as A minor.',
    ],
    tab: [
      '8(3:5) 8(5:5) 8(3:7) 8(5:7) 8(3:9) 8(5:8) 8(3:7) 8(5:7)',
      '8(2:7) 8(4:8) 8(2:9) 8(4:10) 8(2:7) 8(4:8) 8(2:9) 8(4:10)',
      '8(2:5) 8(4:5) 8(2:7) 8(4:6) 8(2:9) 8(4:8) 8(2:10) 8(4:10)',
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's14-burst', name: 'Speed bursts', lane: 'pick', fret: 14, req: ['s14-legato4', 'p-alt'], mins: 5, start: 50, target: 90,
    why: 'Speed comes from short bursts played cleanly, then a rest to reset. It is faster to learn than long runs played tense, and it teaches you to land on the beat.',
    how: [
      'Play the burst of sixteenth notes at full control, then stop and rest for the rest of the beat. Do not rush the rest.',
      'Bar one is four notes then a beat of rest. Bar two is eight notes. Bar three is twelve. Only lengthen the burst when the shorter one is clean.',
      'If your forearm tightens, you are over your tempo. Come down by ten clicks and breathe.',
    ],
    tab: [
      rep('16(3:7) 16(3:9) 16(3:10) 16(3:9) r4', 2),
      '16(3:7) 16(3:9) 16(3:10) 16(3:12) 16(3:10) 16(3:9) 16(3:7) 16(3:9) r2',
      '16(4:8) 16(4:10) 16(4:12) 16(4:13) 16(4:12) 16(4:10) 16(4:8) 16(4:10) 16(4:12) 16(4:13) 16(4:12) 16(4:10) r4',
    ],
    collection: COL, amp: LEAD_HI,
  }),
  drill({
    id: 's14-harm', name: 'Natural harmonics at 12, 7 and 5', lane: 'voice', fret: 14, mins: 4, start: 50, target: 90,
    why: 'Touch a string lightly over certain frets and it rings in bell-like overtones. They sound at the 12th, 7th and 5th frets and are a lovely way to end a phrase.',
    how: [
      'Rest a fretting finger lightly on the string directly over the fret wire, not behind it. Pluck, and lift the finger away at once so it can ring.',
      'The 12th fret gives the open note an octave higher. The 7th gives a fifth above that. The 5th gives the note two octaves up. Try each.',
      'The tab shows harmonics in angle brackets, like <12>. Bar four is an Em arpeggio made only of harmonics. The bridge pickup makes them ring loudest.',
    ],
    tab: [
      '4(1:12Hn) 4(2:12Hn) 4(3:12Hn) 4(4:12Hn)',
      '4(1:7Hn) 4(2:7Hn) 4(3:7Hn) 4(4:7Hn)',
      '4(1:5Hn) 4(2:5Hn) 4(3:5Hn) 4(4:5Hn)',
      '4(0:12Hn) 4(3:12Hn) 4(4:12Hn) 4(5:12Hn)',
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's14-dblstop', name: 'Double stops: thirds and sixths', lane: 'fret', fret: 14, mins: 4, start: 50, target: 90,
    why: 'Two notes at once make a lead line sound fuller. Thirds and sixths are the classic double stops, heard everywhere from blues to country.',
    how: [
      'Play both notes with one pick stroke, one finger on each string. Bars one, two and four use the G and B strings, side by side.',
      'Bar three plays sixths on the G and high E strings. Lay a finger lightly on the B string between them so it stays quiet.',
      'Listen to both notes. If one is quiet, press that finger harder or pick closer to its string.',
    ],
    tab: [
      '4(3:5 4:5) 4(3:7 4:6) 4(3:9 4:8) 4(3:10 4:10)',
      '4(3:10 4:10) 4(3:9 4:8) 4(3:7 4:6) 4(3:5 4:5)',
      '4(3:5 5:5) 4(3:7 5:7) 4(3:9 5:8) 4(3:10 5:10)',
      '4(3:9 4:8) 4(3:10 4:10) 2(3:12 4:12)',
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's14-bend-wide', name: 'Bends to pitch and wide vibrato', lane: 'voice', fret: 14, req: ['v-bend-vib'], mins: 5,
    why: 'By now your bends should land on the note. Here you check each one against a reference, then widen the vibrato until the note really sings.',
    how: [
      'Play the target note first, then bend up to match it. Bar one is a whole step (b100), bar two a half step (b50).',
      'Bar three is vibrato that swings a half step wide. Bar four swings a whole step wide. Keep the pulse even and steady.',
      'Tired forearms mean stop. Wide vibrato and big bends build strength slowly.',
    ],
    tab: [
      '2(3:9) 2(3:7b100)',
      '2(4:11) 2(4:10b50)',
      '4(4:10) 4(4:10~b50) 4(4:10~b0) 4(4:10~b50)',
      '4(3:7) 4(3:7~b100) 4(3:7~b0) 4(3:7~b100)',
    ],
    collection: COL, amp: LEAD_HI,
  }),
  ...tabPart(
    {
      id: 's14-gate', name: 'Skyline: a lead study', fret: 14, collection: COL, start: 50, target: 90,
      req: ['s14-trill', 's14-legato3'], amp: LEAD_DLY,
      why: 'A short lead study in A minor that uses the whole stage: a trill, legato runs, string skipping, double stops, harmonics, a bend and a burst. Take it a phrase at a time.',
      how: [
        'Play it from the first bar to the last without stopping, with the click.',
        'Let the long notes ring, with vibrato, so the fast bars stand out.',
        'Log it clean only when every legato note was as loud as a picked one.',
      ],
    },
    [
      {
        id: 's14-gate-1', name: 'Skyline: trill and run',
        how: ['The first bar rises, the second trills between B and C, the third plays legato in groups of three.', 'End on the long A in the fourth bar with a little vibrato.'],
        tab: [
          '4.(5:5) 8(5:7) 4(5:8) 4(5:7)',
          `${rep('16(5:7h) 16(5:8h)', 4)} 2(5:7)`,
          `${three(4, 10, 12, 13)} ${three(4, 13, 12, 10)} 2(4:12)`,
          '4(4:13) 4(4:12) 2(4:10)',
        ],
      },
      {
        id: 's14-gate-2', name: 'Skyline: skips and fours', req: ['s14-gate-1', 's14-skip', 's14-legato4'],
        how: ['Two bars of string skipping, then a bar of legato fours that climbs, then a landing.', 'Mute the strings you skip with the side of a finger so only the notes you chose sound.'],
        tab: [
          '8(3:5) 8(5:5) 8(3:7) 8(5:7) 8(3:9) 8(5:8) 8(3:7) 8(5:7)',
          '8(3:9) 8(5:8) 8(3:10) 8(5:10) 8(3:9) 8(5:8) 8(3:7) 8(5:7)',
          `${four(3, 7, 9, 10)} ${four(3, 9, 10, 12)} ${four(4, 8, 10, 12)} ${four(4, 10, 12, 13)}`,
          '2(4:12) 2(4:10)',
        ],
      },
      {
        id: 's14-gate-3', name: 'Skyline: thirds and harmonics', req: ['s14-gate-2', 's14-dblstop', 's14-harm'],
        how: ['Thirds walk up and come back down on the G and B strings.', 'Bar eleven is the Em arpeggio in harmonics. The last bar rings out on a single harmonic on the A string.'],
        tab: [
          '4(3:5 4:5) 4(3:7 4:6) 4(3:9 4:8) 4(3:10 4:10)',
          '4(3:9 4:8) 4(3:7 4:6) 2(3:5 4:5)',
          '4(0:12Hn) 4(3:12Hn) 4(4:12Hn) 4(5:12Hn)',
          '1(1:12Hn)',
        ],
      },
      {
        id: 's14-gate-4', name: 'Skyline: bend and burst', req: ['s14-gate-3', 's14-bend-wide', 's14-burst'],
        how: ['A full bend to A, then two bursts of sixteenth notes, each landing cleanly on the beat.', 'End on the long A on the B string and finish with wide vibrato.'],
        tab: [
          '4(4:8) 4(4:8b100) 4(4:8~b0) 4(4:8)',
          '16(3:7) 16(3:9) 16(3:10) 16(3:12) 16(3:10) 16(3:9) 16(3:7) 16(3:9) r2',
          '16(4:8) 16(4:10) 16(4:12) 16(4:13) 16(4:12) 16(4:10) 16(4:8) 16(4:10) 16(4:12) 16(4:13) 16(4:12) 16(4:10) 4(4:12)',
          '1(4:10)',
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's14-ladder', name: 'Ladder: a legato etude', fret: 14, collection: COL, start: 56, target: 96,
      req: ['s14-gate'], amp: LEAD_HI,
      why: 'Climb and descend the A minor scale in legato, in triplets and in sixteenths. It is a workout for the fretting hand: slow, even and clean is the goal, then faster.',
      how: [
        'Keep the picking hand quiet. Most notes are hammered or pulled, and the pick only starts each group.',
        'Aim for even loudness across every note of a group, then across the whole bar.',
        'Log it clean only when no note fades away or goes missing.',
      ],
    },
    [
      {
        id: 's14-ladder-1', name: 'Ladder: triplets up and down',
        how: ['Four groups of three climb the scale across three strings, then four groups come back down.', 'Pick only the first note of each group.'],
        tab: [
          `${three(3, 5, 7, 9)} ${three(4, 5, 6, 8)} ${three(5, 5, 7, 8)} ${three(5, 10, 8, 7)}`,
          `${three(5, 12, 10, 8)} ${three(4, 13, 12, 10)} ${three(4, 8, 6, 5)} ${three(3, 9, 7, 5)}`,
        ],
      },
      {
        id: 's14-ladder-2', name: 'Ladder: fours up and down',
        how: ['Four groups of four climb, then four groups come back down.', 'The fours step up one scale note at a time, so each group starts one note higher than the last.'],
        tab: [
          `${run4(4, 5, 6, 8, 10)} ${run4(4, 6, 8, 10, 12)} ${run4(4, 8, 10, 12, 13)} ${run4(5, 5, 7, 8, 10)}`,
          `${run4(5, 12, 10, 8, 7)} ${run4(5, 10, 8, 7, 5)} ${run4(4, 13, 12, 10, 8)} ${run4(4, 12, 10, 8, 6)}`,
        ],
      },
      {
        id: 's14-ladder-3', name: 'Ladder: the landing',
        how: ['Three even groups of E F G F, a rest, then a short run down to the final A.', 'Hold the last note and let it sing.'],
        tab: [
          `${rep('16(4:5h) 16(4:6h) 16(4:8h) 16(4:6)', 3)} r4`,
          '8(4:8) 8(4:6) 8(4:5) 8(4:6) 2(4:10)',
        ],
      },
    ],
  ),
]

export const COLLECTIONS_14: Collection[] = [
  {
    key: COL, title: 'Lead technique', by: 'Woodshed course (original studies)', stage: 14, tag: 'E standard, OD 1',
    note: 'Legato, skipping, speed bursts, harmonics, double stops and bends, gathered into two short studies in A minor. Use the bridge pickup and a little gain.',
  },
]
