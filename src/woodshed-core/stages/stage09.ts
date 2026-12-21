// Stage 9: Barre chords. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Every chord below is written as the frets of its shape (string:fret, string 0 = low E) and checked against
// its name by a throwaway script: F = 1 3 3 2 1 1, B = x 2 4 4 4 2, and so on.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, tabPart } from '../course-kit.ts'

const s = (str: number, fret: number) => `${str}:${fret}`

// movable shapes: n is the fret of the barre
/** E-shape major: root on the low E string */
const eMaj = (n: number) => [s(0, n), s(1, n + 2), s(2, n + 2), s(3, n + 1), s(4, n), s(5, n)]
/** E-shape minor: the middle finger lifts */
const eMin = (n: number) => [s(0, n), s(1, n + 2), s(2, n + 2), s(3, n), s(4, n), s(5, n)]
/** A-shape major: root on the A string, five strings */
const aMaj = (n: number) => [s(1, n), s(2, n + 2), s(3, n + 2), s(4, n + 2), s(5, n)]
/** A-shape minor */
const aMin = (n: number) => [s(1, n), s(2, n + 2), s(3, n + 2), s(4, n + 1), s(5, n)]
/** A-shape suspended fourth: the B-string note moves up one fret */
const aSus4 = (n: number) => [s(1, n), s(2, n + 2), s(3, n + 2), s(4, n + 3), s(5, n)]
/** every string at one fret: the barre alone */
const bare = (n: number) => [0, 1, 2, 3, 4, 5].map((x) => s(x, n))
/** root, fifth, octave on the low E string / on the A string */
const pE = (n: number) => [s(0, n), s(1, n + 2), s(2, n + 2)]
const pA = (n: number) => [s(1, n), s(2, n + 2), s(3, n + 2)]

const F_MINI = [s(2, 3), s(3, 2), s(4, 1), s(5, 1)]
const A_OPEN = ['1:0', '2:2', '3:2', '4:2', '5:0']
const A_SUS4 = ['1:0', '2:2', '3:2', '4:3', '5:0']
const A_SUS2 = ['1:0', '2:2', '3:2', '4:0', '5:0']
const D_OPEN = ['2:0', '3:2', '4:3', '5:2']
const D_SUS4 = ['2:0', '3:2', '4:3', '5:3']
const D_SUS2 = ['2:0', '3:2', '4:3', '5:0']
const E_OPEN = ['0:0', '1:2', '2:2', '3:1', '4:0', '5:0']
const E_SUS4 = ['0:0', '1:2', '2:2', '3:2', '4:0', '5:0']

/** a bar of one chord, four strums */
const q4 = (x: string[]) => [1, 2, 3, 4].map(() => chord('4', x)).join(' ')
/** the long-short bar: three counts then one more, then two single beats */
const LS = (x: string[]) => `${chord('4.', x)} ${chord('8', x)} ${chord('4', x)} ${chord('4', x)}`
/** two chords, two beats each */
const h2 = (a: string[], b: string[]) => `${chord('2', a)} ${chord('2', b)}`
/** one whole-note chord */
const w1 = (x: string[]) => chord('1', x)
/** eight notes one after another, in the order given */
const run8 = (notes: string[]) => notes.map((n) => `8(${n})`).join(' ')

const CB = amp('cb', 3, 5, 4, 'Reverb: Spring')
const CRUNCH = amp('cr', 4, 4, 2)

const KEY = [
  's09-barre-grip', 's09-f-clean', 's09-e-shape', 's09-a-shape', 's09-minor-barres', 's09-barre-changes',
]

