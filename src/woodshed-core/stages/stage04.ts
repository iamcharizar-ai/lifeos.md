// Stage 4: More chords. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// C, G, Dm, the seventh chords A7 D7 E7 G7 B7, one-minute changes, four-chord loops, and a tune with bass notes.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { SHAPES, amp, chord, drill, strum4, tabPart } from '../course-kit.ts'

type Name = keyof typeof SHAPES
/** one bar of one chord, strummed once per beat */
const bar = (c: Name) => strum4([...SHAPES[c]])
const bars = (...cs: Name[]) => cs.map(bar)
/** one bar of two chords, two beats each */
const half = (a: Name, b: Name) => `${chord('2', [...SHAPES[a]])} ${chord('2', [...SHAPES[b]])}`
const A = amp('cw', 3, 5, 5, 'Reverb: Room')

const drills: Item[] = [
  drill({
    id: 's04-c', name: 'C: the stretched shape', lane: 'rhythm', fret: 4, mins: 4, start: 40, target: 80, amp: A,
    why: 'C is the first chord that spreads across three frets. It is a stretch at first, and it appears in nearly every song book.',
    how: [
      'Ring finger on the A string, 3rd fret. Middle finger on the D string, 2nd fret. Index finger on the B string, 1st fret.',
      'Strum from the A string down. The low E string is left out. Keep the G string and the high E string open.',
      'Check each string one at a time. The index finger often touches the high E string: tip it up on its fingertip.',
    ],
    tab: bars('C', 'C', 'C', 'C'),
  }),
  drill({
    id: 's04-g', name: 'G: the big open chord', lane: 'rhythm', fret: 4, mins: 4, req: ['s04-c'], start: 40, target: 80, amp: A,
    why: 'G is the fullest open chord: all six strings ring. It also has the widest reach, from the low E string to the high E string.',
    how: [
      'Index on the A string, 2nd fret. Middle on the low E string, 3rd fret. Ring on the high E string, 3rd fret.',
      'Strum all six strings. The three open strings in the middle (D, G, B) must ring clearly between your fingers.',
      'If your hand tires, stop and shake it out. This chord gets easier every week.',
    ],
    tab: bars('G', 'G', 'G', 'G'),
  }),
  drill({
    id: 's04-dm', name: 'Dm: the sad one', lane: 'rhythm', fret: 4, mins: 3, req: ['s04-c'], start: 40, target: 80, amp: A,
    why: 'Dm is D with one finger moved a fret, and it sounds sad and serious. Pairing it with D shows how the minor chords get their sound.',
    how: [
      'Index on the high E string, 1st fret. Middle on the G string, 2nd fret. Ring on the B string, 3rd fret.',
      'Strum from the D string down, leaving out the two lowest strings, one downstroke per click.',
      'Play a bar of D from stage 3 and a bar of Dm, and hear how one finger changes the mood.',
    ],
    tab: bars('Dm', 'Dm', 'D', 'Dm'),
  }),
  drill({
    id: 's04-sevenths-ade', name: 'A7, D7 and E7', lane: 'rhythm', fret: 4, mins: 5, start: 40, target: 70, amp: A,
    why: 'Seventh chords add a restless, bluesy colour. A7 and E7 are easy: you take a finger away from chords you already know.',
    how: [
      'A7 is A with the G string finger lifted: only your index and ring finger stay down, on the D and B strings. Now the G string rings open.',
      'E7 is E with the D string finger lifted: only the A string and G string fingers stay down. D7 is a new flat shape: index on the B string 1st fret, middle on the G string 2nd fret, ring on the high E string 2nd fret.',
      'The tab plays each plain chord, then its seventh. Listen for the way the seventh wants to move.',
    ],
    tab: bars('A', 'A7', 'D', 'D7', 'E', 'E7'),
  }),
  drill({
    id: 's04-sevenths-gb', name: 'G7 and B7: the pull home', lane: 'rhythm', fret: 4, mins: 5, req: ['s04-g', 's04-c'], start: 40, target: 70, amp: A,
    why: 'G7 and B7 both want to resolve: G7 pulls toward C, and B7 pulls toward Em. Playing them in pairs lets you hear that pull.',
    how: [
      'G7 is G with your ring finger moved from the high E string, 3rd fret, to the 1st fret. Then play C.',
      'B7: index on the D string 1st fret, middle on the A string 2nd fret, ring on the G string 2nd fret, pinky on the high E string 2nd fret. Strum from the A string. Then play Em.',
      'Listen for the relief when each seventh chord arrives home. That relief is the sound of a seventh chord resolving.',
    ],
    tab: bars('G7', 'C', 'G7', 'C', 'B7', 'Em', 'B7', 'Em'),
  }),
  drill({
    id: 's04-minute-changes', name: 'One-minute changes: C, G, Am', lane: 'rhythm', fret: 4, mins: 5, req: ['s04-c', 's04-g'], start: 40, target: 70, amp: A,
    why: 'A one-minute change drill is the classic way to build fast, clean chord changes. You change every two beats and count your clean ones.',
    how: [
      'Loop the tab for one minute. Each bar has two chords, two beats each, so the change comes round fast.',
      'Count only the changes where every string rings. Write the count down and try to beat it tomorrow.',
      'If the count falls, slow the click. A clean change is worth more than a quick one.',
    ],
    tab: [half('C', 'G'), half('C', 'G'), half('Am', 'C'), half('Am', 'C')],
  }),
  drill({
    id: 's04-loop-emamdg', name: 'Loop: Em, Am, D, G', lane: 'rhythm', fret: 4, mins: 5, req: ['s04-g'], start: 40, target: 80, amp: A,
    why: 'Em, Am, D and G is one of the most used four-chord loops in music. It is a good first loop because you already know three of them.',
    how: [
      'One chord per bar, one downstroke per click. Play the four bars round and round without stopping.',
      'Look ahead to the next chord on the last beat of the bar. The hardest change is D to G: practise it alone if needed.',
      'Aim to play the whole loop twice through without stopping, even if a chord is not clean.',
    ],
    tab: [...bars('Em', 'Am', 'D', 'G'), ...bars('Em', 'Am', 'D', 'G')],
  }),
  drill({
    id: 's04-loop-cgamem', name: 'Loop: C, G, Am, Em', lane: 'rhythm', fret: 4, mins: 5, req: ['s04-c', 's04-g', 's04-loop-emamdg'], start: 40, target: 80, amp: A,
    why: 'A second loop, with C and G in place of D. These chords are the base of hundreds of pop and folk songs.',
    how: [
      'Play C, G, Am, Em, one bar each, and keep the strumming steady across the changes.',
      'C to G is the big move: look for the shared fingers between Am and C, and between Em and Am, to save effort.',
      'Play the loop round again and again. When it is smooth, try it at the next click up.',
    ],
    tab: [...bars('C', 'G', 'Am', 'Em'), ...bars('C', 'G', 'Am', 'Em')],
  }),
]

