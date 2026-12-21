// Stage 7: Blues. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Restaged old drills that this stage builds on: v-slide, v-hammer.
// Swing is written as a quarter-note triplet followed by an eighth-note triplet: 4t + 8t fills one beat (long, short).
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, rep, tabPart } from '../course-kit.ts'

const COL = 's07-blues'

// power-chord pairs (root and fifth) for the twelve-bar form in E: I = E, IV = A, V = B
const E5 = ['0:0', '1:2']
const A5 = ['1:0', '2:2']
const B5 = ['1:2', '2:4']
// the sixth above the root, played on the same string as the fifth (two frets up)
const E6 = ['0:0', '1:4']
const A6 = ['1:0', '2:4']
const B6 = ['1:2', '2:6']
// seventh-chord shells: root, flat seventh, third. Pick only these strings.
const E7S = ['0:0', '2:0', '3:1']
const A7S = ['1:0', '3:0', '4:2']
const B7S = ['1:2', '2:1', '3:2']

/** one swung beat: long note, then short note */
const sw = (long: string, short: string) => `4t(${long}) 8t(${short})`
const p = (n: string[]) => n.join(' ')
/** the shuffle: root + fifth (long), root + sixth (short), four beats in a bar */
const shuffle = (five: string[], six: string[]) => rep(sw(p(five), p(six)), 4)
/** boogie bar: root on the long note, then fifth, sixth, flat seventh, sixth on the short ones */
const boogie = (root: string, fifth: string, sixth: string, flat7: string) =>
  `${sw(root, fifth)} ${sw(root, sixth)} ${sw(root, flat7)} ${sw(root, sixth)}`
const boogieE = boogie('0:0', '1:2', '1:4', '1:5')
const boogieA = boogie('1:0', '2:2', '2:4', '2:5')
const boogieD = boogie('2:0', '3:2', '3:4', '3:5')
/** bar 12 of the form in E: a walk down E, D, C-sharp, B into the V chord */
const walkDown = `${sw('2:2', '2:0')} ${sw('1:4', '1:2')} ${chord('2', B5)}`
const q = (c: string[]) => chord('4', c)

const SHUFFLE = amp('cr', 3, 5, 4, 'Reverb: Spring')
const BOOGIE = amp('cb', 6, 5, 4, 'Reverb: Spring')