const DRILLS: Item[] = [
  drill({
    id: 's09-barre-grip', name: 'The barre: index finger across the neck', lane: 'fret', fret: 9, mins: 4, start: 50, target: 80,
    amp: CB,
    why: 'A barre is one finger holding down several strings at once. Learn it high on the neck, where the strings are looser and the frets are closer.',
    how: [
      'Lay your index flat across all six strings at the 5th fret, close behind the fret wire. Roll it slightly onto its bony side edge.',
      'Thumb behind the neck, about opposite your middle finger. Squeeze with the whole hand, not just the thumb.',
      'Pick each string alone in bar 2. A buzz or dead note means a gap under the finger: shift it a few millimetres and try again.',
      'Bars 3 and 4 move down to the 3rd and 1st frets, where the strings are tighter. Rest if your hand tires; short, fresh sessions work best.',
    ],
    tab: [
      [1, 2, 3, 4].map(() => chord('4', bare(5))).join(' '),
      run8([...[0, 1, 2, 3, 4, 5].map((x) => s(x, 5)), s(4, 5), s(3, 5)]),
      run8([...[0, 1, 2, 3, 4, 5].map((x) => s(x, 3)), s(4, 3), s(3, 3)]),
      run8([...[0, 1, 2, 3, 4, 5].map((x) => s(x, 1)), s(4, 1), s(3, 1)]),
    ],
  }),
  drill({
    id: 's09-f-clean', name: 'A clean F chord', lane: 'fret', fret: 9, mins: 5, start: 50, target: 90, req: ['s09-barre-grip'],
    amp: CB,
    why: 'F is the first chord that needs a real barre. Build it in two steps: the four-string F first, then all six strings.',
    how: [
      'Bar 1, four strings: index flat across the B and high e strings at fret 1, middle on G string fret 2, ring on D string fret 3.',
      'Bar 3, full F: index across all six strings at fret 1, middle on G string fret 2, ring on A string fret 3, pinky on D string fret 3.',
      'In bar 2 pick each string and fix any dead one. In bar 4 relax the squeeze on each rest without lifting off, then squeeze again for the next hit.',
    ],
    tab: [
      q4(F_MINI),
      run8(['0:1', '1:3', '2:3', '3:2', '4:1', '5:1', '4:1', '3:2']),
      q4(eMaj(1)),
      `${chord('4', eMaj(1))} r4 ${chord('4', eMaj(1))} r4`,
    ],
  }),
  drill({
    id: 's09-e-shape', name: 'E-shape barres up the neck', lane: 'rhythm', fret: 9, mins: 5, start: 50, target: 80, req: ['s09-f-clean'],
    amp: CB,
    why: 'F is the open E chord moved up one fret with your index finger standing in for the nut. Slide the same shape anywhere and it is a new chord.',
    how: [
      'The chord takes its name from the low E string note under your index: fret 1 is F, 3 is G, 5 is A, 7 is B, 8 is C, 10 is D.',
      'Move the whole hand as one block. Ease the squeeze during the slide but keep the fingers touching the strings.',
      'Say the chord names as you play. Bar 3 jumps from fret 8 to fret 10: look at the target before you leave.',
    ],
    tab: [h2(eMaj(1), eMaj(3)), h2(eMaj(5), eMaj(3)), h2(eMaj(8), eMaj(10)), w1(eMaj(1))],
  }),
  drill({
    id: 's09-a-shape', name: 'A-shape barres: B, C, D', lane: 'fret', fret: 9, mins: 5, start: 50, target: 80, req: ['s09-e-shape'],
    amp: CB,
    why: 'The open A chord moved up the neck gives you a second family of barre chords, with the root on the A string.',
    how: [
      'Index across the five strings from A to high e. Skip the low E string: start your strum on the A string.',
      'The other three fingers sit at the same fret, two frets up. Flatten your ring finger across D, G and B if you can; or use middle, ring and pinky.',
      'Root names on the A string: fret 2 is B, 3 is C, 5 is D, 7 is E, 8 is F.',
    ],
    tab: [h2(aMaj(2), aMaj(3)), h2(aMaj(5), aMaj(3)), h2(aMaj(7), aMaj(8)), w1(aMaj(2))],
  }),
  drill({
    id: 's09-minor-barres', name: 'Minor barre chords', lane: 'fret', fret: 9, mins: 5, start: 50, target: 80, req: ['s09-a-shape'],
    amp: CB,
    why: 'Every major barre has a minor twin one finger away. With both, any root and either mood is one shape from where you are.',
    how: [
      'E-shape minor: lift the middle finger from the G string; the barre now covers it. Gm is at fret 3, Am at fret 5.',
      'A-shape minor: the B-string note drops one fret, so it sits under the middle finger instead. Bm is at fret 2, Dm at fret 5.',
      'Play the major and then the minor of the same root, and listen to the one-note difference.',
    ],
    tab: [h2(eMin(3), aMin(2)), h2(eMin(5), aMin(5)), h2(eMin(2), aMin(2)), h2(aMin(3), eMin(3))],
  }),
  drill({
    id: 's09-power-move', name: 'Barre chords, minus the third', lane: 'rhythm', fret: 9, mins: 4, start: 56, target: 100, req: ['s09-e-shape', 'r-power'],
    amp: CRUNCH,
    why: 'A power chord is the bottom three strings of a barre chord. Swap between the two root strings and a chunky riff opens up.',
    how: [
      'Root, fifth and octave: index on the root, ring and pinky two frets up on the next two strings. Only play those three strings.',
      'Bar 1 is on the low E string, bar 2 on the A string. Same shape, only the root string changes. Bar 3 is the A string again, two frets up.',
      'Palm mute bars 1 to 3 for a tight chug, and let bar 4 ring.',
    ],
    tab: [
      Array(8).fill(chord('8', pE(3), 'pm')).join(' '),
      Array(8).fill(chord('8', pA(3), 'pm')).join(' '),
      Array(8).fill(chord('8', pA(5), 'pm')).join(' '),
      `${chord('4', pE(3))} ${chord('4', pA(3))} ${chord('4', pA(5))} ${chord('4', pA(3))}`,
    ],
  }),
  drill({
    id: 's09-sus', name: 'Sus2 and sus4 chords', lane: 'rhythm', fret: 9, mins: 4, start: 60, target: 100, req: ['s09-a-shape'],
    amp: CB,
    why: 'A suspended chord swaps the third for a neighbour note, so it hangs and wants to resolve. Moving one finger and back is a classic way to decorate a chord.',
    how: [
      'Asus4: from A, move the finger on the B string from fret 2 to fret 3. Asus2: lift that finger off. Dsus4: high e string fret 2 to 3. Dsus2: high e string open.',
      'The change is one finger. Keep the others where they are and keep the strumming steady.',
      'Bar 4 is the same trick barred: Bsus4 is the B barre with your pinky reaching fret 5 on the B string.',
    ],
    tab: [
      [A_OPEN, A_OPEN, A_SUS4, A_SUS2].map((x) => chord('4', x)).join(' '),
      [D_OPEN, D_SUS4, D_OPEN, D_SUS2].map((x) => chord('4', x)).join(' '),
      [E_OPEN, E_OPEN, E_SUS4, E_OPEN].map((x) => chord('4', x)).join(' '),
      [aMaj(2), aSus4(2), aMaj(2)].map((x, i) => chord(i === 2 ? '2' : '4', x)).join(' '),
    ],
  }),
  drill({
    id: 's09-barre-changes', name: 'Changing between barre chords', lane: 'time', fret: 9, mins: 5, start: 50, target: 80, req: ['s09-minor-barres'],
    amp: CB,
    why: 'F, Bb and C are the three chords of a whole song in F. Practise them as a loop until the hand knows the moves.',
    how: [
      'F to Bb is the easy one: the barre stays at fret 1 and only the other fingers rearrange. F to C slides the barre up two frets.',
      'Land the barre first, then the other fingers. Look at where you are going and keep the barre finger relaxed during the move.',
      'Go slow enough that every chord is clean on the first beat. Speed is what clean changes turn into.',
    ],
    tab: [h2(eMaj(1), aMaj(1)), h2(eMaj(1), aMaj(3)), h2(aMaj(1), eMaj(1)), h2(aMaj(3), eMaj(1))],
  }),
]

