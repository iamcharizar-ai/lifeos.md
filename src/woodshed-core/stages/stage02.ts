// Stage 2: Single notes. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Frets 1 to 4 on the top three strings, note names, counting, and two traditional tunes (Ode to Joy, Amazing Grace).
// The old drills t-click and f-1234 are restaged to this stage in core/course.ts and are required here by id.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, drill, tabPart } from '../course-kit.ts'

const A = amp('cw', 3, 5, 4, 'Reverb: Room')

const fingers = [
  'One finger per fret: index on 1, middle on 2, ring on 3, pinky on 4. Press just behind the fret wire.',
  'Pick every note with a downstroke, one per click, and let each note ring until the next.',
  'In the last two bars you return to the open string between notes. Keep the other fingers hovering just above the string.',
]
const stringDrill = (id: string, name: string, str: number, req: string[], why: string, bars: number[][]): Item =>
  drill({
    id, name, lane: 'fret', fret: 2, mins: 4, req, start: 40, target: 80, amp: A, why, how: fingers,
    tab: bars.map((b) => b.map((f) => `4(${str}:${f})`).join(' ')),
  })

const drills: Item[] = [
  stringDrill('s02-b-string', 'Frets 1 to 4 on the B string', 4, [],
    'The B string comes first because B, C and D start so many tunes. Each of the top three strings gets the same four-fret shape.',
    [[1, 2, 3, 4], [4, 3, 2, 1], [0, 1, 0, 2], [0, 3, 0, 4]]),
  stringDrill('s02-g-string', 'Frets 1 to 4 on the G string', 3, ['s02-b-string'],
    'The same shape one string lower. The G string frets are a little further apart than the B string, so check your finger spacing.',
    [[1, 2, 3, 4], [4, 3, 2, 1], [1, 3, 2, 4], [0, 2, 0, 4]]),
  stringDrill('s02-high-e', 'Frets 1 to 4 on the high E string', 5, ['s02-g-string'],
    'The high E string carries most melodies. You met frets 1 to 4 here in stage 1; now they are quicker and you name them.',
    [[1, 2, 3, 4], [4, 3, 2, 1], [0, 1, 0, 3], [3, 2, 1, 0]]),
  drill({
    id: 's02-note-names', name: 'Name the notes: G to G', lane: 'fret', fret: 2, mins: 4, req: ['s02-b-string', 's02-high-e'], start: 40, target: 80, amp: A,
    why: 'Naming notes as you play ties the tab to the music. This line has no sharps or flats: just G A B C D E F G, up and back down.',
    how: [
      'Say each letter out loud with the pick: G, A, B, C, D, E, F, G. Then say them going down.',
      'Notice that B to C and E to F are only one fret apart. The other neighbours here have a fret between them.',
      'Where is each note? G and A on the G string, B C D on the B string, E F G on the high E string.',
    ],
    tab: ['4(3:0) 4(3:2) 4(4:0) 4(4:1)', '4(4:3) 4(5:0) 4(5:1) 4(5:3)', '4(5:3) 4(5:1) 4(5:0) 4(4:3)', '4(4:1) 4(4:0) 4(3:2) 4(3:0)'],
  }),
  drill({
    id: 's02-count-aloud', name: 'Count out loud: whole, half, quarter', lane: 'time', fret: 2, mins: 4, req: ['t-click'], start: 50, target: 80, amp: A,
    why: 'Playing in time starts with knowing where every beat is. Counting out loud ties your picking to the click and stops you rushing long notes.',
    how: [
      'Say 1 2 3 4 out loud with the click and play only where a note is written. A whole note lasts four counts: keep counting while it rings.',
      'A rest is a count with no note: say the number and play nothing.',
      'If you lose your place, stop, listen for the click, and rejoin on beat 1 of the next bar.',
    ],
    tab: ['1(4:0)', '2(4:0) 2(4:0)', '4(4:0) 4(4:0) 4(4:0) 4(4:0)', '2(4:0) 4(4:0) 4(4:0)', '4(4:0) r4 4(4:0) r4', '4(4:0) 4(4:0) 2(4:0)'],
  }),
  drill({
    id: 's02-three-count', name: 'Counting in three', lane: 'time', fret: 2, mins: 3, req: ['s02-count-aloud'], start: 50, target: 80, time: '3/4', amp: A,
    why: 'Amazing Grace and many old tunes are in three: ONE two three. Feel it as a gentle rocking before you meet it in a tune.',
    how: [
      'Count 1 2 3, 1 2 3 out loud, with the weight on 1. Play a note on every count in the first two bars.',
      'Bars three and four use a long note: a half note lasts two counts, a dotted half lasts all three.',
      'Tap your foot on every count. Do not rush the long notes.',
    ],
    tab: ['4(2:0) 4(4:0) 4(4:0)', '4(2:0) 4(4:0) 4(4:0)', '2(3:0) 4(4:0)', '2.(3:0)', '4(2:0) 4(4:0) 4(5:0)', '4(2:0) 2(4:0)'],
  }),
  drill({
    id: 's02-hop-strings', name: 'Hop across G, B and high E', lane: 'pick', fret: 2, mins: 4, req: ['s02-b-string', 's02-g-string'], start: 40, target: 80, amp: A,
    why: 'A tune rarely stays on one string. Moving the pick cleanly between neighbouring strings is the picking-hand half of playing a melody.',
    how: [
      'Pick every note with a downstroke and aim with your pick hand before you play: look at the string you are going to, not the one you leave.',
      'Let each note ring. If the previous note buzzes, lift the old finger right as the new note sounds.',
      'Say the note names as you play. The first bar is G, B, E, B.',
    ],
    tab: ['4(3:0) 4(4:0) 4(5:0) 4(4:0)', '4(3:2) 4(4:1) 4(5:0) 4(4:1)', '4(3:0) 4(4:3) 4(5:3) 4(4:3)', '4(5:3) 4(4:3) 4(3:2) 4(3:0)'],
  }),
]

