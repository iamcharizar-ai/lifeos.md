// Stage 11: Pentatonic II. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// A minor pentatonic = A C D E G. The five boxes are written as the frets on each string, low E to high e.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, drill, tabPart } from '../course-kit.ts'

const s = (str: number, fret: number) => `${str}:${fret}`
const n8 = (...notes: string[]) => notes.map((n) => `8(${n})`).join(' ')
const n4 = (...notes: string[]) => notes.map((n) => `4(${n})`).join(' ')

/** A minor pentatonic, box 1 to 5: two frets per string, strings 0 to 5 */
const BOX: Record<number, number[][]> = {
  1: [[5, 8], [5, 7], [5, 7], [5, 7], [5, 8], [5, 8]],
  2: [[8, 10], [7, 10], [7, 10], [7, 9], [8, 10], [8, 10]],
  3: [[10, 12], [10, 12], [10, 12], [9, 12], [10, 13], [10, 12]],
  4: [[12, 15], [12, 15], [12, 14], [12, 14], [13, 15], [12, 15]],
  5: [[15, 17], [15, 17], [14, 17], [14, 17], [15, 17], [15, 17]],
}
/** the twelve notes of a box, lowest to highest */
const boxNotes = (b: number) => BOX[b].flatMap((fr, str) => fr.map((f) => s(str, f)))
/** up and down the box in three bars: up (12 notes), down (11), ending on the lowest note as a quarter */
const boxBars = (b: number): string[] => {
  const up = boxNotes(b)
  const seq = [...up, ...up.slice(1, -1).reverse()] // 12 + 10 = 22 eighth notes
  return [n8(...seq.slice(0, 8)), n8(...seq.slice(8, 16)), `${n8(...seq.slice(16, 22))} 4(${up[0]})`]
}

const LEAD = amp('o1', 4, 5, 1)
const LEAD2 = amp('o1', 4, 5, 2)
const DELAY = amp('o1', 4, 5, 1, 'Delay: Tape')
const SUNNY = amp('o1', 3, 5, 2, 'Reverb: Spring')