const PIECE = 's09-barre'
const gateAmp = amp('cb', 3, 5, 4, 'Reverb: Spring')
const suspAmp = amp('cb', 3, 5, 4, 'Reverb: Plate')

// Barre Road: key of F. F and Bb and C are I IV V; Dm, Gm and Am are the minors of the key.
const F = eMaj(1)
const Dm = aMin(5)
const Bb = aMaj(1)
const C = aMaj(3)
const Am = eMin(5)
const Gm = eMin(3)
const Csus4 = aSus4(3)

const GATE: Item[] = tabPart(
  {
    id: 's09-gate', name: 'Barre Road', fret: 9, collection: PIECE, start: 50, target: 90, req: ['s09-barre-changes'], amp: gateAmp,
    extraReq: KEY,
    why: 'Sixteen bars of barre chords in the key of F. If you can play this start to finish, every barre in the next stages is within reach.',
    how: [
      'Chords, in order: F, Dm, Bb, C. Then F, Am, Bb, C. Then Gm, Bb, C-sus-C, F. Then Dm, Bb, C, F.',
      'Strum: three counts, a short one, then two single beats. Play it start to finish with the click.',
      'A mistake is not a reason to stop: keep your place and come back in. Log it clean only when the whole pass was clean.',
    ],
  },
  [
    {
      id: 's09-gate-1', name: 'Barre Road: F, Dm, Bb, C',
      how: [
        'Four chords, one per bar: F (E-shape, fret 1), Dm (A-shape minor, fret 5), Bb (A-shape, fret 1), C (A-shape, fret 3).',
        'The strum is long-short: hold the first hit for three counts, add one quick strum, then two single beats.',
      ],
      tab: [LS(F), LS(Dm), LS(Bb), LS(C)],
    },
    {
      id: 's09-gate-2', name: 'Barre Road: the Am turn',
      how: [
        'Bar 1 is F again. Bar 2 is Am as an E-shape minor at fret 5 (the root on the low E string is A).',
        'Dm to Am is a small move: both sit near fret 5. Bars 3 and 4 repeat Bb and C.',
      ],
      tab: [LS(F), LS(Am), LS(Bb), LS(C)],
    },
    {
      id: 's09-gate-3', name: 'Barre Road: Gm and the suspended C',
      how: [
        'Gm is the E-shape minor at fret 3. Bb is the A-shape at fret 1, C-sus4 is the A-shape at fret 3 with the B-string note on fret 6.',
        'Bar 3 is two chords: Csus4 for two counts, then C. Then home to F in bar 4.',
      ],
      tab: [LS(Gm), LS(Bb), h2(Csus4, C), LS(F)],
    },
    {
      id: 's09-gate-4', name: 'Barre Road: the ending',
      how: [
        'Dm, Bb, then C with a plain four-beat strum. Bar 4 is one long F: strum once and let it ring.',
        'Aim for no buzzing on the last chord: it is the one everyone hears.',
      ],
      tab: [LS(Dm), LS(Bb), q4(C), w1(F)],
    },
  ],
)

