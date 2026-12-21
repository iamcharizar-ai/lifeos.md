// Stage 13: Fingerstyle. Thumb and fingers, arpeggios, Travis picking, a classical-style study.
// Fingers are named p (thumb), i (index), m (middle), a (ring). Everything is in E standard.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, rep, tabPart } from '../course-kit.ts'

const COL = 's13-fingerstyle'
const CW = amp('cw', 2, 6, 5, 'Reverb: Plate')
const CW_HALL = amp('cw', 2, 6, 5, 'Reverb: Hall')

/** the four notes of an arpeggio chord, in the order p i m a ('string:fret') */
type Four = [string, string, string, string]
/** one bar (or part of one) of a pattern: pick(AM, 'pimapima') plays the finger named by each letter */
const pick = (c: Four, order: string, dur = '8') => order.split('').map((ch) => `${dur}(${c['pima'.indexOf(ch)]})`).join(' ')

const AM: Four = ['1:0', '3:2', '4:1', '5:0'] // A, A, C, E
const C: Four = ['1:3', '3:0', '4:1', '5:0'] // C, G, C, E
const G: Four = ['0:3', '3:0', '4:0', '5:3'] // G, G, B, G
const EM: Four = ['0:0', '3:0', '4:0', '5:0'] // E, G, B, E