export const ITEMS_07: Item[] = [
  drill({
    id: 's07-shuffle', name: 'The shuffle: long, short, long, short', lane: 'time', fret: 7, mins: 4, start: 50, target: 100,
    why: 'Blues eighths are not even: the first is long and the second short, like a skipping step. Written here as a triplet, it is the sound of every shuffle.',
    how: [
      'Say "1-uh 2-uh 3-uh 4-uh". The click lands on the numbers, the "uh" is the short note two-thirds of the way through the beat.',
      'Palm-mute the open low E and pick down on the long note, up on the short one.',
      'Bar two accents the long notes. Bar three repeats on the A string. Bar four ends on a held E.',
    ],
    tab: [
      rep(sw('0:0pm', '0:0pm'), 4),
      rep(sw('0:0', '0:0pm'), 4),
      rep(sw('1:0pm', '1:0pm'), 4),
      `${rep(sw('0:0pm', '0:0pm'), 3)} ${chord('4', ['0:0'])}`,
    ],
    amp: SHUFFLE,
  }),
  drill({
    id: 's07-shuffle-56', name: 'Shuffle on the fifth and the sixth', lane: 'rhythm', fret: 7, req: ['s07-shuffle', 's05-power-quarters'], mins: 5, start: 50, target: 100,
    why: 'The shuffle riff under thousands of blues songs: root and fifth, then root and sixth, in every beat. The sixth is just the fifth moved up two frets.',
    how: [
      'Fifth and sixth are on the same string. Index or ring finger on the fifth, then a finger two frets higher on the sixth.',
      'Open E: fifth on the A string 2nd fret, sixth on fret 4. For A, the same shapes sit on the D string; for B, they sit two frets up.',
      'Keep a loose wrist and let the pick skip across the string pair. Start slow so the long-short feel is steady.',
    ],
    tab: [
      shuffle(E5, E6),
      shuffle(E5, E6),
      shuffle(A5, A6),
      shuffle(B5, B6),
    ],
    amp: SHUFFLE,
  }),
  drill({
    id: 's07-boogie', name: 'Boogie bass line', lane: 'rhythm', fret: 7, req: ['s07-shuffle', 's06-low-e'], mins: 5, start: 50, target: 96,
    why: 'A single-note boogie line: the root on the long beat, the other notes bouncing above it. It walks the same pattern up each string with the same fingers.',
    how: [
      'The root is the open string. The upper notes are two, four and five frets up on the next string up: index, ring, pinky.',
      'Alternate pick, down on the root and up on the climber. Palm-mute lightly so the line is tight.',
      'Bar three moves the pattern up one string for the A chord. Bar four is back on E. Same shape, same fingers.',
    ],
    tab: [
      boogieE,
      boogieE,
      boogieA,
      boogieE,
    ],
    amp: BOOGIE,
  }),
  drill({
    id: 's07-form', name: 'Learn the twelve bars', lane: 'time', fret: 7, req: ['s07-shuffle', 's07-shuffle-56'], mins: 5, start: 50, target: 90,
    why: 'Twelve bars is the blues. Chord one for four bars, chord four for two, back to one for two, then five, four, one, five. Learn the order before the rhythm.',
    how: [
      'Count each bar "1 2 3 4" out loud and change on the next 1. Say the chord names as you go: E, E, E, E, A, A, E, E, B, A, E, B.',
      'Whole notes first, so you can focus on the change. Everything else in this stage is played over this form.',
      'If you lose your place, stop and start again from bar 1. This is the one thing you must know without looking.',
    ],
    tab: [
      ...[E5, E5, E5, E5, A5, A5, E5, E5, B5, A5, E5, B5].map((c) => chord('1', c)),
    ],
    amp: SHUFFLE,
  }),
  drill({
    id: 's07-shells', name: 'Seventh shells: E7, A7 and B7', lane: 'fret', fret: 7, req: ['s07-form'], mins: 5, start: 50, target: 90,
    why: 'Blues chords are sevenths. These three-note shells, root, seventh and third, give the sound without the clutter of a full chord.',
    how: [
      'E7: open low E, open D, G string 1st fret. A7: open A, open G, B string 2nd fret. B7: A string 2nd, D string 1st, G string 2nd.',
      'Play only those three strings. Skip the one in between by aiming the pick; stray strings muddy the sound.',
      'Bar four plays the whole form shape in quarter notes: E7, A7, E7, B7.',
    ],
    tab: [
      rep(q(E7S), 4),
      rep(q(A7S), 4),
      rep(q(B7S), 4),
      `${q(E7S)} ${q(A7S)} ${q(E7S)} ${q(B7S)}`,
    ],
    amp: amp('cr', 3, 5, 4),
  }),
  drill({
    id: 's07-hammer-56', name: 'Hammer the fifth up to the sixth', lane: 'voice', fret: 7, req: ['s07-shuffle-56', 'v-hammer'], mins: 4, start: 50, target: 90,
    why: 'The sixth does not have to be picked. A hammer-on, and its pull-off back, puts the shuffle in the fretting hand and keeps the picking hand loose.',
    how: [
      'Pick the root and fifth together, then hammer the finger two frets higher onto the string. The root keeps ringing.',
      'Bar three pulls the sixth back to the fifth: flick the finger down as it leaves.',
      'Bar four mixes both. Every swung beat is one pick stroke and one hammer or pull.',
    ],
    tab: [
      rep(`4t(0:0 1:2h) 8t(1:4)`, 4),
      rep(`4t(1:0 2:2h) 8t(2:4)`, 4),
      rep(`4t(0:0 1:4h) 8t(1:2)`, 4),
      `${rep(`4t(0:0 1:2h) 8t(1:4)`, 2)} ${rep(`4t(0:0 1:4h) 8t(1:2)`, 2)}`,
    ],
    amp: SHUFFLE,
  }),
  drill({
    id: 's07-slide-chords', name: 'Slide into the chord', lane: 'voice', fret: 7, req: ['s07-form', 'v-slide'], mins: 4, start: 50, target: 90,
    why: 'Blues players slide the same shape up the neck to reach the next chord. Sliding is how the IV and V chords arrive with their own bite.',
    how: [
      'The two-string shape does not change. Slide the whole hand, and stop right on the fret: A5 is the 5th fret, B5 the 7th.',
      'Bar one slides in from two frets below. Bar two slides back down. Bar three is one note on the low E.',
      'Bar four slides into B5 twice. Keep your fingers pressed through the slide so the notes do not drop.',
    ],
    tab: [
      `g(0:3/ 1:5/) 4(0:5 1:7) 4(0:5 1:7) g(0:5/ 1:7/) 4(0:7 1:9) 4(0:7 1:9)`,
      `4(0:7/ 1:9/) 4(0:5 1:7) 2(0:5 1:7)`,
      `4(0:5/) 4(0:7) 4(0:7/) 4(0:9)`,
      `g(0:5/ 1:7/) 4(0:7 1:9) r4 g(0:5/ 1:7/) 4(0:7 1:9) r4`,
    ],
    amp: SHUFFLE,
  }),
  drill({
    id: 's07-turnaround', name: 'The turnaround: last four bars', lane: 'rhythm', fret: 7, req: ['s07-boogie', 's07-shuffle-56'], mins: 5, start: 50, target: 90,
    why: 'Bars 9 to 12 are where the blues builds and resolves. The walk down to B at the end is how the form spins back to the start.',
    how: [
      'Bar one plays B, bar two A. Bar three is the boogie line on E, and bar four is a walk E, D, C-sharp, B into a B5 chord.',
      'The walk starts on the D string (2nd fret, then open) and finishes on the A string (4th fret, then 2nd). Each step is a swung pair.',
      'End by letting the B5 ring for two beats. Then start the form again at bar 1.',
    ],
    tab: [
      shuffle(B5, B6),
      shuffle(A5, A6),
      boogieE,
      walkDown,
    ],
    amp: SHUFFLE,
  }),
  ...tabPart(
    {
      id: 's07-gate', name: 'Twelve Bars in E', fret: 7, collection: COL, start: 56, target: 96, req: ['s07-shuffle-56', 's07-form'],
      extraReq: ['s07-boogie', 's07-hammer-56', 's07-turnaround'],
      why: 'A traditional twelve-bar blues in E, written out bar by bar: shuffle, hammer-ons, a boogie line and the turnaround. Play it over and over without losing the beat.',
      gear: 'Crunch with the gain low, or Clean Bright pushed. Middle and neck pickup together (position 4).',
      amp: amp('cr', 3, 5, 4, 'Reverb: Spring'),
    },
    [
      {
        id: 's07-gate-1', name: 'Twelve Bars in E: bars 1 to 4',
        how: [
          'Four bars on E. Shuffle on the fifth and sixth, then a boogie line, then the hammer version.',
          'The long notes are on the click, the short notes land two-thirds of the way through each beat.',
        ],
        tab: [shuffle(E5, E6), shuffle(E5, E6), boogieE, rep('4t(0:0 1:2h) 8t(1:4)', 4)],
      },
      {
        id: 's07-gate-2', name: 'Twelve Bars in E: bars 5 to 8',
        how: [
          'Two bars on A, back to E for two. The A shuffle sits on the same two shapes, one string up.',
          'Change on beat 1, and keep the swing going through the change.',
        ],
        tab: [shuffle(A5, A6), shuffle(A5, A6), shuffle(E5, E6), boogieE],
      },
      {
        id: 's07-gate-3', name: 'Twelve Bars in E: bars 9 to 12',
        how: [
          'B for one bar, A, then E with the boogie line, then the walk down into the B5.',
          'Hold the final B5 chord for two beats. Its job is to send you back to bar 1.',
        ],
        tab: [shuffle(B5, B6), shuffle(A5, A6), boogieE, walkDown],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's07-boogie-a', name: 'Little Boogie in A', fret: 7, collection: COL, start: 56, target: 96, req: ['s07-boogie', 's07-form'],
      extraReq: ['s07-slide-chords', 's07-gate'],
      why: 'The same twelve bars in the key of A, as a single-note boogie line. It sits on open strings, so your fingers only have to find three small shapes.',
      gear: 'Clean Bright with the gain pushed a little, neck pickup position. The notes ring clear.',
      amp: amp('cb', 6, 5, 4, 'Reverb: Spring'),
    },
    [
      {
        id: 's07-boogie-a-1', name: 'Little Boogie in A: bars 1 to 4',
        how: [
          'Four bars of the A boogie. Root on the open A, the climber on the D string: index on fret 2, ring on 4, pinky on 5.',
          'In bar four the line stops on an A5 chord. Let it ring for two beats.',
        ],
        tab: [
          boogieA,
          boogieA,
          boogieA,
          `${sw('1:0', '2:2')} ${sw('1:0', '2:4')} ${chord('2', ['1:0', '2:2'])}`,
        ],
      },
      {
        id: 's07-boogie-a-2', name: 'Little Boogie in A: bars 5 to 8',
        how: [
          'Two bars of D, then two of A. D is the same shape one string up, with the open D as its root.',
          'In bar eight a quick slide on the D string, from the 1st fret into the 2nd, adds a blues bite.',
        ],
        tab: [
          boogieD,
          boogieD,
          boogieA,
          `${sw('1:0', '2:2')} ${sw('1:0', '2:4')} 4t(1:0) g(2:1/) 8t(2:2) ${sw('1:0', '2:4')}`,
        ],
      },
      {
        id: 's07-boogie-a-3', name: 'Little Boogie in A: bars 9 to 12',
        how: [
          'E, then D, then A, with the same shape. The last bar walks A, G, F-sharp, E and lands on E5.',
          'Let the final E5 ring and count two beats before looping.',
        ],
        tab: [
          boogieE,
          boogieD,
          boogieA,
          `${sw('3:2', '3:0')} ${sw('2:4', '2:2')} ${chord('2', E5)}`,
        ],
      },
    ],
  ),
]

export const COLLECTIONS_07: Collection[] = [
  { key: COL, title: 'Blues pieces', by: 'Traditional form', stage: 7, tag: 'E standard', note: 'Two twelve-bar blues written out bar by bar, one in E and one in A. The chord order is traditional; the lines are original.' },
]
