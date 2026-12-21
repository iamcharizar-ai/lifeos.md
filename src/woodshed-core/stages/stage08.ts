// Stage 8: Pentatonic I. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Restaged old items that arrive here: v-bend-half, v-vibrato, p-ring, t-sixteenth, bb-c1 (Bone Bottom: Clean Guitar 1).
//
// Everything here is A minor pentatonic, box 1, at the 5th fret (notes A C D E G):
//   low E string: 5 8   A string: 5 7   D string: 5 7   G string: 5 7   B string: 5 8   high e string: 5 8
// Fingers: index on fret 5, ring on 7, pinky on 8.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, drill, tabPart } from '../course-kit.ts'

const COL = 's08-pentatonic'

/** box 1 from the low A to the high C, lowest note first (12 notes) */
const BOX = ['0:5', '0:8', '1:5', '1:7', '2:5', '2:7', '3:5', '3:7', '4:5', '4:8', '5:5', '5:8']
const n = (dur: string, i: number, mark = '') => `${dur}(${BOX[i]}${mark})`
/** a run of box notes by index, one duration each: run('8', 0, 7) goes up, run('8', 7, 0) comes down */
const run = (dur: string, from: number, to: number) => {
  const out: string[] = []
  const step = from <= to ? 1 : -1
  for (let i = from; i !== to + step; i += step) out.push(n(dur, i))
  return out.join(' ')
}
const BOXAMP = amp('o1', 5, 5, 1)
const LEAD = amp('o1', 6, 5, 1, 'Delay: Tape')