export const ITEMS_13: Item[] = [
  drill({
    id: 's13-pima', name: 'Thumb and fingers: p i m a', lane: 'pick', fret: 13, mins: 4, start: 50, target: 90,
    why: 'Fingerstyle gives each finger its own string. The names are the same in every book and lesson: p is the thumb, i the index, m the middle and a the ring finger.',
    how: [
      'Rest your picking hand over the strings: thumb on the D string, i on G, m on B, a on the high E. Pluck with the fingertips, a little nail is fine.',
      'Bar one climbs p i m a on the open D, G, B and high E strings. Bar two comes back down. One finger per string.',
      'Bar three is the thumb alone, walking over D, A and the low E. Bar four joins them: p i m a m i p i.',
    ],
    tab: [
      '4(2:0) 4(3:0) 4(4:0) 4(5:0)',
      '4(5:0) 4(4:0) 4(3:0) 4(2:0)',
      '4(2:0) 4(1:0) 4(0:0) 4(1:0)',
      '8(2:0) 8(3:0) 8(4:0) 8(5:0) 8(4:0) 8(3:0) 8(2:0) 8(3:0)',
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's13-pinch', name: 'Pinch: bass and treble together', lane: 'pick', fret: 13, req: ['s13-pima'], mins: 4, start: 50, target: 90,
    why: 'A pinch plays a bass note and a treble note at the same instant, thumb and finger closing like a clothes peg. It gives an arpeggio its strong first beat.',
    how: [
      'Hold Am. Thumb on the A string and a on the high E string. Squeeze them together so both notes sound at exactly the same moment.',
      'After each pinch, i, m and i play the inner strings. Keep the chord shape pressed down so every note rings.',
      'Bars two to four change chord: C, G, Em. Move all the fingers at once, then pinch again on beat one.',
    ],
    tab: [
      `${chord('4', ['1:0', '5:0'])} 4(3:2) 4(4:1) 4(3:2)`,
      `${chord('4', ['1:3', '5:0'])} 4(3:0) 4(4:1) 4(3:0)`,
      `${chord('4', ['0:3', '5:3'])} 4(3:0) 4(4:0) 4(3:0)`,
      `${chord('4', ['0:0', '5:0'])} 4(3:0) 4(4:0) 4(3:0)`,
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's13-arp-am', name: 'Arpeggio patterns over Am', lane: 'pick', fret: 13, req: ['s13-pima'], mins: 5, start: 50, target: 90,
    why: 'An arpeggio is a chord played one note at a time. Am is a friendly shape to hold, so it is the best place to learn the three finger patterns you will use most.',
    how: [
      'Hold Am: index on the B string fret 1, middle on the D string fret 2, ring on the G string fret 2. The thumb plays the A string; i, m, a take the G, B and high E.',
      'Bar one rolls up, p i m a twice. Bar two comes back, p a m i twice. Bar three is p i m a m i in triplets, two patterns per bar.',
      'Let every note ring into the next. Keep the whole shape pressed down for the full bar.',
    ],
    tab: [pick(AM, 'pimapima'), pick(AM, 'pamipami'), rep(pick(AM, 'pimami', '8t'), 2)],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's13-arp-changes', name: 'Arpeggios through Am C G Em', lane: 'pick', fret: 13, req: ['s13-arp-am', 's13-pinch'], mins: 5, start: 50, target: 90,
    why: 'Real pieces change chord every bar. This is the usual Am, C, G, Em loop with one pattern kept going while the left hand moves underneath it.',
    how: [
      'The pattern is p i m a m i m i, eight eighth notes. The thumb takes the lowest note of each chord: A, C, then G and E on the low string.',
      'Change chord on the last eighth of the bar. Look at the next shape before you leave the old one.',
      'If you stumble, slow down until the change makes no gap at all, then speed up one click at a time.',
    ],
    tab: [pick(AM, 'pimamimi'), pick(C, 'pimamimi'), pick(G, 'pimamimi'), pick(EM, 'pimamimi')],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's13-travis', name: 'Travis picking: alternating bass', lane: 'pick', fret: 13, req: ['s13-arp-am'], mins: 6, start: 50, target: 90,
    why: 'Travis picking keeps the thumb steady on two bass notes that take turns, while the fingers play the tune above. It sounds like two guitarists from one pair of hands.',
    how: [
      'The thumb plays on every beat and alternates between two bass notes. For C that is the A string, then the D string. For G it is the low E, then the D.',
      'The fingers play between the thumb notes: i takes the B string, m takes the high E. The pattern is the same in every bar.',
      'Play the thumb alone first until it is automatic. Then add the fingers, and keep the thumb steady when they join.',
    ],
    tab: [
      rep('8(1:3) 8(4:1) 8(2:2) 8(5:0)', 2),
      rep('8(0:3) 8(4:0) 8(2:0) 8(5:3)', 2),
      rep('8(1:0) 8(4:1) 8(2:2) 8(5:0)', 2),
      rep('8(1:3) 8(4:1) 8(2:2) 8(5:0)', 2),
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's13-bass-melody', name: 'Bass and melody: Ode to Joy', lane: 'voice', fret: 13, req: ['s13-travis'], mins: 6, start: 50, target: 90,
    why: 'The thumb keeps a bass line going while a finger plays the tune. This is the start of Ode to Joy, a melody you may know, with a bass under it.',
    how: [
      'Play the tune on the top two strings with i and m. The thumb plays the lower note of each pair: the A, G or low E string.',
      'Where two notes are written together, pinch them. The thumb and the finger land at exactly the same moment.',
      'Learn the bass alone, then the tune alone, then put them together at half speed.',
    ],
    tab: [
      `${chord('4', ['1:3', '5:0'])} 4(5:0) ${chord('4', ['3:0', '5:1'])} 4(5:3)`,
      `${chord('4', ['0:3', '5:3'])} 4(5:1) ${chord('4', ['1:3', '5:0'])} 4(4:3)`,
      `${chord('4', ['1:3', '4:1'])} 4(4:1) ${chord('4', ['3:0', '4:3'])} 4(5:0)`,
      `${chord('4.', ['1:3', '5:0'])} 8(4:3) ${chord('2', ['0:3', '4:3'])}`,
    ],
    collection: COL, amp: CW,
  }),
  drill({
    id: 's13-rest-stroke', name: 'Free stroke and rest stroke', lane: 'pick', fret: 13, req: ['s13-pima'], mins: 3, start: 50, target: 90,
    why: 'Classical players pluck two ways. Free stroke clears the strings, rest stroke lands on the next string and sounds fuller. Knowing both gives you more tone.',
    how: [
      'Free stroke, bar one: pluck the B string and let the finger curl toward your palm without touching another string.',
      'Rest stroke, bar two: pluck the high E and let the finger land on the B string below it. The note is rounder and louder: use it for melody.',
      'Bar three climbs a scale, alternating i and m. Listen for the same volume from both fingers.',
    ],
    tab: [
      '4(4:0) 4(4:1) 4(4:3) 4(4:1)',
      '4(5:0) 4(5:1) 4(5:3) 4(5:1)',
      '8(4:0) 8(4:1) 8(4:3) 8(5:0) 8(5:1) 8(5:3) 8(5:1) 8(5:0)',
    ],
    collection: COL, amp: CW,
  }),
  ...tabPart(
    {
      id: 's13-gate', name: 'Courtyard: an arpeggio piece', fret: 13, collection: COL, start: 50, target: 90,
      req: ['s13-arp-am', 's13-arp-changes'], extraReq: ['s13-bass-melody'], amp: CW,
      why: 'Four phrases that use everything in this stage: rolling arpeggios, a changing pattern, Travis picking, and a melody over the bass. Play it when you can do all four without looking.',
      how: [
        'Play it from the first bar to the last without stopping, with the click.',
        'Keep the thumb steady: it is the pulse the fingers hang on.',
        'Log it clean only when every note rang and nothing was rushed.',
      ],
    },
    [
      {
        id: 's13-gate-1', name: 'Courtyard: rolling arpeggios',
        how: ['Am, C, G, Em, one bar each, with p i m a p i m a.', 'Keep each chord shape down for the whole bar.'],
        tab: [pick(AM, 'pimapima'), pick(C, 'pimapima'), pick(G, 'pimapima'), pick(EM, 'pimapima')],
      },
      {
        id: 's13-gate-2', name: 'Courtyard: the longer pattern',
        how: ['The same four chords with p i m a m i m i.', 'The top notes now come back down, so the tune rises and falls inside each bar.'],
        tab: [pick(AM, 'pimamimi'), pick(C, 'pimamimi'), pick(G, 'pimamimi'), pick(EM, 'pimamimi')],
      },
      {
        id: 's13-gate-3', name: 'Courtyard: Travis picking', req: ['s13-gate-2', 's13-travis'],
        how: ['C, G, Am, then Em. The thumb alternates the bass on every beat.', 'The Em bar uses the low E string and the A string for its two bass notes.'],
        tab: [
          rep('8(1:3) 8(4:1) 8(2:2) 8(5:0)', 2),
          rep('8(0:3) 8(4:0) 8(2:0) 8(5:3)', 2),
          rep('8(1:0) 8(4:1) 8(2:2) 8(5:0)', 2),
          rep('8(0:0) 8(4:0) 8(1:2) 8(5:0)', 2),
        ],
      },
      {
        id: 's13-gate-4', name: 'Courtyard: pinch and finish', req: ['s13-gate-3', 's13-pinch'],
        how: ['Pinch the bass and the top note on beat one of each bar, then i and m fill in.', 'The last bar is Am as a whole note: roll it gently from the thumb to a and let it ring out.'],
        tab: [
          `${chord('4', ['1:0', '5:0'])} 4(3:2) 4(4:1) 4(5:0)`,
          `${chord('4', ['1:3', '5:0'])} 4(3:0) 4(4:1) 4(5:3)`,
          `${chord('4', ['0:3', '5:3'])} 4(3:0) 4(4:0) 4(5:3)`,
          chord('1', ['1:0', '2:2', '3:2', '4:1', '5:0']),
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's13-study', name: 'Evening Study in E minor', fret: 13, collection: COL, time: '3/4', start: 50, target: 90,
      req: ['s13-gate'], amp: CW_HALL,
      why: 'A small classical-style study in waltz time: the thumb on beat one and the fingers rolling over it. It is original, written for this course. Em, Am and B7 are the three chords of the key of E minor.',
      how: [
        'Count 1 2 3 and give the thumb a little weight on one.',
        'Play it slowly with the click, then let the tune in the last two phrases sing out over the arpeggio.',
        'Log it clean only when no note is missing and the waltz keeps swaying.',
      ],
    },
    [
      {
        id: 's13-study-1', name: 'Study: the waltz arpeggio', req: ['s13-arp-changes'],
        how: ['Em, Am, B7, Em with p i m a m i in six eighth notes.', 'For B7, i, m and a skip the B string: thumb on the A string, i on D, m on G, a on the high E.'],
        tab: [
          pick(['0:0', '3:0', '4:0', '5:0'], 'pimami'),
          pick(['1:0', '3:2', '4:1', '5:0'], 'pimami'),
          pick(['1:2', '2:1', '3:2', '5:2'], 'pimami'),
          pick(['0:0', '3:0', '4:0', '5:0'], 'pimami'),
        ],
      },
      {
        id: 's13-study-2', name: 'Study: C, D and back',
        how: ['The same pattern moves to C and D, then B7 and Em.', 'D major uses the D string as its bass: thumb on D, then A, D and F-sharp on top.'],
        tab: [
          pick(['1:3', '3:0', '4:1', '5:0'], 'pimami'),
          pick(['2:0', '3:2', '4:3', '5:2'], 'pimami'),
          pick(['1:2', '2:1', '3:2', '5:2'], 'pimami'),
          pick(['0:0', '3:0', '4:0', '5:0'], 'pimami'),
        ],
      },
      {
        id: 's13-study-3', name: 'Study: the tune comes in',
        how: ['Beat one is now a pinch: the thumb with a top note that carries the tune.', 'The tune goes E, G, A, E, F-sharp, A, G, E. Sing it in your head while you play.'],
        tab: [
          `${chord('4', ['0:0', '5:0'])} 8(3:0) 8(4:0) 4(5:3)`,
          `${chord('4', ['1:0', '5:5'])} 8(3:2) 8(4:1) 4(5:0)`,
          `${chord('4', ['1:2', '5:2'])} 8(2:1) 8(3:2) 4(5:5)`,
          `${chord('4', ['0:0', '5:3'])} 8(3:0) 8(4:0) 4(5:0)`,
        ],
      },
      {
        id: 's13-study-4', name: 'Study: the ending',
        how: ['C, D and B7 carry the tune home.', 'The last bar is a whole Em chord, rolled from low to high and left to ring.'],
        tab: [
          `${chord('4', ['1:3', '5:0'])} 8(3:0) 8(4:1) 4(5:0)`,
          `${chord('4', ['2:0', '5:2'])} 8(3:2) 8(4:3) 4(5:2)`,
          `${chord('4', ['1:2', '5:2'])} 8(2:1) 8(3:2) 4(5:5)`,
          chord('2.', ['0:0', '1:2', '2:2', '3:0', '4:0', '5:0']),
        ],
      },
    ],
  ),
]

export const COLLECTIONS_13: Collection[] = [
  {
    key: COL, title: 'Fingerstyle', by: 'Woodshed course (original pieces and traditional tunes)', stage: 13, tag: 'E standard, Clean Warm',
    note: 'Thumb and fingers, arpeggios and Travis picking, finished with a small classical-style study. Play it on the neck pickup with a touch of reverb.',
  },
]
