// Stage 3: First chords. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Em, Am, E, A and D, each alone, then in two-chord changes, then in pieces. The old drill p-alt is restaged to this stage.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { SHAPES, amp, drill, strum4, tabPart } from '../course-kit.ts'

type Name = 'Em' | 'Am' | 'E' | 'A' | 'D'
/** one bar of one chord, strummed once per beat */
const bar = (c: Name) => strum4([...SHAPES[c]])
const bars = (...cs: Name[]) => cs.map(bar)
const A = amp('cw', 3, 5, 5, 'Reverb: Room')

// the picking pattern across a chord: bass note, then the G, B and high E strings up and back
const PICK: Record<Name, [string, string, string, string]> = {
  Em: ['0:0', '3:0', '4:0', '5:0'],
  Am: ['1:0', '3:2', '4:1', '5:0'],
  D: ['2:0', '3:2', '4:3', '5:2'],
  E: ['0:0', '3:1', '4:0', '5:0'],
  A: ['1:0', '3:2', '4:2', '5:0'],
}
const pick = (c: Name) => {
  const [r, g, b, e] = PICK[c]
  return [r, g, b, e, b, g, b, g].map((n) => `8(${n})`).join(' ')
}

const drills: Item[] = [
  drill({
    id: 's03-em', name: 'Em: your first chord', lane: 'rhythm', fret: 3, mins: 4, start: 40, target: 80, amp: A,
    why: 'Em needs only two fingers and all six strings ring, so it is the easiest chord to learn and a good test of a clean sound.',
    how: [
      'Put your middle finger on the A string, 2nd fret, and your ring finger on the D string, 2nd fret. All the other strings are open.',
      'Strum all six strings with a slow downstroke, one per click, and let the chord ring for the whole beat.',
      'If a string sounds dead, a finger is touching it. Arch your fingers more steeply and keep your thumb behind the neck.',
    ],
    tab: bars('Em', 'Em', 'Em', 'Em'),
  }),
  drill({
    id: 's03-am', name: 'Am: three fingers', lane: 'rhythm', fret: 3, mins: 4, req: ['s03-em'], start: 40, target: 80, amp: A,
    why: 'Am is the Em shape moved one string toward the thin strings, plus one finger on the B string. Your hand already knows most of it.',
    how: [
      'Index finger on the B string, 1st fret. Middle finger on the D string, 2nd fret. Ring finger on the G string, 2nd fret.',
      'Start your strum on the A string, so the low E string is left out. Strum down, one per click.',
      'Play Am, then take your hand off the neck and set it again. Do this a few times to learn the shape.',
    ],
    tab: bars('Am', 'Am', 'Am', 'Am'),
  }),
  drill({
    id: 's03-e', name: 'E: Em plus one finger', lane: 'rhythm', fret: 3, mins: 4, req: ['s03-em'], start: 40, target: 80, amp: A,
    why: 'E major is Em with one finger added. Hearing the difference between the two is your first taste of a major and a minor chord.',
    how: [
      'Make Em, then add your index finger on the G string, 1st fret. Your middle and ring fingers stay where they were.',
      'Strum all six strings, one downstroke per click. E should sound brighter and happier than Em.',
      'Play Em for a bar, then E for a bar, and listen to how one finger changes the mood.',
    ],
    tab: bars('E', 'E', 'E', 'E'),
  }),
  drill({
    id: 's03-a', name: 'A: three fingers in a row', lane: 'rhythm', fret: 3, mins: 4, req: ['s03-am'], start: 40, target: 80, amp: A,
    why: 'A major puts three fingers side by side on the 2nd fret. It is a tight squeeze at first, and the first chord that really tests your hand.',
    how: [
      'Index on the D string, middle on the G string, ring on the B string, all on the 2nd fret. Keep the high E string open.',
      'Strum from the A string down, leaving out the low E. If the high E string is muffled, tip your fingers up on their tips.',
      'Squeeze only enough to make the notes ring. Check each string one at a time if one sounds dead.',
    ],
    tab: bars('A', 'A', 'A', 'A'),
  }),
  drill({
    id: 's03-d', name: 'D: a small triangle', lane: 'rhythm', fret: 3, mins: 4, req: ['s03-a'], start: 40, target: 80, amp: A,
    why: 'D uses only the four thinnest strings, in a small triangle. It brings the third shape that you will see in a huge number of songs.',
    how: [
      'Index on the G string, 2nd fret. Ring on the B string, 3rd fret. Middle on the high E string, 2nd fret.',
      'Strum from the D string down, so the two lowest strings are left out. A downstroke on each click.',
      'Keep your wrist loose. If the high E is muted, lift your middle finger higher so it does not lean on the string.',
    ],
    tab: bars('D', 'D', 'D', 'D'),
  }),
  drill({
    id: 's03-ring-check', name: 'The clean-ring check', lane: 'fret', fret: 3, mins: 5, req: ['s03-d', 's03-e'], start: 40, target: 60, amp: A,
    why: 'Strumming hides a dead string. Picking each string of a chord one at a time shows you which finger to fix.',
    how: [
      'Make the chord, then pick its strings one by one from the lowest string it uses. Each note must ring clearly.',
      'Find the dead or buzzing string, and fix it by moving the finger closer to the fret or arching it more.',
      'One bar per chord: Em, Am, E, A, then D. Keep each shape held all the way through its bar.',
    ],
    tab: [
      '8(0:0) 8(1:2) 8(2:2) 8(3:0) 8(4:0) 8(5:0) 8(4:0) 8(3:0)',
      '8(1:0) 8(2:2) 8(3:2) 8(4:1) 8(5:0) 8(4:1) 8(3:2) 8(2:2)',
      '8(0:0) 8(1:2) 8(2:2) 8(3:1) 8(4:0) 8(5:0) 8(4:0) 8(3:1)',
      '8(1:0) 8(2:2) 8(3:2) 8(4:2) 8(5:0) 8(4:2) 8(3:2) 8(2:2)',
      '8(2:0) 8(3:2) 8(4:3) 8(5:2) 8(4:3) 8(3:2) 8(2:0) 8(3:2)',
    ],
  }),
  drill({
    id: 's03-change-1', name: 'Changes: Em to Am, E to A', lane: 'rhythm', fret: 3, mins: 5, req: ['s03-a', 's03-e'], start: 40, target: 70, amp: A,
    why: 'Changing chords on time is the real skill. These two pairs move the same shape across the neck, so the fingers travel as a group.',
    how: [
      'During the last beat of each bar, lift your fingers together and move to the next shape. Aim to land by beat 1.',
      'Em to Am: slide the two-finger shape across one string and add your index. E to A: the three fingers swap places.',
      'If you arrive late, slow down. A change that lands on beat 1 slowly is worth more than a fast one that stumbles.',
    ],
    tab: bars('Em', 'Am', 'Em', 'Am', 'E', 'A', 'E', 'A'),
  }),
  drill({
    id: 's03-change-2', name: 'Changes: A, D and E', lane: 'rhythm', fret: 3, mins: 5, req: ['s03-change-1', 's03-d'], start: 40, target: 70, amp: A,
    why: 'A, D and E are the classic three chords of old songs. The tab shuffles them so you practise every change among the three.',
    how: [
      'Look at the next shape before you play the last beat of the bar. Your eyes lead and your fingers follow.',
      'A to D: your fingers all shift. D to E: bring your fingers down to the low strings again.',
      'Keep the strum going on every beat, even if the chord on that beat is not clean yet. Time comes before cleanliness.',
    ],
    tab: bars('A', 'D', 'A', 'E', 'A', 'D', 'E', 'A'),
  }),
]