const DRILLS: Item[] = [
  drill({
    id: 's11-box-2', name: 'Box 2: frets 7 to 10', lane: 'fret', fret: 11, mins: 5, start: 50, target: 90, amp: LEAD,
    why: 'Box 2 starts where box 1 ends. Knowing it means you can keep playing the same notes after you run out of strings and frets in box 1.',
    how: [
      'A minor pentatonic, box 2. The notes are the same five as box 1: A C D E G. Only the place on the neck changes.',
      'Index finger on the lower note of each string. The second note is two frets up (ring finger) or three frets up (pinky). Your index hovers around fret 7 for the whole box.',
      'Strict alternate picking, up and then down. Say the string names or the note names: both help the shape stick.',
    ],
    tab: boxBars(2),
  }),
  drill({
    id: 's11-box-3', name: 'Box 3: frets 9 to 13', lane: 'fret', fret: 11, mins: 5, start: 50, target: 90, req: ['s11-box-2'], amp: LEAD,
    why: 'Box 3 sits in the middle of the neck. This is where most pentatonic solos live, because bends and vibrato are easiest here.',
    how: [
      'Index finger on the lower note of each string: fret 10 on most, fret 9 on the G string. The upper note is two frets up (ring) or three (pinky).',
      'The G and B strings have the three-fret gaps: G string 9 to 12 and B string 10 to 13. Use your pinky for those.',
      'Play up and down. Then play box 2 and box 3 back to back and notice where they overlap.',
    ],
    tab: boxBars(3),
  }),
  drill({
    id: 's11-box-45', name: 'Boxes 4 and 5', lane: 'fret', fret: 11, mins: 6, start: 50, target: 90, req: ['s11-box-3', 'f-box'], amp: LEAD,
    why: 'Boxes 4 and 5 finish the map: after box 5 comes box 1 again, an octave higher. Now the pentatonic is a loop that runs the whole neck.',
    how: [
      'Box 4 sits at frets 12 to 15 and box 5 at 14 to 17. The frets are narrower up here: aim small and keep your thumb low behind the neck.',
      'Bars 1 to 3 are box 4, up and down. Bars 4 to 6 are box 5. Play the notes slowly first.',
      'After box 5 the pattern repeats: box 1 at fret 17 is the same as box 1 at fret 5, an octave higher.',
    ],
    tab: [...boxBars(4), ...boxBars(5)],
  }),
  drill({
    id: 's11-slide-line', name: 'Slide from box to box', lane: 'fret', fret: 11, mins: 4, start: 50, target: 90, req: ['s11-box-2'], amp: LEAD,
    why: 'You can run the same notes up a single string and use slides to pass from one box to the next. It is the quickest way to get across the neck.',
    how: [
      'Bar 1 is the low E string: 5, 8, 10, 12, 15, 17 are A, C, D, E, G, A. Bar 2 is the A string and bar 3 is the high E.',
      'A note marked with a slide: pick it, keep the finger pressed, glide to the next fret. The arrival note is not picked again.',
      'The slides carry you up a box: 8 to 10 on the low E moves from box 1 to box 2, and 12 to 15 moves from box 3 to box 4.',
    ],
    tab: [
      n8(s(0, 5), `${s(0, 8)}/`, s(0, 10), `${s(0, 12)}/`, s(0, 15), s(0, 17), s(0, 15), s(0, 12)),
      n8(s(1, 5), `${s(1, 7)}/`, s(1, 10), `${s(1, 12)}/`, s(1, 15), s(1, 17), s(1, 15), s(1, 12)),
      n8(s(5, 5), `${s(5, 8)}/`, s(5, 10), `${s(5, 12)}/`, s(5, 15), s(5, 17), s(5, 15), s(5, 12)),
    ],
  }),
  drill({
    id: 's11-major-pent', name: 'Major pentatonic: same notes, new home', lane: 'fret', fret: 11, mins: 5, start: 50, target: 90, req: ['s11-box-3'], amp: LEAD2,
    why: 'Major and minor pentatonic are the same shape. Move the box down three frets and land on a different note, and the same notes sound bright instead of dark.',
    how: [
      'A minor pentatonic is A C D E G. A major pentatonic is A B C# E F#. It is the same shapes as F# minor pentatonic (F# A B C# E): the box at fret 2.',
      'Bar 1: A minor box 1 at fret 5. Bar 2: the same shape at fret 2, which now spells A major. Then play bars 3 and 4 and end on the A.',
      'Listen for the mood. Minor pulls you down and major lifts you up, even though bar 2 is only a shape moved down three frets.',
    ],
    tab: [
      n8(s(0, 5), s(0, 8), s(1, 5), s(1, 7), s(2, 5), s(2, 7), s(3, 5), s(3, 7)),
      n8(s(0, 2), s(0, 5), s(1, 2), s(1, 4), s(2, 2), s(2, 4), s(3, 2), s(3, 4)),
      n8(s(5, 5), s(5, 2), s(4, 5), s(4, 2), s(3, 4), s(3, 2), s(2, 4), s(2, 2)),
      `${n8(s(3, 2), s(3, 4), s(4, 2), s(4, 5))} ${n4(s(5, 2), s(5, 5))}`,
    ],
  }),
  drill({
    id: 's11-phrasing', name: 'Phrasing: notes and rests', lane: 'voice', fret: 11, mins: 5, start: 50, target: 90, req: ['s11-slide-line'], amp: DELAY,
    why: 'Great solos breathe. A short phrase, a rest, an answer: the silence is what makes the notes sound deliberate.',
    how: [
      'Play a phrase, then stop and count the rest in your head. Do not rush into the next note.',
      'Bars 1 and 2 are a call and an answer. Bars 3 and 4 do the same with more notes. Sing or hum the line as you play it.',
      'Make the first note after a rest the loudest, and let the last note before a rest ring a little longer.',
    ],
    tab: [
      `${n4(s(5, 8), s(5, 5))} r2`,
      `r4 ${n8(s(4, 8), s(4, 5))} ${n4(s(3, 7))} r4`,
      `${n8(s(5, 5), s(5, 8), s(5, 5), s(4, 8))} 2(4:5)`,
      `4(4:5) r4 ${n4(s(3, 5), s(2, 7))}`,
    ],
  }),
  drill({
    id: 's11-double-stops', name: 'Double stops', lane: 'pick', fret: 11, mins: 4, start: 50, target: 90, req: ['s11-box-3'], amp: LEAD,
    why: 'Two notes at once sound fuller than one, and they come straight from the box. Double stops are a classic way to start or end a lick.',
    how: [
      'Pick two neighbouring strings together. Flatten the fretting finger a little so both notes sound, and keep other strings quiet.',
      'Same fret on the D and G strings, or on the B and high e, makes a fourth. Same fret on the G and B strings makes a third.',
      'Bars 1 and 2 are fourths. Bar 3 mixes thirds and fourths. Bar 4 ends with a held fourth.',
    ],
    tab: [
      [s(2, 5) + ' ' + s(3, 5), s(2, 7) + ' ' + s(3, 7), s(2, 5) + ' ' + s(3, 5), s(2, 7) + ' ' + s(3, 7)].map((x) => `4(${x})`).join(' '),
      [s(4, 5) + ' ' + s(5, 5), s(4, 8) + ' ' + s(5, 8), s(4, 5) + ' ' + s(5, 5), s(4, 8) + ' ' + s(5, 8)].map((x) => `4(${x})`).join(' '),
      [s(3, 5) + ' ' + s(4, 5), s(3, 7) + ' ' + s(4, 8), s(3, 9) + ' ' + s(4, 10), s(3, 7) + ' ' + s(4, 8)].map((x) => `4(${x})`).join(' '),
      `4(4:8 5:8) 4(4:5 5:5) 2(4:5 5:5)`,
    ],
  }),
]