export const ITEMS_08: Item[] = [
  drill({
    id: 's08-box1', name: 'Box 1: up and down', lane: 'fret', fret: 8, mins: 5, start: 50, target: 96,
    why: 'The minor pentatonic box is the shape under most rock and blues solos. Learn its fingers first, and play it in eighth notes up and back.',
    how: [
      'Index on the 5th fret. On strings with 5 and 7, use index and ring. On strings with 5 and 8, use index and pinky.',
      'Strict alternate picking, down on every click. Say the notes out loud: A C, D E, G A, C D, E G, A C.',
      'Keep every finger near the strings. Pull your hand slightly back if the pinky stretches.',
    ],
    tab: [
      run('8', 0, 7),
      `${run('8', 8, 11)} ${run('8', 10, 7)}`,
      `${run('8', 6, 1)} ${n('4', 0)}`,
    ],
    amp: BOXAMP,
  }),
  drill({
    id: 's08-roots', name: 'Box 1: find the roots', lane: 'fret', fret: 8, req: ['s08-box1'], mins: 4, start: 50, target: 90,
    why: 'Every note in the box is measured from A, the root. Knowing where the A notes are is how you know where you are on the neck.',
    how: [
      'The A notes are low E 5th fret, D string 7th fret and high e 5th fret. Find all three with your eyes before you play.',
      'Bars two and three are the scale from one A to the next. Say "root" out loud when you land on A.',
      'Land on every A with your index or ring finger, and let it ring.',
    ],
    tab: [
      `${n('4', 0)} ${n('4', 5)} ${n('4', 10)} ${n('4', 5)}`,
      `${run('8', 0, 4)} ${n('4.', 5)}`,
      `${run('8', 5, 9)} ${n('4.', 10)}`,
      `${n('4', 10)} ${n('4', 5)} ${n('2', 0)}`,
    ],
    amp: BOXAMP,
  }),
  drill({
    id: 's08-box1-threes', name: 'Box 1 in groups of three', lane: 'pick', fret: 8, req: ['s08-box1'], mins: 5, start: 50, target: 90,
    why: 'Groups of three turn a plain scale into a lick. It also trains your fingers and picking hand to cross the beat without losing it.',
    how: [
      'Three notes, step up one, three notes again. Notes one to three, two to four, three to five, and so on.',
      'The groups do not line up with the beat. Keep your foot on the click and ignore the offset.',
      'Bars one to three go up the box; bars four to six come back down.',
    ],
    tab: [
      ...[0, 1, 2].map((b) => {
        // 24 notes = 8 groups of three: take them eight at a time
        const all = Array.from({ length: 8 }, (_, g) => [g, g + 1, g + 2]).flat()
        return all.slice(b * 8, b * 8 + 8).map((i) => n('8', i)).join(' ')
      }),
      ...[0, 1, 2].map((b) => {
        const all = Array.from({ length: 8 }, (_, g) => [11 - g, 10 - g, 9 - g]).flat()
        return all.slice(b * 8, b * 8 + 8).map((i) => n('8', i)).join(' ')
      }),
    ],
    amp: BOXAMP,
  }),
  drill({
    id: 's08-lick1', name: 'Lick 1: the pull-off run', lane: 'voice', fret: 8, req: ['s08-box1', 'v-hammer'], mins: 4, start: 50, target: 90,
    why: 'Your first lick: three pull-offs down the box, each pair on one string. It sounds like a solo and it is only three finger flicks.',
    how: [
      'Pick the higher note of each pair and pull the finger off with a small downward flick to sound the lower note.',
      'Both notes should be the same volume. If the second is weak, flick harder, not slower.',
      'Bar three ends on one long A. Let it ring and add a little vibrato.',
    ],
    tab: [
      '8(5:8h) 8(5:5) 8(4:8h) 8(4:5) 8(3:7h) 8(3:5) 4(2:7)',
      '8(5:8h) 8(5:5) 8(4:8h) 8(4:5) 8(3:7h) 8(3:5) 8(2:7h) 8(2:5)',
      '1(2:7)',
    ],
    amp: LEAD,
  }),
  drill({
    id: 's08-lick2', name: 'Lick 2: slide up and answer', lane: 'voice', fret: 8, req: ['s08-lick1', 'v-slide'], mins: 4, start: 50, target: 90,
    why: 'Slides join two notes with no gap. In the box, a slide from the 5th to the 7th fret on one string is a ready-made phrase.',
    how: [
      'Slide with the same finger, with enough pressure to sound the notes the whole way. Land on the 7th fret, not past it.',
      'Bars one and two climb. Bar three slides on the A and D strings. Bar four comes back down to A.',
      'The slides have no rests: the note moves, the click does not.',
    ],
    tab: [
      '4(2:5) 8(3:5/) 8(3:7) 4(4:5) 4(3:7)',
      '8(3:5) 8(3:7) 8(4:5) 8(4:8) 4(4:5) 4(3:7)',
      '8(1:5/) 8(1:7) 8(2:5/) 8(2:7) 4(3:5) 4(2:7)',
      '4(3:7) 4(3:5) 2(2:7)',
    ],
    amp: LEAD,
  }),
  drill({
    id: 's08-lick3', name: 'Lick 3: the blues bend', lane: 'voice', fret: 8, req: ['s08-lick1', 'v-bend-half'], mins: 5,
    why: 'The C on the high e string bent up a half step, towards C-sharp, is the sound that makes a minor pentatonic phrase sound bluesy.',
    how: [
      'Play the 8th fret with your ring finger, with the middle and index fingers behind it. Bend until the note is exactly one fret higher: check by playing the 9th fret first.',
      'Hold the bend for a full beat, then release without picking again. The tie marks show pick, bend and release.',
      'Bar two is the same descent as lick one. Bar four is two quiet long notes.',
    ],
    tab: [
      '4(5:5) 4(5:8) 4(5:8~b50) 4(5:8~b0)',
      '8(5:8) 8(5:5) 8(4:8) 8(4:5) 8(3:7) 8(3:5) 4(2:7)',
      '4(5:8) 2(5:8~b50) 4(5:8~b0)',
      '2(4:8) 2(4:5)',
    ],
    amp: LEAD,
  }),
  drill({
    id: 's08-callresp', name: 'Call and response', lane: 'voice', fret: 8, req: ['s08-lick2', 's08-lick3'], mins: 5, start: 50, target: 88,
    why: 'Solos talk. Play a short phrase, leave a gap, and answer it. The silence is what turns a pile of notes into a conversation.',
    how: [
      'Play the call in the first two beats, then wait. Do not fill the gap: the click counts the rest.',
      'The response is the call turned upside down: it comes down where the call went up.',
      'Try inventing your own response with any notes in the box. Keep the gap the same length.',
    ],
    tab: [
      '8(2:7) 8(3:5) 8(3:7) 8(4:5) r2',
      'r2 8(4:5) 8(3:7) 8(3:5) 8(2:7)',
      '8(4:5) 8(4:8) 8(5:5) 8(5:8) r2',
      'r2 8(5:8) 8(5:5) 8(4:8) 8(4:5)',
    ],
    amp: LEAD,
  }),
  drill({
    id: 's08-box1-16', name: 'Box 1 in sixteenth notes', lane: 'time', fret: 8, req: ['s08-box1', 't-sixteenth'], mins: 4, start: 40, target: 66,
    why: 'Sixteenths are the next gear after eighths. Four notes per click, in the shape you already know, in short bursts that end on a held note.',
    how: [
      'Eight sixteenths, then a held note while you reset. Four per click: "1 e and a".',
      'Keep your wrist loose and the pick motion small. If your forearm tightens you are over your tempo.',
      'Bars one and three go up, bars two and four come down.',
    ],
    tab: [
      `${run('16', 0, 7)} ${n('2', 7)}`,
      `${run('16', 7, 0)} ${n('2', 0)}`,
      `${run('16', 4, 11)} ${n('2', 11)}`,
      `${run('16', 11, 4)} ${n('2', 4)}`,
    ],
    amp: BOXAMP,
  }),
  ...tabPart(
    {
      id: 's08-gate', name: 'First Solo in A Minor', fret: 8, collection: COL, start: 50, target: 80, req: ['s08-lick1', 's08-lick2'],
      extraReq: ['s08-lick3', 's08-callresp', 'v-vibrato', 'v-bend-half'],
      why: 'Sixteen bars built from the licks in this stage: a pull-off run, a slide, a bend, and a run up the box. A short, real solo that you can play over a backing track.',
      gear: 'OD 1 on the bridge pickup. A little tape delay helps hold the long notes.',
      amp: amp('o1', 6, 5, 1, 'Delay: Tape'),
    },
    [
      {
        id: 's08-gate-1', name: 'First Solo: the statement',
        how: [
          'Lick one: three pull-off pairs, then a long A. The second time through it carries on to the next pair.',
          'Bar two is the answer: a quarter-note rest and a short climb. Hold the last A in bar four.',
        ],
        tab: [
          '8(5:8h) 8(5:5) 8(4:8h) 8(4:5) 8(3:7h) 8(3:5) 4(2:7)',
          'r4 8(2:5) 8(2:7) 8(3:5) 8(3:7) 4(4:5)',
          '8(5:8h) 8(5:5) 8(4:8h) 8(4:5) 8(3:7h) 8(3:5) 8(2:7) 8(2:5)',
          '2(2:7) r2',
        ],
      },
      {
        id: 's08-gate-2', name: 'First Solo: the slide answer',
        how: [
          'Slides on the G string first, then on the A and D strings. Do not pause on a slide: it is a single movement.',
          'Bar four comes back down the box and lands on A. Keep the same finger for each slide.',
        ],
        tab: [
          '4(2:5) 8(3:5/) 8(3:7) 4(4:5) 4(3:7)',
          '8(3:5) 8(3:7) 8(4:5) 8(4:8) 4(4:5) 4(3:7)',
          '8(1:5/) 8(1:7) 8(2:5/) 8(2:7) 4(3:5) 4(2:7)',
          '4(3:7) 4(3:5) 2(2:7)',
        ],
      },
      {
        id: 's08-gate-3', name: 'First Solo: the bend',
        how: [
          'Two bends on the high C, one in bar one and one in bar three. Both are a half step up, held, then let down.',
          'Between them, a fast descent in eighths with no pulls.',
        ],
        tab: [
          '4(5:5) 4(5:8) 4(5:8~b50) 4(5:8~b0)',
          '8(5:8) 8(5:5) 8(4:8) 8(4:5) 8(3:7) 8(3:5) 4(2:7)',
          '4(5:8) 4(5:8~b50) 4(5:8~b0) 4(5:5)',
          '2(4:8) 2(4:5)',
        ],
      },
      {
        id: 's08-gate-4', name: 'First Solo: the climb and landing',
        how: [
          'A full run up the box, then back down in eighths. Strict down-up picking all the way.',
          'End on the low A and let it ring out for the whole last bar.',
        ],
        tab: [
          run('8', 0, 7),
          `${run('8', 8, 11)} ${n('8', 10)} ${n('8', 9)} ${n('8', 8)} ${n('8', 7)}`,
          `${run('8', 6, 1)} ${n('4', 0)}`,
          '1(0:5)',
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's08-answers', name: 'Questions and Answers', fret: 8, collection: COL, start: 50, target: 80, req: ['s08-callresp', 's08-lick3'],
      extraReq: ['s08-gate'],
      why: 'A slower solo built as three questions and three answers, with gaps. The space is what you practise: leaving it empty and playing the next phrase on time.',
      gear: 'OD 1 on the bridge or middle and bridge pickup (position 1 or 2), tape delay low.',
      amp: amp('o1', 5, 5, 2, 'Delay: Tape'),
    },
    [
      {
        id: 's08-answers-1', name: 'Questions and Answers: the first pair',
        how: [
          'The question comes down the box in four eighths and holds. The answer starts after two beats of rest and goes up.',
          'Play the question twice. The second answer is shorter and lands on D, then A.',
        ],
        tab: [
          '8(4:8) 8(4:5) 8(3:7) 8(3:5) 2(2:7)',
          'r2 8(2:5) 8(2:7) 8(3:5) 8(3:7)',
          '8(4:8) 8(4:5) 8(3:7) 8(3:5) 2(2:7)',
          'r2 4(3:7) 4(2:7)',
        ],
      },
      {
        id: 's08-answers-2', name: 'Questions and Answers: slides',
        how: [
          'Slides of two frets: G to A, C to D, then E to G and A to C on the thin strings.',
          'Bar four runs down the box and stops on D. Let it ring for two beats.',
        ],
        tab: [
          '4(2:5/) 4(2:7) 4(3:5/) 4(3:7)',
          'r4 8(4:5) 8(3:7) 4(3:5) 4(2:7)',
          '4(4:5/) 4(4:8) 4(5:5/) 4(5:8)',
          '8(5:8) 8(5:5) 8(4:8) 8(4:5) 2(3:7)',
        ],
      },
      {
        id: 's08-answers-3', name: 'Questions and Answers: the bend',
        how: [
          'The half-step bend returns. Hold it, let it down, and answer it with a short run.',
          'End on the low A. The piece ends on a quiet note so that it sounds finished.',
        ],
        tab: [
          '4(5:5) 4(5:8) 4(5:8~b50) 4(5:8~b0)',
          'r2 8(4:8) 8(4:5) 8(3:7) 8(3:5)',
          '4(5:8) 2(5:8~b50) 4(5:8~b0)',
          '4(3:5) 4(2:7) 2(0:5)',
        ],
      },
    ],
  ),
]

export const COLLECTIONS_08: Collection[] = [
  { key: COL, title: 'First solos', by: 'Woodshed', stage: 8, tag: 'E standard', note: 'Two original solos in A minor pentatonic, box 1. Licks with pull-offs, slides and half-step bends, and a lot of space to leave.' },
]
