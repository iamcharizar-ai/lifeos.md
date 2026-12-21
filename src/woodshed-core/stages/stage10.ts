// Stage 10: The neck map. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Every pitch below was worked out from the open strings (E A D G B e = 40 45 50 55 59 64) and checked by a script.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, tabPart } from '../course-kit.ts'

const s = (str: number, fret: number) => `${str}:${fret}`
const n8 = (...notes: string[]) => notes.map((n) => `8(${n})`).join(' ')
const n4 = (...notes: string[]) => notes.map((n) => `4(${n})`).join(' ')
/** chord hits: one per beat */
const b4 = (...shapes: string[][]) => shapes.map((x) => chord('4', x)).join(' ')
const h2 = (a: string[], b: string[]) => `${chord('2', a)} ${chord('2', b)}`

const NOTES = amp('cw', 3, 5, 5)
const CHORDS = amp('cb', 3, 5, 4, 'Reverb: Room')

// ── triads: three adjacent strings, root on the lowest ────────────────────────
// Strings 1-3 (A D G): major n, n-1, n-3; minor n, n-2, n-3.
const triAdg = (n: number, minor = false) => [s(1, n), s(2, n - (minor ? 2 : 1)), s(3, n - 3)]
// Strings 2-4 (D G B): major n, n-1, n-2; minor n, n-2, n-2.
const triDgb = (n: number, minor = false) => [s(2, n), s(3, n - (minor ? 2 : 1)), s(4, n - 2)]
// Strings 3-5 (G B e): major n, n, n-2; minor n, n-1, n-2.
const triGbe = (n: number, minor = false) => [s(3, n), s(4, n - (minor ? 1 : 0)), s(5, n - 2)]
/** root, third, fifth, third, then the same for the minor chord */
const triArp = (t: (n: number, minor?: boolean) => string[], n: number) => {
  const a = t(n)
  const m = t(n, true)
  return n8(a[0], a[1], a[2], a[1], m[0], m[1], m[2], m[1])
}
const triBars = (t: (n: number, minor?: boolean) => string[], n1: number, n2: number) => [
  h2(t(n1), t(n1, true)), triArp(t, n1), h2(t(n2), t(n2, true)), triArp(t, n2),
]

// ── the five shapes of one chord ─────────────────────────────────────────────
// C major
const C_C = ['1:3', '2:2', '3:0', '4:1', '5:0']
const C_A = ['1:3', '2:5', '3:5', '4:5', '5:3']
const C_G = ['0:8', '1:7', '2:5', '3:5', '4:5', '5:8']
const C_E = ['0:8', '1:10', '2:10', '3:9', '4:8', '5:8']
const C_D = ['2:10', '3:12', '4:13', '5:12']
// G major
const G_G = ['0:3', '1:2', '2:0', '3:0', '4:0', '5:3']
const G_E = ['0:3', '1:5', '2:5', '3:4', '4:3', '5:3']
const G_D = ['2:5', '3:7', '4:8', '5:7']
const G_C = ['1:10', '2:9', '3:7', '4:8', '5:7']
const G_A = ['1:10', '2:12', '3:12', '4:12', '5:10']
/** the shape picked from its lowest string up and back down, eight eighth notes (a four-string shape ends on a quarter) */
const arp = (x: string[]) => {
  if (x.length === 4) return `${n8(x[0], x[1], x[2], x[3], x[2], x[1])} 4(${x[0]})`
  const up = x.slice()
  const down = x.slice(1, -1).reverse()
  return n8(...[...up, ...down].slice(0, 8))
}