const SUS: Item[] = tabPart(
  {
    id: 's09-sus-piece', name: 'Suspended Skies', fret: 9, collection: PIECE, start: 56, target: 96, req: ['s09-sus'], amp: suspAmp,
    why: 'A short piece in A major that uses suspended chords as decoration, and a barre F#m. It is the same trick as the chord changes in the drills, now with a tune.',
    how: [
      'Chords: A, D and E with a sus chord on the third beat, then F#m (a barre at fret 2) in the second phrase.',
      'Play it with a steady strum. The sus chord is only one finger different from the chord around it.',
      'A mistake is not a reason to stop: keep your place and come back in.',
    ],
  },
  [
    {
      id: 's09-sus-1', name: 'Suspended Skies: A and D',
      how: [
        'Beat 3 of each bar swaps to a sus chord: Asus4, Asus2, Dsus4, Dsus2. Beat 4 comes back.',
        'Keep the strumming hand moving through the swap.',
      ],
      tab: [
        [A_OPEN, A_OPEN, A_SUS4, A_OPEN].map((x) => chord('4', x)).join(' '),
        [A_OPEN, A_OPEN, A_SUS2, A_OPEN].map((x) => chord('4', x)).join(' '),
        [D_OPEN, D_OPEN, D_SUS4, D_OPEN].map((x) => chord('4', x)).join(' '),
        [D_OPEN, D_OPEN, D_SUS2, D_OPEN].map((x) => chord('4', x)).join(' '),
      ],
    },
    {
      id: 's09-sus-2', name: 'Suspended Skies: F#m and E',
      how: [
        'F#m is the E-shape minor barred at fret 2: the root on the low E string is F#.',
        'Bar 3 plays E, E, Esus4, E, and bar 4 holds E for the whole bar.',
      ],
      tab: [LS(eMin(2)), LS(D_OPEN), [E_OPEN, E_OPEN, E_SUS4, E_OPEN].map((x) => chord('4', x)).join(' '), w1(E_OPEN)],
    },
    {
      id: 's09-sus-3', name: 'Suspended Skies: ending',
      how: [
        'A, D and E again, each with its sus chord on beat 3, then a whole bar of A to end.',
        'Let the last chord ring until it fades.',
      ],
      tab: [
        [A_OPEN, A_OPEN, A_SUS4, A_OPEN].map((x) => chord('4', x)).join(' '),
        [D_OPEN, D_OPEN, D_SUS2, D_OPEN].map((x) => chord('4', x)).join(' '),
        [E_OPEN, E_OPEN, E_SUS4, E_OPEN].map((x) => chord('4', x)).join(' '),
        w1(A_OPEN),
      ],
    },
  ],
)

export const ITEMS_09: Item[] = [...DRILLS, ...GATE, ...SUS]
export const COLLECTIONS_09: Collection[] = [
  {
    key: PIECE, title: 'Barre Road', by: 'Woodshed course', stage: 9, tag: 'E standard, clean',
    note: 'Two original barre-chord pieces: a sixteen-bar progression in F, and a short piece in A that decorates its chords with suspended notes.',
  },
]