const road = tabPart(
  {
    id: 's04-gate', name: 'Four-chord road', fret: 4, collection: 's04-more-chords', start: 40, target: 80,
    req: ['s04-loop-emamdg', 's04-loop-cgamem'],
    extraReq: ['s04-c', 's04-g', 's04-dm', 's04-sevenths-ade', 's04-sevenths-gb', 's04-minute-changes'],
    amp: amp('cw', 3, 5, 4, 'Reverb: Room'),
    why: 'A piece built from two four-chord loops, with a seventh chord near the end. When it is Solid, you can play the chords of many songs.',
  },
  [
    {
      id: 's04-road-1', name: 'Four-chord road: loop one', how: [
        'Em, Am, D, G: one chord per bar, one downstroke per click.',
        'Land every change on beat 1. If you miss it, keep strumming and catch the chord on the next beat.',
      ],
      tab: bars('Em', 'Am', 'D', 'G'),
    },
    {
      id: 's04-road-2', name: 'Four-chord road: loop one, bluesier', how: [
        'The same loop with D7 instead of D. Hear how the seventh makes the way to G more restless.',
        'D7 is a flat shape: the fingers sit side by side on the top three strings.',
      ],
      tab: bars('Em', 'Am', 'D7', 'G'),
    },
    {
      id: 's04-road-3', name: 'Four-chord road: loop two', how: [
        'C, G, Am, Em. Look for the finger moves that are small: Am to Em is only two fingers.',
        'Keep the strum even. Do not rush the change to get back on the beat.',
      ],
      tab: bars('C', 'G', 'Am', 'Em'),
    },
    {
      id: 's04-road-4', name: 'Four-chord road: coming home', how: [
        'C, Am, D7, G: the loop you know, ending on the chord that feels like home.',
        'Let the last G ring until it is gone.',
      ],
      tab: bars('C', 'Am', 'D7', 'G'),
    },
  ],
)