const DRILLS: Item[] = [
  drill({
    id: 's10-low-e', name: 'Note names on the low E string', lane: 'fret', fret: 10, mins: 4, start: 50, target: 90,
    amp: NOTES,
    why: 'Every barre chord you know is named by the note on the low E string. Learn those names and you can find any chord by sight.',
    how: [
      'Say each name out loud while you play: E F G A B C D E. Naming as you play is the whole drill.',
      'Landmarks: open and fret 12 are E, fret 5 is A, 7 is B, 8 is C, 10 is D. Most others are one of these plus or minus one.',
      'Between most neighbours there is a sharp (F# at 2, G# at 4, A# at 6, C# at 9, D# at 11). Only E to F and B to C have no note between them.',
    ],
    tab: [
      n4(s(0, 0), s(0, 1), s(0, 3), s(0, 5)),
      n4(s(0, 7), s(0, 8), s(0, 10), s(0, 12)),
      n4(s(0, 12), s(0, 10), s(0, 8), s(0, 7)),
      n4(s(0, 5), s(0, 3), s(0, 1), s(0, 0)),
    ],
  }),
  drill({
    id: 's10-a-string', name: 'Note names on the A string', lane: 'fret', fret: 10, mins: 4, start: 50, target: 90, req: ['s10-low-e'],
    amp: NOTES,
    why: 'The A string is the root for the other barre family. It is also the second place to find every note, which gives you two routes to the same chord.',
    how: [
      'Name them as you go: A B C D E F G A, at frets 0, 2, 3, 5, 7, 8, 10, 12. The pattern is the low E string pattern shifted five frets.',
      'Bar 3 plays the same note on both strings: A on the low E string at fret 5 is the same pitch as the open A string. B, C and D match the same way.',
      'Bar 4 comes back down in eighth notes. Keep naming.',
    ],
    tab: [
      n4(s(1, 0), s(1, 2), s(1, 3), s(1, 5)),
      n4(s(1, 7), s(1, 8), s(1, 10), s(1, 12)),
      n8(s(0, 5), s(1, 0), s(0, 7), s(1, 2), s(0, 8), s(1, 3), s(0, 10), s(1, 5)),
      n8(s(1, 12), s(1, 10), s(1, 8), s(1, 7), s(1, 5), s(1, 3), s(1, 2), s(1, 0)),
    ],
  }),
  drill({
    id: 's10-octaves', name: 'Octave shapes', lane: 'pick', fret: 10, mins: 4, start: 50, target: 90, req: ['s10-a-string'],
    amp: NOTES,
    why: 'An octave is the same note, higher. One shape that works on every pair of strings is the fastest way to find a note you are looking for.',
    how: [
      'Low E to D, and A to G: root, then the same fret plus two on the string two over. Skip the string between: touch it with your index finger so it stays quiet.',
      'D to B and G to high e: the octave is three frets up, not two, because the G and B strings are only four semitones apart, not five.',
      'Play root, then octave, with strict down-up picking. Bar 1 is G, A, B, C on the low E; bar 2 is C, D, E, F; bar 3 is F, G, A, B; bar 4 is C, D, E, F higher up.',
    ],
    tab: [
      n8(s(0, 3), s(2, 5), s(0, 5), s(2, 7), s(0, 7), s(2, 9), s(0, 8), s(2, 10)),
      n8(s(1, 3), s(3, 5), s(1, 5), s(3, 7), s(1, 7), s(3, 9), s(1, 8), s(3, 10)),
      n8(s(2, 3), s(4, 6), s(2, 5), s(4, 8), s(2, 7), s(4, 10), s(2, 9), s(4, 12)),
      n8(s(3, 5), s(5, 8), s(3, 7), s(5, 10), s(3, 9), s(5, 12), s(3, 10), s(5, 13)),
    ],
  }),
  drill({
    id: 's10-triads-adg', name: 'Triads on the A, D and G strings', lane: 'fret', fret: 10, mins: 5, start: 50, target: 80, req: ['s10-octaves'],
    amp: NOTES,
    why: 'A triad is a chord of just three notes. Played on three adjacent strings it is the smallest complete chord, and the centre of every barre shape.',
    how: [
      'Major triad, root on the A string: D string note one fret below the root, G string note three frets below. C is 3, 2, 0 and D is 5, 4, 2.',
      'Minor triad: drop the middle note one more fret. C minor is 3, 1, 0. The notes: C E G is major, C Eb G is minor.',
      'Bars 1 and 3 play each triad as a block, bars 2 and 4 pick them one note at a time.',
    ],
    tab: triBars(triAdg, 3, 5),
  }),
  drill({
    id: 's10-triads-dgb', name: 'Triads on the D, G and B strings', lane: 'fret', fret: 10, mins: 5, start: 50, target: 80, req: ['s10-triads-adg'],
    amp: NOTES,
    why: 'The same three-note chords on the middle strings. Now the major shape is a straight diagonal: each step one fret down.',
    how: [
      'Major triad, root on the D string: each higher string one fret lower. G is 5, 4, 3 (G B D) and A is 7, 6, 5 (A C# E).',
      'Minor triad: the G and B strings sit on the same fret, two below the root. G minor is 5, 3, 3 (G Bb D).',
      'Pick the three strings as one block in bars 1 and 3. Bars 2 and 4 spell them out.',
    ],
    tab: triBars(triDgb, 5, 7),
  }),
  drill({
    id: 's10-triads-gbe', name: 'Triads on the G, B and e strings', lane: 'fret', fret: 10, mins: 5, start: 50, target: 80, req: ['s10-triads-dgb'],
    amp: NOTES,
    why: 'These are the three highest strings, the top of every barre chord. They are the voicing you hear on the high strings of a lead guitar chord.',
    how: [
      'Major triad, root on the G string: the B string note sits on the same fret and the high e is two lower. C is 5, 5, 3 (C E G) and D is 7, 7, 5 (D F# A).',
      'Minor triad: lower the B string note one fret. C minor is 5, 4, 3 (C Eb G).',
      'Mute the lower strings with the side of your fretting finger or leave them out with careful picking.',
    ],
    tab: triBars(triGbe, 5, 7),
  }),
  drill({
    id: 's10-caged-c', name: 'C major in five shapes', lane: 'rhythm', fret: 10, mins: 5, start: 50, target: 80, req: ['s10-triads-gbe'],
    amp: CHORDS,
    why: 'Five open chords (C, A, G, E, D) become five movable shapes. Each plays the same chord in a different place on the neck.',
    how: [
      'The five shapes of C major climb the neck in the order C, A, G, E, D: open, then frets 3 to 5, 5 to 8, 8 to 10, and 10 to 13.',
      'Strum each one and check every note is C, E or G. Name each by the open chord it came from.',
      'Look for the pattern between shapes: where one ends, the next begins.',
    ],
    tab: [h2(C_C, C_A), h2(C_G, C_E), chord('1', C_D), b4(C_E, C_G, C_A, C_C)],
  }),
  drill({
    id: 's10-caged-g', name: 'G major in five shapes', lane: 'rhythm', fret: 10, mins: 5, start: 50, target: 80, req: ['s10-caged-c'],
    amp: CHORDS,
    why: 'The same five shapes in another key. Starting with a different open chord changes the order: G major goes G, E, D, C, A up the neck.',
    how: [
      'Order for G: open G, E-shape barre at fret 3, D shape at frets 5 to 8, C shape at 7 to 10, A shape at 10 to 12.',
      'The sequence is always the same loop, C A G E D, you just start in a different place.',
      'Strum each shape slowly and listen: it is the same chord, but the sound gets brighter as the neck goes up.',
    ],
    tab: [h2(G_G, G_E), h2(G_D, G_C), chord('1', G_A), b4(G_C, G_D, G_E, G_G)],
  }),
]

