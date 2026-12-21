// Stage 15: Modes and jazz basics. Dorian and Mixolydian over a drone, seventh-chord arpeggios, swing eighths,
// a ii-V-I in C, chord melody. Sound: clean, neck side of the switch, Hall reverb. Everything is in E standard.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, rep, tabPart } from '../course-kit.ts'

const COL = 's15-jazz'
const CW = amp('cw', 2, 6, 4, 'Reverb: Hall')
const CB = amp('cb', 2, 5, 4, 'Reverb: Hall')

// open-position seventh chords (string:fret): Dm7 = D F A C, G7 = G B D F, Cmaj7 = C E G B
const DM7 = ['2:0', '3:2', '4:1', '5:1']
const G7 = ['0:3', '1:2', '2:0', '3:0', '4:0', '5:1']
const CM7 = ['1:3', '2:2', '3:0', '4:0', '5:0']
/** the Charleston rhythm: a long chord, a short one, then rest */
const charleston = (notes: string[]) => `${chord('4.', notes)} ${chord('8', notes)} r2`
/** a swung pair of eighths, written as a triplet quarter then a triplet eighth */
const sw = (a: string, b: string) => `4t(${a}) 8t(${b})`

export const ITEMS_15: Item[] = [
  drill({
    id: 's15-dorian-drone', name: 'Dorian over a drone', lane: 'fret', fret: 15, mins: 5, start: 50, target: 90,
    why: 'Dorian is the minor scale with one brighter note, the sixth. Over a held D string you hear that mode at once, with no chords to confuse the ear.',
    how: [
      'Strike the open D string at the start of each bar and let it ring as a drone. Play the scale notes above it.',
      'D Dorian is D E F G A B C. These are the same notes as C major, but home is D. Lean on the B: that note makes it Dorian.',
      'Bars one and two climb, bars three and four come back down. Listen to each note against the drone.',
    ],
    tab: [
      '4(2:0 3:7) 4(2:0~ 3:9) 4(2:0~ 3:10) 4(2:0~ 4:8)',
      '4(2:0 4:10) 4(2:0~ 4:12) 4(2:0~ 5:8) 4(2:0~ 5:10)',
      '4(2:0 5:10) 4(2:0~ 5:8) 4(2:0~ 4:12) 4(2:0~ 4:10)',
      '4(2:0 4:8) 4(2:0~ 3:10) 4(2:0~ 3:9) 4(2:0~ 3:7)',
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's15-mixo-drone', name: 'Mixolydian over a drone', lane: 'fret', fret: 15, req: ['s15-dorian-drone'], mins: 5, start: 50, target: 90,
    why: 'Mixolydian is the major scale with a flat seventh. It is the sound of blues-rock and many riffs. A low G drone lets you hear it clearly.',
    how: [
      'Strike the low E string at fret 3 (a G) at the start of each bar and let it ring. Play the notes of G Mixolydian above it.',
      'G Mixolydian is G A B C D E F: a major scale where the seventh note is F natural, not F sharp. That one note is the whole difference.',
      'Bar four is a short lick that lands on G. Make up your own and play it over the drone.',
    ],
    tab: [
      '4(0:3 3:0) 4(0:3~ 3:2) 4(0:3~ 4:0) 4(0:3~ 4:1)',
      '4(0:3 4:3) 4(0:3~ 5:0) 4(0:3~ 5:1) 4(0:3~ 5:3)',
      '8(0:3 5:3) 8(0:3~ 5:1) 8(0:3~ 5:0) 8(0:3~ 4:3) 8(0:3~ 4:1) 8(0:3~ 4:0) 8(0:3~ 3:2) 8(0:3~ 3:0)',
      '8(4:3) 8(5:1) 8(5:3) 8(5:1) 4(5:0) 4(3:0)',
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's15-sev-arp', name: 'Seventh-chord arpeggios', lane: 'pick', fret: 15, mins: 5, start: 50, target: 90,
    why: 'A seventh chord is a triad plus one more note, which gives it the smooth, rich sound of jazz. Playing them as arpeggios shows you every note inside.',
    how: [
      'Hold each shape and say the notes as you play. Cmaj7 is C E G B, Dm7 is D F A C, G7 is G B D F.',
      'Pick the notes with alternate strokes, or play them fingerstyle if you like. Let each note ring into the next.',
      'The last bar climbs the Cmaj7 shape and ends on a long high E.',
    ],
    tab: [
      '8(1:3) 8(2:2) 8(3:0) 8(4:0) 8(5:0) 8(4:0) 8(3:0) 8(2:2)',
      '8(2:0) 8(3:2) 8(4:1) 8(5:1) 8(4:1) 8(3:2) 8(2:0) 8(3:2)',
      '8(1:2) 8(2:0) 8(3:0) 8(4:0) 8(5:1) 8(4:0) 8(3:0) 8(2:0)',
      '8(1:3) 8(2:2) 8(3:0) 8(4:0) 2(5:0)',
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's15-swing', name: 'Swing eighths', lane: 'time', fret: 15, mins: 5, start: 60, target: 110,
    why: 'Jazz eighths are not even. The first is long and the second short, like the first and third notes of a triplet. Swing is a feel more than a rule.',
    how: [
      'Say "tri-pl-et" and play the first and third parts. The long note lands on the beat, the short one on the "let".',
      'In the tab, a long triplet quarter and a short triplet eighth make one beat. Bar one is a single note, just to feel it.',
      'Bars two to four swing real lines. Keep the swing the same as you speed up, and never rush the short notes.',
    ],
    tab: [
      rep('4t(3:0) 8t(3:0)', 4),
      [sw('3:0', '3:2'), sw('4:0', '4:1'), sw('4:3', '5:0'), sw('5:1', '5:3')].join(' '),
      [sw('2:0', '3:2'), sw('4:1', '5:1'), sw('4:1', '3:2'), sw('2:0', '3:2')].join(' '),
      [sw('1:3', '2:2'), sw('3:0', '4:0'), sw('5:0', '4:0'), sw('3:0', '2:2')].join(' '),
    ],
    collection: COL, amp: CB,
  }),
  drill({
    id: 's15-guidetones', name: 'Guide tones: thirds and sevenths', lane: 'fret', fret: 15, req: ['s15-sev-arp'], mins: 4, start: 50, target: 90,
    why: 'The third and the seventh are what give a chord its character. Following them from chord to chord makes a line that moves by tiny steps.',
    how: [
      'In Dm7 the third is F and the seventh is C. In G7 they are B and F. In Cmaj7 they are E and B. Play each pair together, then one at a time.',
      'Between the first two chords the F stays and the C slips down to B. Between the last two the B stays and the F slips down to E.',
      'Hear the whole ii-V-I as two lines of notes, not as three chords.',
    ],
    tab: [
      `${chord('2', ['4:1', '5:1'])} 4(4:1) 4(5:1)`,
      `${chord('2', ['4:0', '5:1'])} 4(4:0) 4(5:1)`,
      `${chord('2', ['4:0', '5:0'])} 4(4:0) 4(5:0)`,
      chord('1', ['4:0', '5:0']),
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's15-iivi-chords', name: 'ii-V-I chords: Dm7 G7 Cmaj7', lane: 'rhythm', fret: 15, req: ['s15-sev-arp'], mins: 5, start: 60, target: 110,
    why: 'ii-V-I is the most common chord move in jazz. In C it is Dm7, G7 and Cmaj7: tension that builds in the second chord and settles in the third.',
    how: [
      'Dm7: index across the B and high E strings at fret 1, middle on the G string fret 2, the D string open. Strum those four. G7 and Cmaj7 are shapes you know.',
      'The rhythm is the Charleston: a long chord, a short chord on the "and" of 2, then rest. It is the classic jazz comping figure.',
      'The last bar lets Cmaj7 ring. Change shapes in the rest and keep the beat going.',
    ],
    tab: [charleston(DM7), charleston(G7), charleston(CM7), chord('1', CM7)],
    collection: COL, amp: CB,
  }),
  drill({
    id: 's15-chordmelody', name: 'Chord melody: a ii-V-I tune', lane: 'voice', fret: 15, req: ['s15-iivi-chords', 's15-guidetones'], mins: 6, start: 50, target: 90,
    why: 'Chord melody plays the tune and its chords at once, so one guitar sounds like a small band. This short original tune is built from ii-V-I.',
    how: [
      'The top note of each chord is the melody note. Play the chord on beat one, and the single notes after it are the rest of the tune.',
      'The tune stays on F over Dm7 and G7, then falls to E over Cmaj7. Hear the guide tones from the last exercise.',
      'Learn the melody notes alone first, then add the chord underneath each long note.',
    ],
    tab: [
      `${chord('4', DM7)} 8(5:0) 8(5:1) 4(5:3) 4(5:1)`,
      `${chord('4', ['1:2', '2:0', '3:0', '5:1'])} 8(5:3) 8(5:1) 4(5:0) 4(4:0)`,
      `${chord('2', CM7)} 4(5:1) 4(5:0)`,
      '8(1:3) 8(2:2) 8(3:0) 8(4:0) 2(5:0)',
    ],
    collection: COL, amp: CW,
  }),
  ...tabPart(
    {
      id: 's15-gate', name: 'Rainy Window: a ii-V-I study', fret: 15, collection: COL, start: 56, target: 96,
      req: ['s15-iivi-chords', 's15-guidetones'], amp: CW,
      why: 'One idea, ii-V-I in C, heard four ways: comping chords, swung arpeggios, modal lines and a chord melody. It is a small tour of the whole stage.',
      how: [
        'Play it from the first bar to the last without stopping, with the click.',
        'Swing the eighths in bars five to eight, and keep the chords light and short in the first four.',
        'Log it clean only when each chord change landed on the beat.',
      ],
    },
    [
      {
        id: 's15-gate-1', name: 'Rainy Window: the changes',
        how: ['Dm7, G7, Cmaj7 and Cmaj7 again, in the Charleston rhythm.', 'Keep the chords short and soft, like a pianist.'],
        tab: [charleston(DM7), charleston(G7), charleston(CM7), chord('1', CM7)],
      },
      {
        id: 's15-gate-2', name: 'Rainy Window: swung arpeggios', req: ['s15-gate-1', 's15-swing', 's15-sev-arp'],
        how: ['Each bar is one chord, played as a swung arpeggio.', 'The last bar lands on the root, C, and holds it.'],
        tab: [
          [sw('2:0', '3:2'), sw('4:1', '5:1'), sw('4:1', '3:2'), sw('2:0', '3:2')].join(' '),
          [sw('1:2', '2:0'), sw('3:0', '4:0'), sw('5:1', '4:0'), sw('3:0', '2:0')].join(' '),
          [sw('1:3', '2:2'), sw('3:0', '4:0'), sw('5:0', '4:0'), sw('3:0', '2:2')].join(' '),
          `${sw('5:0', '4:0')} ${sw('3:0', '2:2')} 2(1:3)`,
        ],
      },
      {
        id: 's15-gate-3', name: 'Rainy Window: modal lines', req: ['s15-gate-2', 's15-dorian-drone', 's15-mixo-drone'],
        how: ['Over Dm7 play D Dorian down the strings. Over G7 play G Mixolydian. Over Cmaj7 outline the chord.', 'Straight eighths here, no swing, so you can hear the scale notes.'],
        tab: [
          '8(5:10) 8(5:8) 8(4:12) 8(4:10) 8(4:8) 8(3:10) 8(3:9) 8(3:7)',
          '8(4:3) 8(5:0) 8(5:1) 8(5:3) 8(5:1) 8(5:0) 8(4:3) 8(4:0)',
          '8(5:0) 8(4:0) 8(3:0) 8(2:2) 2(1:3)',
          chord('1', CM7),
        ],
      },
      {
        id: 's15-gate-4', name: 'Rainy Window: chord melody', req: ['s15-gate-3', 's15-chordmelody'],
        how: ['The tune and its chords together, as in the chord melody exercise.', 'The last bar is a whole Cmaj7 chord. Let it ring until it dies.'],
        tab: [
          `${chord('4', DM7)} 8(5:0) 8(5:1) 4(5:3) 4(5:1)`,
          `${chord('4', ['1:2', '2:0', '3:0', '5:1'])} 8(5:3) 8(5:1) 4(5:0) 4(4:0)`,
          `${chord('2', CM7)} 4(5:1) 4(5:0)`,
          chord('1', CM7),
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's15-modal', name: 'Two Modes, Two Vamps', fret: 15, collection: COL, start: 56, target: 92,
      req: ['s15-gate'], amp: CW,
      why: 'Two short vamps, a repeating pattern of chords, with a melody that fits each mode: D Dorian over Dm7 and G7, then G Mixolydian over G, F and C. Feel how the same notes change when the home note moves.',
      how: [
        'Play it from the first bar to the last without stopping, with the click.',
        'On the second vamp, notice how the F chord is the flat seventh: a sound that belongs to Mixolydian.',
        'Log it clean only when the chords and the melody both sounded steady.',
      ],
    },
    [
      {
        id: 's15-modal-1', name: 'Two Modes: the Dorian vamp', req: ['s15-dorian-drone', 's15-iivi-chords'],
        how: ['Dm7 and G7 take turns: the first beat is a strum, then a little arpeggio.', 'This vamp is "i to IV" in D Dorian. The G chord is the bright one.'],
        tab: [
          `${chord('4', DM7)} r4 8(3:2) 8(4:1) 8(5:1) 8(4:1)`,
          `${chord('4', G7)} r4 8(3:0) 8(4:0) 8(5:1) 8(4:0)`,
          `${chord('4', DM7)} r4 8(3:2) 8(4:1) 8(5:1) 8(4:1)`,
          `${chord('4', G7)} r4 8(3:0) 8(4:0) 8(5:1) 8(4:0)`,
        ],
      },
      {
        id: 's15-modal-2', name: 'Two Modes: the Dorian melody',
        how: ['Now the melody on top: a high note with the bass, then a short run.', 'The B in bar one is the Dorian note. Bar three leans on it again before coming down.'],
        tab: [
          `${chord('4', ['2:0', '4:10'])} 8(4:12) 8(5:8) 4(5:10) 4(5:8)`,
          `${chord('4', ['0:3', '5:8'])} 8(5:7) 8(5:5) 4(5:7) 4(5:5)`,
          `${chord('4', ['2:0', '5:10'])} 8(5:8) 8(4:12) 4(4:10) 4(4:8)`,
          `${chord('4', ['0:3', '4:8'])} 8(4:10) 8(4:8) 2(3:10)`,
        ],
      },
      {
        id: 's15-modal-3', name: 'Two Modes: the Mixolydian vamp', req: ['s15-modal-2', 's15-mixo-drone'],
        how: ['G, F, C, G. Power-chord shapes with a melody over each.', 'F is the chord built on the flat seventh of G. Hear how it pulls toward home when G returns.'],
        tab: [
          `${chord('4', ['0:3', '1:5', '2:5'])} 8(3:0) 8(3:2) 4(4:0) 4(4:1)`,
          `${chord('4', ['0:1', '1:3', '2:3'])} 8(4:1) 8(3:2) 4(3:0) 4(3:2)`,
          `${chord('4', ['1:3', '2:5', '3:5'])} 8(4:3) 8(4:1) 4(3:2) 4(3:0)`,
          `${chord('4', ['0:3', '1:5', '2:5'])} 4(3:0) 2(5:3)`,
        ],
      },
    ],
  ),
]

export const COLLECTIONS_15: Collection[] = [
  {
    key: COL, title: 'Modes and jazz basics', by: 'Woodshed course (original pieces)', stage: 15, tag: 'E standard, clean',
    note: 'Dorian and Mixolydian over drones and vamps, seventh-chord arpeggios, swing and a ii-V-I in C. Play it on the neck pickup with Hall reverb.',
  },
]