const sway = tabPart(
  {
    id: 's03-gate', name: 'Five-chord sway', fret: 3, collection: 's03-chords', start: 40, target: 70,
    req: ['s03-em', 's03-am'],
    extraReq: ['s03-e', 's03-a', 's03-d', 's03-ring-check', 's03-change-1', 's03-change-2'],
    amp: amp('cw', 3, 5, 5, 'Reverb: Room'),
    why: 'A slow piece that uses all five chords, with the changes you have practised. When it is Solid, you can play the open chords of a simple song.',
  },
  [
    {
      id: 's03-sway-1', name: 'Five-chord sway: Em and Am', how: [
        'Two bars of each chord. Strum one downstroke per click and let each ring.',
        'Make the change in the last beat of the second bar, so it lands on beat 1.',
      ],
      tab: bars('Em', 'Em', 'Am', 'Am'),
    },
    {
      id: 's03-sway-2', name: 'Five-chord sway: E and A', how: [
        'The same shape of change, a little brighter. Em became E, Am became A.',
        'Listen for the brightness: the major chords sound open, the minor ones darker.',
      ],
      tab: bars('E', 'E', 'A', 'A'),
    },
    {
      id: 's03-sway-3', name: 'Five-chord sway: A and D', how: [
        'The chord changes every bar now. Look at the next chord before you finish the last beat.',
        'Keep the strum steady. Do not stop to fix a chord: land it next time.',
      ],
      tab: bars('A', 'D', 'A', 'D'),
    },
    {
      id: 's03-sway-4', name: 'Five-chord sway: home', how: [
        'Em, Am, D and back to Em. Four different shapes in four bars.',
        'End with the last Em ringing for the whole bar and listen to it fade.',
      ],
      tab: bars('Em', 'Am', 'D', 'Em'),
    },
  ],
)

const picking = tabPart(
  {
    id: 's03-pick-chords', name: 'Picking the chords', fret: 3, collection: 's03-chords', start: 40, target: 66,
    req: ['p-alt', 's03-ring-check'],
    amp: amp('cw', 3, 5, 5, 'Reverb: Plate'),
    why: 'The same chords, played as a rolling pattern of single notes instead of a strum. It is your first picking pattern across a chord.',
  },
  [
    {
      id: 's03-pick-1', name: 'Picking the chords: Em and Am', how: [
        'Hold the whole chord shape down and pick the pattern: the bass note, then the G, B and high E strings up, and back down.',
        'Pick every eighth note down-up like the alternate picking drill, and let the notes blend together.',
      ],
      tab: [pick('Em'), pick('Am'), pick('Em'), pick('Am')],
    },
    {
      id: 's03-pick-2', name: 'Picking the chords: A and D', how: [
        'Each chord has a different bass note: the A string for A, the D string for D.',
        'Keep your pick hand rolling steadily, even while the fretting hand changes.',
      ],
      tab: [pick('A'), pick('D'), pick('A'), pick('D')],
    },
    {
      id: 's03-pick-3', name: 'Picking the chords: home', how: [
        'Em, Am, D and E: four bars, four bass notes. Land each bass note on beat 1.',
        'Slow it down until it runs without hesitation, then raise the click one notch at a time.',
      ],
      tab: [pick('Em'), pick('Am'), pick('D'), pick('E')],
    },
  ],
)

export const ITEMS_03: Item[] = [...drills, ...sway, ...picking]

export const COLLECTIONS_03: Collection[] = [
  {
    key: 's03-chords', title: 'First chords', by: 'Woodshed course (original)', stage: 3, tag: 'E standard',
    note: 'Original slow pieces built from Em, Am, E, A and D: first strummed one chord per bar, then picked as a rolling pattern.',
  },
]