// Ode to Joy (Beethoven), first position in C: E4 = 5:0, F4 = 5:1, G4 = 5:3, D4 = 4:3, C4 = 4:1, G3 = 3:0.
const odeA = ['4(5:0) 4(5:0) 4(5:1) 4(5:3)', '4(5:3) 4(5:1) 4(5:0) 4(4:3)', '4(4:1) 4(4:1) 4(4:3) 4(5:0)']
const ode = tabPart(
  {
    id: 's02-gate', name: 'Ode to Joy', fret: 2, collection: 's02-tunes', start: 50, target: 80,
    req: ['s02-b-string', 's02-high-e', 's02-note-names'],
    extraReq: ['t-click', 'f-1234', 's02-g-string', 's02-count-aloud', 's02-hop-strings'],
    amp: amp('cb', 3, 5, 4, 'Reverb: Room'),
    why: 'Beethoven\'s tune, in first position, one note at a time. When it is Solid, your fingers and your counting are ready for chords.',
  },
  [
    {
      id: 's02-ode-1', name: 'Ode to Joy: first line', how: [
        'Say the notes as you play: E E F G, G F E D, C C D E. The 4th bar is a long E, a quick D, then a held D.',
        'Use your index for C and F, your ring finger for D and G, and count out loud.',
      ],
      tab: [...odeA, '4.(5:0) 8(4:3) 2(4:3)'],
    },
    {
      id: 's02-ode-2', name: 'Ode to Joy: second line', how: [
        'The same three bars, then the ending changes: D, a quick C, then a held C.',
        'The second line sounds like an answer to the first. Make the last note a calm one.',
      ],
      tab: [...odeA, '4.(4:3) 8(4:1) 2(4:1)'],
    },
    {
      id: 's02-ode-3', name: 'Ode to Joy: the middle', how: [
        'D D E C, then D E F E C: the quick E to F in bars two and three are eighth notes, two to a click.',
        'The last bar drops to the open G string. Keep your hand relaxed and slow down if you stumble.',
      ],
      tab: ['4(4:3) 4(4:3) 4(5:0) 4(4:1)', '4(4:3) 8(5:0) 8(5:1) 4(5:0) 4(4:1)', '4(4:3) 8(5:0) 8(5:1) 4(5:0) 4(4:3)', '4(4:1) 4(4:3) 2(3:0)'],
    },
    {
      id: 's02-ode-4', name: 'Ode to Joy: home', how: [
        'The first line again, ending on a held C. Play it as if you were finishing a story.',
        'Aim for the same steady volume all the way through, with the click.',
      ],
      tab: [...odeA, '4.(4:3) 8(4:1) 2(4:1)'],
    },
  ],
)