const PIECE = 's10-neck-map'

const caged = tabPart(
  {
    id: 's10-gate', name: 'CAGED Walk in C', fret: 10, collection: PIECE, start: 50, target: 80, req: ['s10-caged-c', 's10-triads-gbe'], amp: CHORDS,
    extraReq: ['s10-low-e', 's10-a-string', 's10-octaves', 's10-triads-adg', 's10-triads-dgb', 's10-caged-g'],
    why: 'Walk up the neck through the five shapes of C major, picking each one note by note, then walk back down. Every note on the way is C, E or G.',
    how: [
      'Each shape is picked from the lowest string up and back down, then strummed. Hold the whole shape before you pick.',
      'Name the shape out loud as you play: C, A, G, E, D. Then say the root note of the shape.',
      'A mistake is not a reason to stop: keep your place and come back in. Log it clean only when the whole pass was clean.',
    ],
  },
  [
    {
      id: 's10-gate-1', name: 'CAGED Walk: C shape and A shape',
      how: [
        'Bar 1 is open C. Bar 2 is C as the A shape at fret 3 (strings A to e). Bar 3 strums both.',
        'The A shape: index barres fret 3 on the A to e strings, three more fingers sit on fret 5.',
      ],
      tab: [arp(C_C), arp(C_A), h2(C_C, C_A)],
    },
    {
      id: 's10-gate-2', name: 'CAGED Walk: G shape and E shape',
      how: [
        'Bar 1 is C as the G shape at fret 5 to 8 (all six strings). Bar 2 is the E-shape barre at fret 8.',
        'The G shape is a stretch: index on fret 5 (D, G, B), middle on 7 (A), pinky on 8 (low E and high e). Give it time.',
      ],
      tab: [arp(C_G), arp(C_E), h2(C_G, C_E)],
    },
    {
      id: 's10-gate-3', name: 'CAGED Walk: D shape and the way home',
      how: [
        'Bar 1 is the D shape at fret 10 (the top four strings). Bar 2 walks back down: E, G, A, C shapes.',
        'Bar 3 ends on open C. Let it ring.',
      ],
      tab: [arp(C_D), b4(C_E, C_G, C_A, C_C), chord('1', C_C)],
    },
  ],
)