const PIECE = 's11-five-boxes'

// The solo: A minor pentatonic over a four-bar loop, Am G F G. One pass of the loop per phrase.
const GATE: Item[] = tabPart(
  {
    id: 's11-gate', name: 'Five Boxes Solo', fret: 11, collection: PIECE, start: 56, target: 100, req: ['s11-box-3', 's11-phrasing'], amp: DELAY,
    extraReq: ['s11-box-45', 's11-slide-line', 's11-major-pent', 's11-double-stops'],
    why: 'A sixteen-bar solo over the four-bar loop Am, G, F, G, moving from box 1 up to box 3 and back. It uses rests, a bend and a double stop.',
    how: [
      'Backing, one bar each: A minor, G, F, G. Four passes. Loop a backing track or strum it yourself.',
      'Phrase 1 is box 1, phrase 2 is box 2, phrase 3 is boxes 3 and 4 and ends on a bend. Phrase 4 comes home to the A.',
      'A mistake is not a reason to stop: keep your place and come back in. Log it clean only when the whole pass was clean.',
    ],
  },
  [
    {
      id: 's11-gate-1', name: 'Five Boxes Solo: box 1',
      how: [
        'Four bars of box 1 over Am, G, F, G. Bar 1 walks down A, G, E and holds D; bar 2 climbs D, E, G, A and holds the D above.',
        'Bar 3 has a rest on beat 3. Count it. Bar 4 ends on E.',
      ],
      tab: [
        '4(2:7) 8(2:5) 8(1:7) 2(1:5)',
        `${n8(s(1, 5), s(1, 7), s(2, 5), s(2, 7))} 2(3:7)`,
        '4(3:5) 4(3:7) r4 8(2:7) 8(2:5)',
        '4(2:5) 4(2:7) 2(1:7)',
      ],
    },
    {
      id: 's11-gate-2', name: 'Five Boxes Solo: box 2',
      how: [
        'The same loop, one box up. Bar 1 starts on the B string at fret 8 and falls to C on the D string.',
        'Bar 4 climbs D, E, G, A and leads into the high box.',
      ],
      tab: [
        `${n8(s(4, 8), s(4, 10), s(4, 8), s(3, 9))} 4(3:7) 4(2:10)`,
        `4(3:7) 8(3:9) 8(3:7) 4(2:10) r4`,
        `${n8(s(2, 10), s(2, 7), s(1, 10), s(1, 7))} 2(2:7)`,
        n4(s(3, 7), s(3, 9), s(4, 8), s(4, 10)),
      ],
    },
    {
      id: 's11-gate-3', name: 'Five Boxes Solo: the high box',
      req: ['s11-gate-2', 'v-bend-vib'],
      how: [
        'Bar 1 ends on a full-step bend from D up to E on the high e string. Reference first: play fret 12, then bend fret 10 up to match.',
        'Bars 2 to 4 come back down box 3 to the G and the A.',
      ],
      tab: [
        `4(4:10) 8(4:13) 8(4:10) 2(5:10b100)`,
        `${n8(s(5, 12), s(5, 10), s(4, 13), s(4, 10))} 2(3:12)`,
        `4(3:12) 8(2:12) 8(2:10) 4(1:12) r4`,
        `4(2:12) 4(3:12) 2(3:14)`,
      ],
    },
    {
      id: 's11-gate-4', name: 'Five Boxes Solo: home to the A',
      how: [
        'Box 1 again, from the top of the high e string down. Bar 3 has a rest on beat 2.',
        'Bar 4 is one long A on the D string. Add vibrato if it is ready.',
      ],
      tab: [
        n4(s(5, 8), s(5, 5), s(4, 8), s(4, 5)),
        `${n8(s(3, 7), s(3, 5), s(2, 7), s(2, 5))} ${n4(s(1, 7), s(1, 5))}`,
        `4(2:7) r4 ${n8(s(1, 7), s(1, 5))} 4(0:8)`,
        '1(2:7)',
      ],
    },
  ],
)