// Amazing Grace (traditional, tune New Britain), key of G, one octave below written: D3 = 2:0, G3 = 3:0, B3 = 4:0, A3 = 3:2, E3 = 2:2, D4 = 4:3.
const grace = tabPart(
  {
    id: 's02-grace', name: 'Amazing Grace', fret: 2, collection: 's02-tunes', start: 50, target: 80, time: '3/4', req: ['s02-three-count', 's02-note-names'],
    amp: amp('cw', 3, 5, 5, 'Reverb: Plate'),
    why: 'A gentle tune in three, with a long high note near the end. It works on the open G, D and B strings and one finger on the 2nd fret.',
    how: [
      'Count 1 2 3 and play it from the first bar to the last. The first bar starts with two beats of rest.',
      'The long high D in the last line is held for five beats across a barline: keep your finger down.',
      'A mistake is not a reason to stop: keep your place and come back in.',
    ],
  },
  [
    {
      id: 's02-grace-1', name: 'Amazing Grace: line one', how: [
        'Bar one is two beats of rest, then the first note on beat 3. Count 1 2 then play.',
        'The notes are D, G, B, B, A, G, E, D. Use your middle finger for A and E on the 2nd fret.',
      ],
      tab: ['r2 4(2:0)', '2(3:0) 4(4:0)', '2(4:0) 4(3:2)', '2(3:0) 4(2:2)'],
    },
    {
      id: 's02-grace-2', name: 'Amazing Grace: line two', how: [
        'The last note of bar one is the first note of the next phrase: D, D, then up to G and B.',
        'Bar three has two eighth notes, A then B, leading up to the high D. Bar four is one held D.',
      ],
      tab: ['2(2:0) 4(2:0)', '2(3:0) 4(4:0)', '2(4:0) 8(3:2) 8(4:0)', '2.(4:3)'],
    },
    {
      id: 's02-grace-3', name: 'Amazing Grace: the high line', how: [
        'The high D is tied across the barline: it lasts five beats in all. Play it once and keep it ringing.',
        'Bar two plays the high D again, then B. After that the first shape returns: B, A, G, E.',
      ],
      tab: ['2(4:3~) 4(4:0)', '2(4:3) 4(4:0)', '2(4:0) 4(3:2)', '2(3:0) 4(2:2)'],
    },
    {
      id: 's02-grace-4', name: 'Amazing Grace: last line', how: [
        'D, D, G, B, B, A, then a long G to finish.',
        'Let the final note ring all three beats. Roll the guitar volume down to fade it if you like.',
      ],
      tab: ['2(2:0) 4(2:0)', '2(3:0) 4(4:0)', '2(4:0) 4(3:2)', '2.(3:0)'],
    },
  ],
)

export const ITEMS_02: Item[] = [...drills, ...ode, ...grace]

export const COLLECTIONS_02: Collection[] = [
  {
    key: 's02-tunes', title: 'First tunes', by: 'Traditional', stage: 2, tag: 'E standard',
    note: 'Ode to Joy and Amazing Grace, both played one note at a time on the top strings. Public-domain tunes, in time with the click.',
  },
]
