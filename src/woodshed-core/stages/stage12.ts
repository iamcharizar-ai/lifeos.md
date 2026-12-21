// Stage 12: Scales and theory. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Every scale, interval and chord named below was spelled from the open strings (E A D G B e = 40 45 50 55 59 64)
// and checked by a throwaway script. C major = C D E F G A B. A natural minor = A B C D E F G. G major has F#.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { SHAPES, amp, chord, drill, tabPart } from '../course-kit.ts'

const s = (str: number, fret: number) => `${str}:${fret}`
const n8 = (...notes: string[]) => notes.map((n) => `8(${n})`).join(' ')
const n4 = (...notes: string[]) => notes.map((n) => `4(${n})`).join(' ')
const h2 = (a: readonly string[], b: readonly string[]) => `${chord('2', [...a])} ${chord('2', [...b])}`

const F_MINI = ['2:3', '3:2', '4:1', '5:1']
/** B diminished: B D F (a diminished triad is two minor thirds stacked) */
const B_DIM = ['1:2', '2:3', '3:4', '4:3']

const NOTES = amp('cw', 3, 5, 5)
const CHORDS = amp('cb', 3, 5, 4, 'Reverb: Room')

const DRILLS: Item[] = [
  drill({
    id: 's12-c-major-open', name: 'C major scale in open position', lane: 'fret', fret: 12, mins: 4, start: 50, target: 90, amp: NOTES,
    why: 'The C major scale has no sharps or flats. Played in the first four frets it is the base for everything else in theory.',
    how: [
      'Start on the A string, third fret, and go up: C D E F G A B C. Say the names as you play.',
      'The frets: A string 3, D string 0 2 3, G string 0 2, B string 0 1. A is on the G string second fret, B on the open B string.',
      'Bar 4 comes back down, ending on the low C. Keep the picking strictly alternate.',
    ],
    tab: [
      n4(s(1, 3), s(2, 0), s(2, 2), s(2, 3)),
      n4(s(3, 0), s(3, 2), s(4, 0), s(4, 1)),
      n8(s(1, 3), s(2, 0), s(2, 2), s(2, 3), s(3, 0), s(3, 2), s(4, 0), s(4, 1)),
      `${n8(s(4, 0), s(3, 2), s(3, 0), s(2, 3), s(2, 2), s(2, 0))} 4(1:3)`,
    ],
  }),
  drill({
    id: 's12-g-major-7th', name: 'G major scale in 7th position', lane: 'fret', fret: 12, mins: 5, start: 50, target: 90, req: ['s12-c-major-open'], amp: NOTES,
    why: 'The same scale, in a different part of the neck and a different key. G major has one sharp, F#. Position playing means your hand stays put and your fingers cover four frets.',
    how: [
      '7th position: index on fret 7, middle on 8, ring on 9, pinky on 10. The whole bar uses frets 7 to 10 and the hand does not move.',
      'G major is G A B C D E F# G: A string 10, D string 7 9 10, G string 7 9, B string 7 8. The F# is the one sharp: B string fret 7.',
      'Bar 4 comes back down from F# to G. Name each note as you pass it.',
    ],
    tab: [
      n4(s(1, 10), s(2, 7), s(2, 9), s(2, 10)),
      n4(s(3, 7), s(3, 9), s(4, 7), s(4, 8)),
      n8(s(1, 10), s(2, 7), s(2, 9), s(2, 10), s(3, 7), s(3, 9), s(4, 7), s(4, 8)),
      `${n8(s(4, 7), s(3, 9), s(3, 7), s(2, 10), s(2, 9), s(2, 7))} 4(1:10)`,
    ],
  }),
  drill({
    id: 's12-whole-half', name: 'Whole steps and half steps: any key', lane: 'fret', fret: 12, mins: 5, start: 50, target: 90, req: ['s12-c-major-open'], amp: NOTES,
    why: 'A major scale is a pattern of steps, not a set of frets: whole, whole, half, whole, whole, whole, half. Start on any note and the same pattern makes that major scale.',
    how: [
      'A whole step is two frets, a half step is one. The pattern is 2 2 1 2 2 2 1. Count the frets as you climb.',
      'Bar 1 is C major on the A string (3 5 7 8 10 12 14 15). Bar 2 starts on D (5) and finds F# and C# for itself. Bar 3 is G on the low E, bar 4 is F on the low E.',
      'Notice the sharps: G major has F#, D major has F# and C#. F major has a flat: Bb on the low E string fret 6.',
    ],
    tab: [
      n8(s(1, 3), s(1, 5), s(1, 7), s(1, 8), s(1, 10), s(1, 12), s(1, 14), s(1, 15)),
      n8(s(1, 5), s(1, 7), s(1, 9), s(1, 10), s(1, 12), s(1, 14), s(1, 16), s(1, 17)),
      n8(s(0, 3), s(0, 5), s(0, 7), s(0, 8), s(0, 10), s(0, 12), s(0, 14), s(0, 15)),
      n8(s(0, 1), s(0, 3), s(0, 5), s(0, 6), s(0, 8), s(0, 10), s(0, 12), s(0, 13)),
    ],
  }),
  drill({
    id: 's12-intervals', name: 'Intervals as shapes', lane: 'fret', fret: 12, mins: 5, start: 50, target: 80, req: ['s12-g-major-7th'], amp: NOTES,
    why: 'An interval is the distance between two notes. Each one has a shape on the neck, and learning the shapes lets you hear a note and find it.',
    how: [
      'On the A and D strings, starting from a note on the A string: two frets lower on the D string is a minor third, one fret lower is a major third, the same fret is a fourth, two frets higher is a fifth.',
      'The octave is two strings over, two frets higher. Each bar plays the note, then the other note, then both together. From C: Eb, E, F, G, then C.',
      'Sing the second note before you play it, then check. That is ear training.',
    ],
    tab: [
      `${n4(s(1, 3), s(2, 1))} 2(1:3 2:1)`,
      `${n4(s(1, 3), s(2, 2))} 2(1:3 2:2)`,
      `${n4(s(1, 3), s(2, 3))} 2(1:3 2:3)`,
      `${n4(s(1, 3), s(2, 5))} 2(1:3 2:5)`,
      `${n4(s(1, 3), s(3, 5))} 2(1:3 3:5)`,
    ],
  }),
  drill({
    id: 's12-thirds', name: 'Thirds up the major scale', lane: 'pick', fret: 12, mins: 5, start: 50, target: 80, req: ['s12-intervals', 's12-whole-half'], amp: NOTES,
    why: 'Stack a note two scale steps above each note and you get thirds. Some are major, some minor, and that mix is what makes the chords of a key.',
    how: [
      'C major in thirds on the A and D strings: C-E, D-F, E-G, F-A, G-B, A-C, B-D, C-E. Pick both strings together.',
      'A third of four semitones is major (C-E, F-A, G-B): the D string note is one fret below the A string note. Three semitones is minor (D-F, E-G, A-C, B-D): two frets below.',
      'Bars 1 and 2 are slow quarter notes. Bars 3 and 4 play the same eight pairs in eighths, up and down.',
    ],
    tab: [
      [`${s(1, 3)} ${s(2, 2)}`, `${s(1, 5)} ${s(2, 3)}`, `${s(1, 7)} ${s(2, 5)}`, `${s(1, 8)} ${s(2, 7)}`].map((x) => `4(${x})`).join(' '),
      [`${s(1, 10)} ${s(2, 9)}`, `${s(1, 12)} ${s(2, 10)}`, `${s(1, 14)} ${s(2, 12)}`, `${s(1, 15)} ${s(2, 14)}`].map((x) => `4(${x})`).join(' '),
      [[3, 2], [5, 3], [7, 5], [8, 7], [10, 9], [12, 10], [14, 12], [15, 14]].map(([a, b]) => `8(${s(1, a)} ${s(2, b)})`).join(' '),
      [[15, 14], [14, 12], [12, 10], [10, 9], [8, 7], [7, 5], [5, 3], [3, 2]].map(([a, b]) => `8(${s(1, a)} ${s(2, b)})`).join(' '),
    ],
  }),
  drill({
    id: 's12-harmonised', name: 'The major scale as chords', lane: 'rhythm', fret: 12, mins: 5, start: 50, target: 80, req: ['s12-thirds'], amp: CHORDS,
    why: 'Build a chord on every note of the scale using only the scale notes and you get the seven chords of the key. That is where chord progressions come from.',
    how: [
      'Stack every other scale note: C E G, D F A, E G B, F A C, G B D, A C E, B D F. In C major those are C, Dm, Em, F, G, Am and B diminished.',
      'The pattern is always the same: major, minor, minor, major, major, minor, diminished: I ii iii IV V vi vii. Learn the pattern and you know it in every key.',
      'The F is the four-string version. The B diminished is a stretch: only play the four strings shown.',
    ],
    tab: [h2(SHAPES.C, SHAPES.Dm), h2(SHAPES.Em, F_MINI), h2(SHAPES.G, SHAPES.Am), h2(B_DIM, SHAPES.C)],
  }),
  drill({
    id: 's12-progressions', name: 'Roman numerals: I IV V and vi', lane: 'rhythm', fret: 12, mins: 5, start: 50, target: 80, req: ['s12-harmonised'], amp: CHORDS,
    why: 'A progression described in numbers works in any key. I IV V I and vi IV I V are the backbones of thousands of songs.',
    how: [
      'In C: I is C, IV is F, V is G, vi is Am. In G: I is G, IV is C, V is D, vi is Em. Same numbers, different chords.',
      'Bars 1 and 2 play I IV V I in C. Bars 3 and 4 play vi IV I V in C. Bars 5 to 8 play the same two in G.',
      'Say the numbers out loud as you play. You are learning to think in the key, not the chord.',
    ],
    tab: [
      h2(SHAPES.C, F_MINI), h2(SHAPES.G, SHAPES.C), h2(SHAPES.Am, F_MINI), h2(SHAPES.C, SHAPES.G),
      h2(SHAPES.G, SHAPES.C), h2(SHAPES.D, SHAPES.G), h2(SHAPES.Em, SHAPES.C), h2(SHAPES.G, SHAPES.D),
    ],
  }),
  drill({
    id: 's12-minor-scale', name: 'A natural minor: the relative minor', lane: 'fret', fret: 12, mins: 5, start: 50, target: 90, req: ['s12-whole-half'], amp: NOTES,
    why: 'Every major key has a relative minor that uses the same seven notes, starting on the sixth. For C major it is A minor: same notes, different home.',
    how: [
      'A natural minor is A B C D E F G A: the C major notes starting from A. The A string 0 2 3, D string 0 2 3, G string 0 2.',
      'Play it and listen: the first note is A, so A feels like home. Play the C major scale from the earlier drill and hear C as home.',
      'The A minor pentatonic is this scale without the B and the F. You already know those boxes.',
    ],
    tab: [
      n4(s(1, 0), s(1, 2), s(1, 3), s(2, 0)),
      n4(s(2, 2), s(2, 3), s(3, 0), s(3, 2)),
      n8(s(1, 0), s(1, 2), s(1, 3), s(2, 0), s(2, 2), s(2, 3), s(3, 0), s(3, 2)),
      `${n8(s(3, 0), s(2, 3), s(2, 2), s(2, 0), s(1, 3), s(1, 2))} 4(1:0)`,
    ],
  }),
]