// Triad Staircase: triads on the D, G and B strings climbing the neck. F, Gm, Am, Bb and C are the chords I to V of F major.
const stairs = (t: string[]) => `${n8(t[0], t[1], t[2], t[1])} ${chord('2', t)}`
const F3 = triDgb(3)
const Gm5 = triDgb(5, true)
const Am7 = triDgb(7, true)
const Bb8 = triDgb(8)
const C10 = triDgb(10)

const stair = tabPart(
  {
    id: 's10-triad-stairs', name: 'Triad Staircase', fret: 10, collection: PIECE, start: 50, target: 90, req: ['s10-triads-dgb'], amp: amp('cw', 3, 5, 5, 'Reverb: Plate'),
    why: 'A tune made only of triads on the D, G and B strings, climbing the neck one step at a time: F, Gm, Am, Bb, C.',
    how: [
      'Each bar is one triad: root, third, fifth, third, then the whole chord for two beats. Keep every note ringing.',
      'The shapes move up the neck in steps. Look for the next shape before you leave the old one.',
      'A mistake is not a reason to stop: keep your place and come back in.',
    ],
  },
  [
    {
      id: 's10-stairs-1', name: 'Triad Staircase: going up',
      how: [
        'F at fret 3 (3, 2, 1), Gm at fret 5 (5, 3, 3), Am at fret 7 (7, 5, 5), Bb at fret 8 (8, 7, 6).',
        'Pick the three notes up, back to the middle one, then block the chord.',
      ],
      tab: [stairs(F3), stairs(Gm5), stairs(Am7), stairs(Bb8)],
    },
    {
      id: 's10-stairs-2', name: 'Triad Staircase: the top and back',
      how: [
        'C at fret 10 (10, 9, 8) is the top step. Then Bb, Am and Gm back down.',
        'Going down, lift the fingers and slide the shape together. Do not lift all at once.',
      ],
      tab: [stairs(C10), stairs(Bb8), stairs(Am7), stairs(Gm5)],
    },
    {
      id: 's10-stairs-3', name: 'Triad Staircase: the ending',
      how: [
        'F, then Gm, then C, then F again as a whole note. The bar 3 jump from fret 5 to fret 10 is the big move.',
        'Let the last F ring.',
      ],
      tab: [stairs(F3), stairs(Gm5), stairs(C10), chord('1', F3)],
    },
  ],
)

export const ITEMS_10: Item[] = [...DRILLS, ...caged, ...stair]
export const COLLECTIONS_10: Collection[] = [
  {
    key: PIECE, title: 'Neck Map', by: 'Woodshed course', stage: 10, tag: 'E standard, clean',
    note: 'Two original pieces for finding your way around the neck: the five CAGED shapes of C major walked up and down, and a triad tune that climbs the middle strings.',
  },
]