// Amazing Grace again (see stage 2), with a bass note under the long melody notes: G2 = 0:3, C3 = 1:3, G3 = 3:0, D3 = 2:0, B3 = 4:0, A3 = 3:2, E3 = 2:2, D4 = 4:3.
const dyad = (bass: string, tune: string, dur = '2') => chord(dur, [bass, tune])
const G2 = '0:3'
const C3 = '1:3'
const grace = tabPart(
  {
    id: 's04-grace-chords', name: 'Amazing Grace: tune and bass', fret: 4, collection: 's04-more-chords', start: 50, target: 76, time: '3/4',
    req: ['s02-grace', 's04-g', 's04-c'],
    amp: amp('cw', 3, 5, 5, 'Reverb: Plate'),
    why: 'The tune from stage 2, now with a bass note from G and C chords under the long notes. It is your first taste of playing a melody and its chords together.',
    how: [
      'Hold the chord shape from the chord drills while you play the tune over it. The bass note and the tune start together on beat 1.',
      'Play it from the first bar to the last without stopping, with the click.',
      'A mistake is not a reason to stop: keep your place and come back in.',
    ],
  },
  [
    {
      id: 's04-grace-1', name: 'Amazing Grace, bass: line one', how: [
        'Bar two is the G chord: play G on the low E string, 3rd fret, together with the G string. Then play B alone.',
        'Bar four is the C chord: the bass note is the A string, 3rd fret, with the open G string on top.',
      ],
      tab: ['r2 4(2:0)', `${dyad(G2, '3:0')} 4(4:0)`, `${dyad(G2, '4:0')} 4(3:2)`, `${dyad(C3, '3:0')} 4(2:2)`],
    },
    {
      id: 's04-grace-2', name: 'Amazing Grace, bass: line two', how: [
        'D, D, G, B, then bar three: B, A, B with the G bass underneath.',
        'The last bar is a high D on the B string, 3rd fret, with the low G bass. Hold it for three beats.',
      ],
      tab: [`${dyad(G2, '2:0')} 4(2:0)`, `${dyad(G2, '3:0')} 4(4:0)`, `${dyad(G2, '4:0')} 8(3:2) 8(4:0)`, dyad(G2, '4:3', '2.')],
    },
    {
      id: 's04-grace-3', name: 'Amazing Grace, bass: the high line', how: [
        'The high D is tied across the barline. Play it once and let it ring.',
        'Then B, A, G, E again, with the C chord bass on the last bar.',
      ],
      tab: ['2(4:3~) 4(4:0)', `${dyad(G2, '4:3')} 4(4:0)`, `${dyad(G2, '4:0')} 4(3:2)`, `${dyad(C3, '3:0')} 4(2:2)`],
    },
    {
      id: 's04-grace-4', name: 'Amazing Grace, bass: last line', how: [
        'D, D, G, B, B, A, then a long G with the low G bass underneath it.',
        'Let the last chord ring until it fades, and relax your hand.',
      ],
      tab: [`${dyad(G2, '2:0')} 4(2:0)`, `${dyad(G2, '3:0')} 4(4:0)`, `${dyad(G2, '4:0')} 4(3:2)`, dyad(G2, '3:0', '2.')],
    },
  ],
)

export const ITEMS_04: Item[] = [...drills, ...road, ...grace]

export const COLLECTIONS_04: Collection[] = [
  {
    key: 's04-more-chords', title: 'More chords', by: 'Woodshed course (original) and traditional', stage: 4, tag: 'E standard',
    note: 'A four-chord progression piece, and Amazing Grace again with bass notes under the tune.',
  },
]