const PIECE = 's12-home-keys'

// Home in C: a tune with a bass note under each bar. Chords per bar: C Am F G, C Am Dm G, F C G Am, C F G C.
const HOME = tabPart(
  {
    id: 's12-gate', name: 'Home in C', fret: 12, collection: PIECE, start: 56, target: 96, req: ['s12-progressions', 's12-minor-scale'], amp: amp('cw', 3, 5, 4, 'Reverb: Plate'),
    extraReq: ['s12-c-major-open', 's12-g-major-7th', 's12-intervals', 's12-thirds', 's12-harmonised'],
    why: 'An original tune in C major, with its chord underneath in the bass of every bar. Every note comes from the C major scale, and every chord from the harmonised scale.',
    how: [
      'Chords, one per bar: C, Am, F, G. Then C, Am, Dm, G. Then F, C, G, Am. Then C, F, G, C.',
      'The melody is the top voice. The bass note under it on beat 1 is the root of the chord: C, A, F, G, D.',
      'A mistake is not a reason to stop: keep your place and come back in. Log it clean only when the whole pass was clean.',
    ],
  },
  [
    {
      id: 's12-gate-1', name: 'Home in C: C, Am, F, G',
      how: [
        'I, vi, IV, V. The bass is C (A string 3), A (open A), F (D string 3) and G (low E 3). The melody runs E C D E, E F E D, F E D C, then D B D.',
        'Bar 4 is the dominant chord G: it wants to return to C.',
      ],
      tab: [
        '4(1:3 5:0) 4(4:1) 4(4:3) 4(5:0)',
        '4(1:0 5:0) 4(5:1) 4(5:0) 4(4:3)',
        '4(2:3 5:1) 4(5:0) 4(4:3) 4(4:1)',
        '4(0:3 4:3) 4(4:0) 2(4:3)',
      ],
    },
    {
      id: 's12-gate-2', name: 'Home in C: Dm and back to G',
      how: [
        'Bar 1 is C again, but the melody climbs C, D, E, F. Bar 3 is Dm (bass: open D string).',
        'The last bar goes B, A, G: a step-by-step walk down to the G.',
      ],
      tab: [
        '4(1:3 4:1) 8(4:3) 8(5:0) 4(5:1) 4(5:0)',
        '4(1:0 5:0) 4(4:3) 4(4:1) 4(3:2)',
        '4(2:0 5:1) 4(5:0) 4(4:3) 4(4:1)',
        '4(0:3 4:0) 4(3:2) 2(3:0)',
      ],
    },
    {
      id: 's12-gate-3', name: 'Home in C: the high turn',
      how: [
        'F, C, G, Am. The melody uses the high G on the high e string, third fret, in bars 1 and 3.',
        'Bar 4 walks down E, D, C, B toward the last phrase.',
      ],
      tab: [
        '4(2:3 5:3) 8(5:1) 8(5:0) 4(5:1) 4(4:3)',
        '4(1:3 5:0) 4(5:3) 4(5:0) 4(4:1)',
        '4(0:3 4:0) 4(4:3) 4(5:3) 4(4:3)',
        '4(1:0 5:0) 4(4:3) 4(4:1) 4(4:0)',
      ],
    },
    {
      id: 's12-gate-4', name: 'Home in C: arriving',
      how: [
        'I, IV, V, I. The melody outlines each chord: C E G E, then A C F C, then B D G B.',
        'The last bar is a whole-note C chord, all five strings. Let it ring.',
      ],
      tab: [
        '4(1:3 4:1) 4(5:0) 4(5:3) 4(5:0)',
        '4(2:3 3:2) 4(4:1) 4(5:1) 4(4:1)',
        '4(0:3 4:0) 4(4:3) 4(3:0) 4(4:0)',
        chord('1', SHAPES.C),
      ],
    },
  ],
)

