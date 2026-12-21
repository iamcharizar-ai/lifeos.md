// Stage 6: Riffs. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Restaged old items that arrive here: p-cross, t-dotted, bb-c2 (Bone Bottom: Clean Guitar 2).
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, rep, tabPart } from '../course-kit.ts'

const COL = 's06-riffs'

// low-string power chords with the octave: E5 (open), G5 and A5 on the low E and A strings
const E5 = ['0:0', '1:2', '2:2']
const G5 = ['0:3', '1:5', '2:5']
const A5 = ['0:5', '1:7', '2:7']
const q = (c: string[]) => chord('4', c)
const h = (c: string[]) => chord('2', c)
/** a palm-muted low E: the pedal note of the riff */
const P = '8(0:0pm)'
/** the same, on the A string */
const PA = '8(1:0pm)'

const RIFF = amp('cr', 6, 4, 1)

export const ITEMS_06: Item[] = [
  drill({
    id: 's06-low-e', name: 'A riff on the low E string', lane: 'rhythm', fret: 6, mins: 4, start: 56, target: 100,
    why: 'Most rock riffs live on one or two low strings. The notes E, G, A and B-flat on the low E string are the start of hundreds of them.',
    how: [
      'Palm-mute the open E notes (marked pm) and let the fretted notes ring. Use your index on fret 3 and ring finger on 5.',
      'Pick strictly down-up and listen for the open E to sound short and tight, and the fretted notes to ring clear.',
      'Bar two walks E, G, A, B-flat, A, G, E. That B-flat is the "blue note": it should sound a little dark.',
    ],
    tab: [
      `${P} ${P} 8(0:3) ${P} ${P} 8(0:5) 8(0:3) ${P}`,
      `${P} 8(0:3) 8(0:5) 8(0:6) 8(0:5) 8(0:3) ${P} r8`,
      `4(0:0pm) 8(0:3) 8(0:5) 4(0:3) 4(0:0)`,
      `${P} ${P} 8(0:3) ${P} 8(0:5) 8(0:3) 4(0:0)`,
    ],
    amp: RIFF,
  }),
  drill({
    id: 's06-pedal', name: 'Open-string pedal riff', lane: 'pick', fret: 6, req: ['s06-low-e', 'p-cross'], mins: 4, start: 56, target: 100,
    why: 'Bouncing between a low open string and a moving note is one of the most used riff shapes in rock. The open string is the "pedal" under everything.',
    how: [
      'Every other note is the open low E, palm-muted. The notes in between are on the A string: 2nd, 3rd, 5th fret.',
      'Alternate pick the whole time. Down on the open E, up on the A string note.',
      'Bar three plays the same idea one string up: open A bouncing with notes on the D string.',
    ],
    tab: [
      `${P} 8(1:2) ${P} 8(1:3) ${P} 8(1:5) ${P} 8(1:3)`,
      `${P} 8(1:0) ${P} 8(1:2) ${P} 8(1:3) ${P} 8(1:2)`,
      `${PA} 8(2:2) ${PA} 8(2:3) ${PA} 8(2:5) ${PA} 8(2:3)`,
      `${P} 8(1:2) ${P} 8(1:3) ${P} 8(1:2) 4(0:0)`,
    ],
    amp: RIFF,
  }),
  drill({
    id: 's06-two-string', name: 'Two-string riff in E minor', lane: 'fret', fret: 6, req: ['s06-low-e', 'p-cross'], mins: 4, start: 56, target: 100,
    why: 'Moving across two strings is where riffs start to sound like melodies. All of these notes are in the E minor pentatonic shape you will use for solos later.',
    how: [
      'Notes are on the low E string (open, 3, 5) and the A string (2, 5). Let your index hover at fret 2 on the A string.',
      'Keep the picking hand moving down-up on every eighth, including the rests.',
      'Say the note names as you play: E, G, A, B, A, G, E. Know where you are.',
    ],
    tab: [
      '8(0:0) 8(0:3) 8(0:5) 8(1:2) 8(0:5) 8(0:3) 8(0:0) r8',
      '8(1:2) 8(1:5) 8(1:2) 8(0:5) 8(0:3) 8(0:5) 8(0:3) 8(0:0)',
      '4(1:5) 8(1:2) 8(0:5) 4(0:3) 8(0:5) 8(0:3)',
      '8(0:5) 8(0:3) 8(0:0) 8(0:3) 2(0:0)',
    ],
    amp: RIFF,
  }),
  drill({
    id: 's06-dotted-eighth', name: 'Dotted eighth, then sixteenth', lane: 'time', fret: 6, req: ['t-dotted', 's06-low-e'], mins: 4, start: 50, target: 84,
    why: 'A long-short pair that fills one beat. It gives a riff a bounce, and it is one of the most common feels in rock and metal.',
    how: [
      'Count "1 e and a". The long note lands on "1" and the short one lands on "a". The long note lasts three of the four sixteenths.',
      'Keep your hand moving in sixteenths and skip the strokes you do not play.',
      'Start slow. In bar two the short note changes pitch, so listen for it landing right before the next beat.',
    ],
    tab: [
      rep('8.(0:0pm) 16(0:0pm)', 4),
      '8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:5) 8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:0pm)',
      '8.(0:0pm) 16(0:3) 8.(0:5) 16(0:3) 8.(0:0pm) 16(0:3) 4(0:5)',
      '8.(0:5) 16(0:3) 8.(0:3) 16(0:0) 2(0:0)',
    ],
    amp: RIFF,
  }),
  drill({
    id: 's06-rests', name: 'Riffs with air', lane: 'time', fret: 6, req: ['s06-low-e'], mins: 4, start: 56, target: 100,
    why: 'What you leave out makes a riff. Rests give it a pulse, and the space is as tight as the notes when you stop the strings.',
    how: [
      'On a rest, stop the string with the palm of your picking hand. A ringing rest is a sloppy rest.',
      'Keep the arm moving down-up so the notes after a rest land on the right stroke.',
      'Count the eighths out loud, "1 and 2 and 3 and 4 and", and sing the rests as silent counts.',
    ],
    tab: [
      `${P} ${P} r8 8(0:3) ${P} r8 8(0:5) r8`,
      '4(0:0) r8 8(0:3) 4(0:5) r8 8(0:3)',
      `r8 ${P} r8 ${P} 8(0:3) 8(0:3) 4(0:5)`,
      `${P} ${P} ${P} r8 4(0:3) 4(0:0)`,
    ],
    amp: RIFF,
  }),
  drill({
    id: 's06-half-steps', name: 'Half-step tension riff', lane: 'fret', fret: 6, req: ['f-1234', 's06-low-e'], mins: 4, start: 56, target: 96,
    why: 'Two notes a fret apart sound dark and tense. Riffs use it constantly. This also trains one finger per fret on the low string.',
    how: [
      'Index on fret 1, middle on 2, ring on 3, pinky on 4. Do not slide your hand; each finger takes its own fret.',
      'Bars one and two are a tense two-note rock figure. Bars three and four crawl down a fret at a time.',
      'The open string sounds in bar one so you can hear how close the notes are.',
    ],
    tab: [
      `${rep(`${P} 8(0:1) ${P} 8(0:3)`, 2)}`,
      `${rep(`${PA} 8(1:1) ${PA} 8(1:3)`, 2)}`,
      '4(0:4) 4(0:3) 4(0:2) 4(0:1)',
      '4(0:3) 4(0:2) 4(0:1) 4(0:0)',
    ],
    amp: RIFF,
  }),
  drill({
    id: 's06-stab-riff', name: 'Chug and stab', lane: 'rhythm', fret: 6, req: ['s06-low-e', 's05-stabs'], mins: 4, start: 56, target: 100,
    why: 'A palm-muted chug that ends in a chord hit is the shape of countless riffs. It joins this stage to the power chords of the last.',
    how: [
      'Four palm-muted chugs, then take the palm off and let the chord ring. The chords are the same power-chord shape you know, now on the low strings.',
      'G5 sits at fret 3, A5 at fret 5. The shape does not change, only the position.',
      'Practise the move from G5 to A5: slide the whole hand up two frets and keep the shape.',
    ],
    tab: [
      `${rep(P, 4)} ${q(E5)} r4`,
      `${rep(P, 4)} ${q(G5)} ${q(A5)}`,
      `${rep(P, 4)} ${q(E5)} r4`,
      `${rep(P, 4)} ${h(E5)}`,
    ],
    amp: RIFF,
  }),
  ...tabPart(
    {
      id: 's06-gate', name: 'Low and Mean', fret: 6, collection: COL, start: 56, target: 96, req: ['s06-pedal', 's06-low-e'],
      extraReq: ['t-dotted', 's06-dotted-eighth', 's06-two-string', 's06-stab-riff'],
      why: 'An original riff in E that uses everything from this stage: an open-string pedal, a dotted bounce, a two-string answer and chord stabs.',
      gear: 'Crunch, bridge pickup. Palm-mute the open E notes.',
      amp: amp('cr', 6, 4, 1),
    },
    [
      {
        id: 's06-gate-1', name: 'Low and Mean: the pedal',
        how: [
          'Open low E palm-muted between each note on the A string: B, C, D, C, then back.',
          'The last bar ends with two power chords: G5 then A5. Slide the hand up two frets and keep the shape.',
        ],
        tab: [
          `${P} 8(1:2) ${P} 8(1:3) ${P} 8(1:5) ${P} 8(1:3)`,
          `${P} 8(1:2) ${P} 8(1:3) ${P} 8(1:2) 4(0:0)`,
          `${P} 8(1:2) ${P} 8(1:3) ${P} 8(1:5) ${P} 8(1:3)`,
          `${P} 8(1:2) ${P} 8(1:3) ${q(G5)} ${q(A5)}`,
        ],
      },
      {
        id: 's06-gate-2', name: 'Low and Mean: the dotted answer',
        how: [
          'Long open E, then a short note one sixteenth before the next beat. Hold the pulse in sixteenths with your picking hand.',
          'Bar two lands on the B-flat, the dark blue note, then falls to A. Bar four ends on a long E.',
        ],
        tab: [
          '8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:5) 8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:0pm)',
          '8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:5) 4(0:6) 4(0:5)',
          '8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:5) 8.(0:0pm) 16(0:3) 8.(0:0pm) 16(0:0pm)',
          '8.(0:0pm) 16(0:3) 8.(0:5) 16(0:3) 2(0:0)',
        ],
      },
      {
        id: 's06-gate-3', name: 'Low and Mean: the two-string line',
        how: [
          'A melody across the low E and A strings, in eighths with no palm muting. Let the notes ring clean.',
          'The picking stays down-up throughout, even over the rest in bars one and four.',
        ],
        tab: [
          '8(0:0) 8(0:3) 8(0:5) 8(1:2) 8(0:5) 8(0:3) 8(0:0) r8',
          '8(1:2) 8(1:5) 8(1:2) 8(0:5) 8(0:3) 8(0:5) 8(0:3) 8(0:0)',
          '8(0:0) 8(0:3) 8(0:5) 8(1:2) 8(0:5) 8(0:3) 8(0:0) r8',
          '8(0:5) 8(0:3) 8(0:0) r8 4(0:0) r4',
        ],
      },
      {
        id: 's06-gate-4', name: 'Low and Mean: the stabs',
        how: [
          'Four chugs, G5, A5. Then four chugs and a long E5 that rings to the end.',
          'Let the last chord ring. Count two beats of rest in your head before starting again.',
        ],
        tab: [
          `${rep(P, 4)} ${q(G5)} ${q(A5)}`,
          `${rep(P, 4)} ${h(E5)}`,
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's06-prowl', name: 'Two-String Prowl', fret: 6, collection: COL, start: 56, target: 96, req: ['s06-two-string', 's06-dotted-eighth'],
      extraReq: ['s06-rests'],
      why: 'A second original riff, this time in A on the A and D strings. The same ideas, moved over a string.',
      gear: 'Crunch, bridge pickup. Palm-mute the open A notes.',
      amp: amp('cr', 5, 5, 1),
    },
    [
      {
        id: 's06-prowl-1', name: 'Two-String Prowl: the walk',
        how: [
          'Open A palm-muted, then C, D and E climbing, back down. The E is the first note on the D string, 2nd fret.',
          'Move your hand as one, not note by note.',
        ],
        tab: [
          `${PA} ${PA} 8(1:3) 8(1:5) 8(2:2) 8(1:5) 8(1:3) ${PA}`,
          `${PA} ${PA} 8(1:3) 8(1:5) 8(2:2) 8(1:5) 4(1:3)`,
          '8(2:2) 8(2:2) 8(2:5) 8(2:2) 8(1:5) 8(1:3) 8(1:5) 8(1:3)',
          `4(1:3) ${PA} r8 4(1:0) r4`,
        ],
      },
      {
        id: 's06-prowl-2', name: 'Two-String Prowl: the dotted turn',
        how: [
          'The dotted bounce again, now on the A string. The short note is the pickup to the next long one.',
          'In bar two the short notes climb from C to the D string, 2nd fret. Move your hand as one piece.',
        ],
        tab: [
          '8.(1:0pm) 16(1:3) 8.(1:0pm) 16(1:5) 8.(1:0pm) 16(1:3) 8.(1:0pm) 16(1:0pm)',
          '8.(1:0pm) 16(1:3) 8.(1:5) 16(2:2) 4(2:5) 4(2:2)',
          '8.(1:0pm) 16(1:3) 8.(1:0pm) 16(1:5) 8.(1:0pm) 16(1:3) 8.(1:0pm) 16(1:0pm)',
          '4(1:5) 4(1:3) 2(1:0)',
        ],
      },
      {
        id: 's06-prowl-3', name: 'Two-String Prowl: the finish',
        how: [
          'Climb up to G, then walk down in quarter notes. Four chugs, an A5 stab and a long final chord.',
          'The A5 is open A and the D string 2nd fret: two strings, two fingers.',
        ],
        tab: [
          `${PA} ${PA} 8(1:3) 8(1:5) 8(2:2) 8(2:5) 8(2:2) 8(1:5)`,
          '4(1:3) 4(1:5) 4(1:3) 4(1:0)',
          `${rep(PA, 4)} 4(1:0 2:2) r4`,
          chord('1', ['1:0', '2:2', '3:2']),
        ],
      },
    ],
  ),
]

export const COLLECTIONS_06: Collection[] = [
  { key: COL, title: 'Riff pieces', by: 'Woodshed', stage: 6, tag: 'E standard', note: 'Two original riffs for stage 6. Low strings, palm-muted pedal notes, a dotted bounce and a few stabs.' },
]
