// Stage 1: Hello, guitar. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Holding the guitar and pick, the six strings, the first fretted notes, tuning, and what every knob on the Ibanez and the Blackstar does.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, drill, tabPart } from '../course-kit.ts'

const A = amp('cw', 3, 5, 5, 'Reverb: Room')

const drills: Item[] = [
  drill({
    id: 's01-tune-up', name: 'Tuning up', lane: 'voice', fret: 1, mins: 4, own: 2, amp: amp('cw', 2, 5, 5),
    why: 'A guitar that is out of tune makes every exercise sound wrong. The amp has a tuner built in, so check it at the start of every session.',
    how: [
      'Plug in with Volume low. Hold the REV button for one second: the tuner opens and the six Voice lights show which string it hears.',
      'Pluck the low E string. MOD red means sharp (too high), DLY green means in tune, REV red means flat (too low).',
      'Turn the tuning peg a little at a time and pluck again. Bring the note up to pitch from below if you can. Any button leaves the tuner.',
      'Do all six strings, E A D G B E, then go round again: tuning one string nudges the others, especially with a tremolo bridge.',
    ],
    tab: ['2(0:0) 2(1:0)', '2(2:0) 2(3:0)', '2(4:0) 2(5:0)'],
  }),
  drill({
    id: 's01-pick-grip', name: 'Pick grip and downstrokes', lane: 'pick', fret: 1, mins: 4, own: 2, start: 40, target: 70, amp: A,
    why: 'A loose, steady grip is the base of every picking pattern. Downstrokes come first because they are the easiest to keep even.',
    how: [
      'Pinch the pick between the pad of your thumb and the side of your bent index finger. Only a few millimetres of the tip should show.',
      'Rest your forearm on the guitar body. Strike the low E string with a downstroke on each click and let the pick pass just through the string.',
      'Bar two is the A string, bar three the D string, bar four walks up. Keep the hand loose: a tight grip makes a harsh sound.',
    ],
    tab: ['4(0:0) 4(0:0) 4(0:0) 4(0:0)', '4(1:0) 4(1:0) 4(1:0) 4(1:0)', '4(2:0) 4(2:0) 4(2:0) 4(2:0)', '4(0:0) 4(1:0) 4(2:0) 4(3:0)'],
  }),
  drill({
    id: 's01-open-strings', name: 'The six open strings', lane: 'pick', fret: 1, mins: 4, own: 2, req: ['s01-pick-grip'], start: 40, target: 70, amp: A,
    why: 'Every tab on this road names strings by number and notes by letter. These six names are the map: E A D G B E, from low to high.',
    how: [
      'Say each name as you play it: E, A, D, G, B, E. A phrase helps: Eddie Ate Dynamite, Good Bye Eddie.',
      'The thickest string is the low E and it is the lowest line in a tab. The thinnest is the high E.',
      'Pick each string with a downstroke and let it ring until the next click. Listen for a clear note with no buzz.',
      'Bar two climbs to the high E and comes back, bar three walks home to the low E.',
    ],
    tab: ['4(0:0) 4(1:0) 4(2:0) 4(3:0)', '4(4:0) 4(5:0) 4(4:0) 4(3:0)', '4(2:0) 4(1:0) 2(0:0)'],
  }),
  drill({
    id: 's01-first-frets', name: 'Your first fretted notes', lane: 'fret', fret: 1, mins: 5, own: 2, req: ['s01-open-strings'], start: 40, target: 70, amp: A,
    why: 'Pressing a string so it rings clean is the skill every chord and melody needs. Start with four frets on the thinnest string.',
    how: [
      'Press with the tip of your index finger just behind the 1st fret wire, not on top of it. Keep your thumb behind the neck.',
      'Use one finger per fret: index on 1, middle on 2, ring on 3, pinky on 4. Bars one to four add one fret at a time.',
      'If a note buzzes, move closer to the fret wire or press a little harder. If it sounds dead, a finger is touching a neighbouring string.',
      'Keep unused fingers hovering close above the strings. Slow and clean beats fast.',
    ],
    tab: [
      '4(5:0) 4(5:1) 4(5:0) 4(5:1)',
      '4(5:0) 4(5:2) 4(5:0) 4(5:2)',
      '4(5:0) 4(5:3) 4(5:0) 4(5:3)',
      '4(5:0) 4(5:4) 4(5:0) 4(5:4)',
      '4(5:1) 4(5:2) 4(5:3) 4(5:4)',
    ],
  }),
  drill({
    id: 's01-pickup-switch', name: 'The five-way switch', lane: 'voice', fret: 1, mins: 4, own: 2, req: ['s01-open-strings'], start: 40, target: 70,
    amp: amp('cw', 3, 5, 1), gear: 'Ibanez GRG170DX: five-way pickup switch. One bar per position, 1 to 5.',
    why: 'Each switch position picks a different pickup or pair, so the same string can sound sharp, thick, thin or warm. Learn them by ear.',
    how: [
      'Position 1 is the bridge humbucker (nearest the bridge). Position 3 is the middle single coil. Position 5 is the neck humbucker.',
      'Position 2 is the bridge humbucker\'s neck-side coil plus the middle single coil. Position 4 is the middle coil plus the neck humbucker\'s bridge-side coil.',
      'Play bar one with the switch at 1, bar two at 2, and so on up to bar five at 5. The notes are the same each time; only the tone changes.',
      'Listen for the trend: toward 1 is sharper and brighter, toward 5 is rounder and warmer.',
    ],
    tab: Array(5).fill('4(3:0) 4(4:0) 4(5:0) 4(4:0)'),
  }),
  drill({
    id: 's01-vol-tone', name: 'Volume and tone knobs', lane: 'voice', fret: 1, mins: 3, own: 2, req: ['s01-pickup-switch'],
    amp: amp('cw', 3, 5, 5), gear: 'Ibanez GRG170DX: one volume knob and one tone knob.',
    why: 'Two knobs on the guitar shape every note before it reaches the amp. Fading a note in and out shows what each one does.',
    how: [
      'Find them: the volume knob sits just above the five-way switch, and the tone knob is the one closer to the input jack.',
      'Pick the long note, then turn the volume knob down to zero and back up while it rings. Swell the next note the same way.',
      'With volume all the way up, turn the tone knob down slowly: the note gets darker and rounder. Turn it back up for bright and clear.',
      'The guitar knobs are separate from the amp knobs. Leave the amp alone while you do this.',
    ],
    tab: ['1(4:0)', '1(4:0)', '2(5:0) 2(5:0)', '2(5:0) 2(5:0)'],
  }),
  drill({
    id: 's01-amp-voices', name: 'The six amp Voices', lane: 'voice', fret: 1, mins: 5, own: 2, req: ['s01-open-strings'], amp: amp('cw', 3, 5, 4),
    gear: 'Blackstar ID:Core V4: the Voice knob has six settings. One bar per Voice.',
    why: 'The Voice knob picks the amp\'s basic sound, from clean to heavy. Playing the same line on all six teaches your ear what each is for.',
    how: [
      'Start on Clean Warm with Gain low and Volume at a level you can hear comfortably. Play the line in the tab.',
      'Turn the Voice knob one click at a time and play the same line on each. Clean Warm is a classic clean; Clean Bright is a boutique clean that breaks up when pushed.',
      'Crunch is a classic medium-gain crunch. Super Crunch is modern driven gain with more punch.',
      'OD 1 is a hot-rodded master-volume overdrive, smooth for solos. OD 2 is a tight, mid-boosted metal rhythm tone.',
    ],
    tab: Array(6).fill('4(1:0) 4(2:0) 4(3:0) 4(2:0)'),
  }),
  drill({
    id: 's01-gain-isf', name: 'Gain, Volume and ISF', lane: 'voice', fret: 1, mins: 4, own: 2, req: ['s01-amp-voices'], amp: amp('cr', 4, 5, 4),
    gear: 'Blackstar ID:Core V4: Gain, Volume and ISF knobs.',
    why: 'Three knobs change how a Voice behaves. Gain is how much overdrive, Volume is how loud, and ISF moves the feel from tight to woody.',
    how: [
      'Pick Crunch. Play the line while you turn Gain from low to high: more Gain is more overdrive, which changes the sound more than the loudness.',
      'Return Gain to about 4 and use Volume to set how loud you play. Keep it low enough that you can hear your own picking.',
      'Turn ISF left for the American feel (tight) and right for the British feel (woody). Play the line at each end and in the middle.',
      'Pick a spot you like on each Voice. Every item on the road gives you a starting setting.',
    ],
    tab: Array(4).fill('4(1:0) 4(2:0) 4(3:0) 4(2:0)'),
  }),
]