// Minor Key Waltz in 3/4, A natural minor. Chords: Am G F Em, Am Dm G Em, F G Em Am.
const WALTZ = tabPart(
  {
    id: 's12-waltz', name: 'Minor Key Waltz', fret: 12, collection: PIECE, start: 56, target: 100, time: '3/4', req: ['s12-minor-scale'], amp: amp('cw', 2, 5, 5, 'Reverb: Hall'),
    why: 'A short waltz in A natural minor. The chords come from the same scale as the melody: Am, G, F, Em and Dm. Count three to a bar.',
    how: [
      'Count 1 2 3 in every bar. The first beat has a bass note under the melody.',
      'The chords: Am, G, F, Em; then Am, Dm, G, Em; then F, G, Em, Am.',
      'A mistake is not a reason to stop: keep your place and come back in.',
    ],
  },
  [
    {
      id: 's12-waltz-1', name: 'Minor Key Waltz: Am, G, F, Em',
      how: [
        'The melody walks E C D, then arpeggiates G (B, D, G), then falls F E D, then E B A.',
        'The bass notes: open A, low G (fret 3), the D string fret 3, open low E.',
      ],
      tab: [
        '4(1:0 5:0) 4(4:1) 4(4:3)',
        '4(0:3 4:0) 4(4:3) 4(3:0)',
        '4(2:3 5:1) 4(5:0) 4(4:3)',
        '4(0:0 5:0) 4(4:0) 4(3:2)',
      ],
    },
    {
      id: 's12-waltz-2', name: 'Minor Key Waltz: Am, Dm, G, Em',
      how: [
        'Bar 1 climbs C, D, E, F in one bar. Dm in bar 2 has its bass on the open D string.',
        'The phrase ends on a held B over the Em chord: B is the fifth of Em, so it sounds settled.',
      ],
      tab: [
        '4(1:0 4:1) 8(4:3) 8(5:0) 4(5:1)',
        '4(2:0 5:1) 4(5:0) 4(4:3)',
        '4(0:3 4:0) 4(4:3) 4(5:3)',
        '4(0:0 5:0) 2(4:0)',
      ],
    },
    {
      id: 's12-waltz-3', name: 'Minor Key Waltz: ending',
      how: [
        'F, G, Em arpeggios (A C F, then G B D, then G B E) then a last Am chord held for three beats.',
        'Let the last chord ring until it fades.',
      ],
      tab: [
        '4(2:3 3:2) 4(4:1) 4(5:1)',
        '4(0:3 3:0) 4(4:0) 4(4:3)',
        '4(0:0 3:0) 4(4:0) 4(5:0)',
        `2.(${SHAPES.Am.join(' ')})`,
      ],
    },
  ],
)

export const ITEMS_12: Item[] = [...DRILLS, ...HOME, ...WALTZ]
export const COLLECTIONS_12: Collection[] = [
  {
    key: PIECE, title: 'Home Keys', by: 'Woodshed course', stage: 12, tag: 'E standard, clean',
    note: 'Two original tunes built from the major scale and its relative minor: a melody in C with its chords, and a waltz in A minor.',
  },
]