// A tune in A major pentatonic: A B C# E F#, in the box at fret 2 (the same shape as F# minor pentatonic). Chords: A, D, E, A.
const SUNNY_TUNE: Item[] = tabPart(
  {
    id: 's11-sunny', name: 'Sunny Side: a major pentatonic tune', fret: 11, collection: PIECE, start: 60, target: 100, req: ['s11-major-pent'], amp: SUNNY,
    why: 'A bright twelve-bar tune that stays inside A major pentatonic, with no minor notes at all. It shows how different the same five boxes can sound.',
    how: [
      'Chords underneath: A, D, E, A, repeated. Play it over a backing loop or strum it yourself.',
      'Every note is one of A, B, C#, E and F#. The melody lives in the box at fret 2 to 5.',
      'A mistake is not a reason to stop: keep your place and come back in.',
    ],
  },
  [
    {
      id: 's11-sunny-1', name: 'Sunny Side: the first phrase',
      how: [
        'Bar 1 climbs C#, E, F#, A and steps back down. Bar 3 climbs B, C#, E, F# and holds the E.',
        'Bar 4 steps down C#, B, A and holds the A.',
      ],
      tab: [
        `${n8(s(4, 2), s(4, 5), s(5, 2), s(5, 5))} ${n4(s(5, 2), s(4, 5))}`,
        `${n4(s(5, 2), s(4, 5), s(4, 2))} r4`,
        `${n8(s(3, 4), s(4, 2), s(4, 5), s(5, 2))} 2(4:5)`,
        `${n4(s(4, 2), s(3, 4))} 2(3:2)`,
      ],
    },
    {
      id: 's11-sunny-2', name: 'Sunny Side: the answer',
      how: [
        'Starts at the bottom: A, B, C#, E, then back down. Bar 2 has a rest on beat 4.',
        'Bar 4 plays A, E, A: the root, the fifth, the root.',
      ],
      tab: [
        `${n8(s(3, 2), s(3, 4), s(4, 2), s(4, 5), s(4, 2), s(3, 4))} 4(3:2)`,
        `4(2:4) 8(2:2) 8(3:2) 4(3:4) r4`,
        `${n8(s(2, 2), s(3, 2), s(3, 4), s(4, 2))} ${n4(s(4, 5), s(3, 4))}`,
        `${n4(s(3, 2), s(2, 2))} 2(3:2)`,
      ],
    },
    {
      id: 's11-sunny-3', name: 'Sunny Side: the high ending',
      how: [
        'Starts on E and reaches the high F# and A. Bar 2 comes down C#, B, A, B, C#.',
        'Bar 4 ends on A, then A an octave lower. Let it ring.',
      ],
      tab: [
        `${n8(s(4, 5), s(5, 2), s(5, 5), s(5, 2))} ${n4(s(4, 5), s(4, 2))}`,
        `4(4:2) 8(3:4) 8(3:2) 4(3:4) 4(4:2)`,
        n4(s(4, 5), s(5, 2), s(5, 5), s(5, 2)),
        `2(5:5) 2(3:2)`,
      ],
    },
  ],
)

export const ITEMS_11: Item[] = [...DRILLS, ...GATE, ...SUNNY_TUNE]
export const COLLECTIONS_11: Collection[] = [
  {
    key: PIECE, title: 'Five Boxes', by: 'Woodshed course', stage: 11, tag: 'E standard, lead',
    note: 'Two original pentatonic pieces: a sixteen-bar solo that climbs from box 1 to box 3 and back, and a bright tune in A major pentatonic.',
  },
]