const lullaby = tabPart(
  {
    id: 's01-gate', name: 'Lullaby for six strings', fret: 1, collection: 's01-hello', own: 2, start: 40, target: 66,
    req: ['s01-open-strings', 's01-pick-grip', 's01-first-frets'],
    extraReq: ['s01-tune-up', 's01-pickup-switch', 's01-vol-tone', 's01-amp-voices', 's01-gain-isf'],
    amp: amp('cw', 2, 5, 5, 'Reverb: Plate'),
    why: 'An original lullaby on open strings and two fretted notes. When it is Solid, you can hold, tune and play the guitar and you know your gear.',
  },
  [
    {
      id: 's01-lull-1', name: 'Lullaby: rocking', how: [
        'Play every note with a downstroke and let it ring. The shape rocks: high, middle, low, middle.',
        'Say the string names as you go: E, B, G, B.',
      ],
      tab: ['4(5:0) 4(4:0) 4(3:0) 4(4:0)', '4(5:0) 4(4:0) 4(3:0) 4(4:0)', '4(5:0) 4(4:0) 2(3:0)'],
    },
    {
      id: 's01-lull-2', name: 'Lullaby: going down', how: [
        'The same rocking shape, now on the A, D and G strings. Keep your pick hand relaxed.',
        'Listen for a warm, round sound. Move the pickup switch to 5 if you like.',
      ],
      tab: ['4(3:0) 4(2:0) 4(1:0) 4(2:0)', '4(3:0) 4(2:0) 4(1:0) 4(2:0)', '4(3:0) 4(2:0) 2(1:0)'],
    },
    {
      id: 's01-lull-3', name: 'Lullaby: reaching up', how: [
        'Two fretted notes on the high E string: the 2nd fret with your middle finger, the 3rd with your ring finger.',
        'Press just behind the fret and let the note ring out before the next one.',
      ],
      tab: ['4(4:0) 4(5:0) 4(5:2) 4(5:0)', '4(4:0) 4(5:0) 4(5:3) 4(5:0)', '4(5:3) 4(5:2) 2(5:0)'],
    },
    {
      id: 's01-lull-4', name: 'Lullaby: sleep', how: [
        'A slow walk down the strings to the low E. Let the last note fade out as long as it lasts.',
        'Try the volume knob here: roll it down on the last note to fade it away.',
      ],
      tab: ['4(4:0) 4(3:0) 4(2:0) 4(1:0)', '2(1:0) 2(0:0)', '1(0:0)'],
    },
  ],
)

export const ITEMS_01: Item[] = [...drills, ...lullaby]

export const COLLECTIONS_01: Collection[] = [
  {
    key: 's01-hello', title: 'Hello, guitar', by: 'Woodshed course (original)', stage: 1, tag: 'E standard',
    note: 'An original lullaby on the open strings and two fretted notes. Slow and gentle, and every note is one you can name.',
  },
]
