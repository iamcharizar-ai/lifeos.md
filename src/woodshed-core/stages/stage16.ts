// Stage 16: Advanced expression. Two-hand tapping, three-string sweeps, hybrid picking, 5/4 and 7/8, transcribing by ear.
// There is no tapping mark in the notation: tapped notes are written as hammer-ons and pull-offs (h), and `how` says so.
// Sound: OD 2 for leads, Super Crunch for rhythm, clean for hybrid picking. Everything is in E standard.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, rep, tabPart } from '../course-kit.ts'

const COL = 's16-expression'
const LEAD = amp('o2', 6, 5, 1)
const LEAD_DLY = amp('o2', 6, 5, 1, 'Delay: Analogue')
const RHYTHM = amp('sc', 5, 5, 1)
const CLEAN = amp('cb', 3, 6, 2, 'Reverb: Spring')

/** tapped triplets on one string: tap the high fret, pull off to the middle one, pull off to the low one, repeat */
const tap3 = (s: number, hi: number, mid: number, lo: number, n = 4) => rep(`8t(${s}:${hi}h) 8t(${s}:${mid}h) 8t(${s}:${lo}h)`, n)
/** the same notes in sixteenths: tap, pull, pull, hammer back to the middle note */
const tap4 = (s: number, hi: number, mid: number, lo: number) => rep(`16(${s}:${hi}h) 16(${s}:${mid}h) 16(${s}:${lo}h) 16(${s}:${mid}h)`, 4)
/** a three-string sweep written as sixteenths: down across a, b, c, then back to b */
const sweep = (a: string, b: string, c: string) => rep(`16(${a}) 16(${b}) 16(${c}) 16(${b})`, 4)

// five-four and seven-eight power chords on the low three strings (string:fret)
const E5 = ['0:0', '1:2', '2:2']
const G5 = ['0:3', '1:5', '2:5']
const A5 = ['0:5', '1:7', '2:7']
const B5 = ['0:7', '1:9', '2:9']
const AM_CHORD = ['1:0', '2:2', '3:2', '4:1', '5:0']

export const ITEMS_16: Item[] = [
  drill({
    id: 's16-tap-basic', name: 'Two-hand tapping: tap, pull, pull', lane: 'voice', fret: 16, mins: 5, start: 50, target: 90,
    why: 'In tapping a finger of the picking hand hammers a note onto the string, so both hands play notes and a whole arpeggio rolls out of one gesture. It is the most showy move in this stage.',
    how: [
      'There is no mark for tapping in this tab, so each tapped note is written as a hammer-on (h). Tap with the tip of your index or middle finger, straight down, right behind the 12th fret wire.',
      'Pull the tapping finger off sideways, as if plucking, so the next note sounds. Your fretting hand holds the notes on frets 8 and 5.',
      'Bar one is Am on the high E string, bar two is Em on the B string. Bars three and four play the same notes in sixteenths. Mute the other strings with the fretting hand.',
    ],
    tab: [tap3(5, 12, 8, 5), tap3(4, 12, 8, 5), tap4(5, 12, 8, 5), tap4(4, 12, 8, 5)],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's16-tap-changes', name: 'Tapping through Am, Dm and Em', lane: 'voice', fret: 16, req: ['s16-tap-basic'], mins: 5, start: 50, target: 90,
    why: 'Tapping a single chord is a trick. Moving it through chords turns it into music. The fretting hand now has to shift position while the tapping hand keeps going.',
    how: [
      'The tapped notes are written as hammer-ons, as in the last drill. Each bar is a three-note arpeggio: the tapped note, then two pull-offs.',
      'Dm uses a high tap on fret 13 of the high E string. Em moves to the B string. Slide the fretting hand between bars, not during them.',
      'The last bar ends on a held A, tied across the beat. Let it ring out.',
    ],
    tab: [
      tap3(5, 12, 8, 5),
      tap3(5, 13, 10, 5),
      tap3(4, 12, 8, 5),
      `${rep('8t(5:12h) 8t(5:8h) 8t(5:5h)', 2)} 8t(5:12h) 8t(5:8h) 8t(5:5) 4(5:5~)`,
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's16-sweep3', name: 'Three-string sweeps', lane: 'pick', fret: 16, mins: 5, start: 50, target: 90,
    why: 'A sweep drags the pick across several strings in one stroke while the fretting finger rolls from note to note. Three strings is the place to start: it is fast but easy to control.',
    how: [
      'Each beat is four sixteenths: sweep down across three strings in one smooth stroke, then pick the middle string back up. Think of it as a slow strum.',
      'The fretting finger plays one string at a time: it lifts as the pick moves on, so only one note sounds at once. A dead pause between notes is the sign you are too slow.',
      'The four bars are Am, Am at fret 5, Dm and Em. Start at the slowest tempo and speed up only when every note is distinct.',
    ],
    tab: [
      sweep('3:2', '4:1', '5:0'),
      sweep('3:5', '4:5', '5:5'),
      sweep('3:7', '4:6', '5:5'),
      sweep('3:9', '4:8', '5:7'),
    ],
    collection: COL, amp: LEAD,
  }),
  drill({
    id: 's16-hybrid', name: 'Hybrid picking: pick plus fingers', lane: 'pick', fret: 16, mins: 5, start: 50, target: 100,
    why: 'Hybrid picking holds the pick and also plucks with the free fingers. The pick plays a low note and the fingers play the high ones, so skipping strings becomes easy.',
    how: [
      'Hold the pick as normal. Pick the open A string with the pick and pluck the high notes with your middle finger (m) or ring finger (a), keeping the pick steady.',
      'Where two notes are written together on the B and high E strings, pluck both at once with m and a.',
      'Bar four ends on a held Am chord. Strum it gently from low to high with the pick and let it ring.',
    ],
    tab: [
      '8(1:0) 8(4:1) 8(1:0) 8(5:0) 8(1:0) 8(4:1) 8(1:0) 8(5:0)',
      '8(1:0) 8(4:1 5:0) 8(1:0) 8(4:1 5:0) 8(1:0) 8(4:3 5:1) 8(1:0) 8(4:3 5:1)',
      '8(1:0) 8(5:5) 8(1:0) 8(5:7) 8(1:0) 8(5:8) 8(1:0) 8(5:7)',
      `8(1:0) 8(5:5) 8(1:0) 8(5:7) ${chord('2', AM_CHORD)}`,
    ],
    collection: COL, amp: CLEAN,
  }),
  drill({
    id: 's16-five-four', name: '5/4 groove: three plus two', lane: 'time', fret: 16, mins: 5, start: 60, target: 120, time: '5/4',
    why: 'Five beats to a bar is easiest to feel as three and two. It is the heartbeat of many famous odd-time tunes and a good first step out of four.',
    how: [
      'Count 1 2 3 4 5 and feel it as 3 plus 2: the accent falls on 1 and again on 4. Tap your foot on every count.',
      'Bar one is the groove: the open E for three counts, then G for two. Mute the quiet notes with the palm. Bar two plays the same groove in eighths.',
      'Bar three uses power chords: three counts of E5, two of G5. Bar four ends on A.',
      'The click is a quarter note, so it falls on each of the five counts. The bar is five clicks long.',
    ],
    tab: [
      '4(0:0) 4(0:0pm) 4(0:0pm) 4(0:3) 4(0:3pm)',
      '8(0:0) 8(0:0pm) 8(0:0pm) 8(0:0pm) 8(0:0pm) 8(0:0pm) 8(0:3) 8(0:3pm) 8(0:3pm) 8(0:3pm)',
      `${chord('2.', E5)} ${chord('2', G5)}`,
      '4(0:0pm) 4(0:0pm) 4(0:0pm) 8(0:3) 8(0:3) 4(0:5)',
    ],
    collection: COL, amp: RHYTHM,
  }),
  drill({
    id: 's16-seven-eight', name: '7/8: two, two, three', lane: 'time', fret: 16, req: ['s16-five-four'], mins: 5, start: 60, target: 110, time: '7/8',
    why: 'Seven eighth notes to a bar feels like a limp that keeps its balance. Count it as 2 plus 2 plus 3 and it settles into a groove.',
    how: [
      'Count the eighths out loud: 1 2, 1 2, 1 2 3. Stress each group start. Bars one and two use 2+2+3, and bar three uses 3+2+2.',
      'The click is a quarter note, so bar one starts on a click and bar two starts between clicks. That is normal: count the eighths and let the click guide you only loosely.',
      'Bar four plays the groove as power chords and ends on a dotted quarter, three eighths long.',
    ],
    tab: [
      '8(0:0) 8(0:0pm) 8(0:3) 8(0:3pm) 8(0:5) 8(0:5pm) 8(0:5pm)',
      `${chord('8', E5)} 8(0:0pm) ${chord('8', G5)} 8(0:3pm) ${chord('8', A5)} 8(0:5pm) 8(0:5pm)`,
      '8(0:0) 8(0:0pm) 8(0:0pm) 8(0:3) 8(0:3pm) 8(0:5) 8(0:5pm)',
      `${chord('4', E5)} ${chord('4', G5)} ${chord('4.', E5)}`,
    ],
    collection: COL, amp: RHYTHM,
  }),
  drill({
    id: 's16-transcribe', name: 'Work it out by ear: a short riff', lane: 'fret', fret: 16, mins: 6, start: 60, target: 100,
    why: 'Working out a riff by ear is the skill that lets you learn anything you hear. Start with a short one on one string, and use the tab only to check your answer.',
    how: [
      'Try without the tab first. Press play, loop one bar, and hum the notes. The whole riff is on the low E string.',
      'Find each note by trying frets from 0 to 7 until the pitch matches. Write down the frets you find, then check them against the tab.',
      'Bar two begins like bar one. Spot the repeat before you work it out, and you only have to find the ending.',
    ],
    tab: [
      '8(0:0) 8(0:0) 8(0:3) r8 8(0:5) 8(0:3) 8(0:0) r8',
      '8(0:0) 8(0:0) 8(0:3) r8 8(0:5) 8(0:7) 4(0:5)',
    ],
    collection: COL, amp: amp('sc', 4, 5, 1),
  }),
  ...tabPart(
    {
      id: 's16-gate', name: 'Aurora: a showpiece', fret: 16, collection: COL, start: 50, target: 90,
      req: ['s16-tap-basic', 's16-tap-changes'], amp: LEAD_DLY,
      why: 'A showpiece in A minor that uses tapping, a sweep and hybrid picking, with a tapped finish. It is short and shows off everything this stage taught. It also prepares you for the final boss.',
      how: [
        'Play it from the first bar to the last without stopping, with the click.',
        'Tapped notes are written as hammer-ons. Each section uses a different technique, so take a breath at each change.',
        'Log it clean only when every phrase sounded as good as the drill it came from.',
      ],
    },
    [
      {
        id: 's16-gate-1', name: 'Aurora: the tapped opening',
        how: ['Tapped arpeggios through Am and Dm, then Em and Am in sixteenths.', 'Each tapped note is written as a hammer-on. Mute the strings you are not tapping.'],
        tab: [tap3(5, 12, 8, 5), tap3(5, 13, 10, 5), tap4(4, 12, 8, 5), tap4(5, 12, 8, 5)],
      },
      {
        id: 's16-gate-2', name: 'Aurora: the sweeps', req: ['s16-gate-1', 's16-sweep3'],
        how: ['Four sweep bars: Am at fret 5, Dm, Em and open Am.', 'Think of each beat as one stroke down and one back up on the middle string.'],
        tab: [
          sweep('3:5', '4:5', '5:5'),
          sweep('3:7', '4:6', '5:5'),
          sweep('3:9', '4:8', '5:7'),
          sweep('3:2', '4:1', '5:0'),
        ],
      },
      {
        id: 's16-gate-3', name: 'Aurora: the hybrid groove', req: ['s16-gate-2', 's16-hybrid'], amp: CLEAN,
        how: ['Change to a clean sound for this phrase. The pick plays the A string and the fingers play the high notes.', 'The last bar ends on a held Am chord.'],
        tab: [
          '8(1:0) 8(4:1) 8(1:0) 8(5:0) 8(1:0) 8(4:1) 8(1:0) 8(5:0)',
          '8(1:0) 8(4:1 5:0) 8(1:0) 8(4:1 5:0) 8(1:0) 8(4:3 5:1) 8(1:0) 8(4:3 5:1)',
          '8(1:0) 8(5:5) 8(1:0) 8(5:7) 8(1:0) 8(5:8) 8(1:0) 8(5:7)',
          `8(1:0) 8(5:5) 8(1:0) 8(5:7) ${chord('2', AM_CHORD)}`,
        ],
      },
      {
        id: 's16-gate-4', name: 'Aurora: the finale', req: ['s16-gate-3'],
        how: ['An open Am sweep, then tapped Dm and Em, and a final Am chord left ringing.', 'Back on the lead sound. Hold the last chord until it dies.'],
        tab: [
          sweep('3:2', '4:1', '5:0'),
          tap3(5, 13, 10, 5),
          tap3(4, 12, 8, 5),
          chord('1', AM_CHORD),
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's16-lanterns', name: 'Five Lanterns: a 5/4 piece', fret: 16, collection: COL, time: '5/4', start: 60, target: 120,
      req: ['s16-five-four'], amp: RHYTHM,
      why: 'A short piece in five beats to the bar: a power-chord groove, a lead line over it, and a quiet bass ending. Play it after you can count the 3 plus 2 without thinking.',
      how: [
        'Play it from the first bar to the last without stopping, with the click.',
        'Count 1 2 3 4 5 and keep the 3 plus 2 accent all the way through.',
        'Log it clean only when you never lost the count, even in the quiet bars.',
      ],
    },
    [
      {
        id: 's16-lanterns-1', name: 'Five Lanterns: the groove',
        how: ['Power chords on 1 and 3, quiet muted pairs between, and a different chord on beat five each time.', 'Beat five goes to G5, A5, G5 and then B5, which pulls toward Em.'],
        tab: [
          `${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', G5)}`,
          `${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', A5)}`,
          `${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', G5)}`,
          `${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', E5)} 8(0:0pm) 8(0:0pm) ${chord('4', B5)}`,
        ],
      },
      {
        id: 's16-lanterns-2', name: 'Five Lanterns: the melody',
        how: ['A lead line in E minor pentatonic: E G A B D E. Play it clean and singing on the high strings.', 'The last bar is a held E5 for four counts, then a rest.'],
        tab: [
          '4(5:0) 8(5:3) 8(5:5) 4(5:7) 4(5:5) 4(5:3)',
          '4(5:7) 8(5:10) 8(5:7) 4(5:5) 4(5:3) 4(5:0)',
          '8(4:3) 8(4:5) 8(5:0) 8(5:3) 4(5:5) 4(5:3) 4(5:0)',
          `${chord('1', E5)} r4`,
        ],
      },
      {
        id: 's16-lanterns-3', name: 'Five Lanterns: bass and ending',
        how: ['A low-string walk in quarters, then eighths, then the power chords climbing and falling.', 'End on one E5 held for the whole bar, then a last low E.'],
        tab: [
          '4(0:0) 4(0:3) 4(0:5) 4(0:3) 4(0:0)',
          '8(0:0) 8(0:0) 8(0:3) 8(0:3) 8(0:5) 8(0:5) 8(0:3) 8(0:3) 8(0:0) 8(0:0)',
          `${chord('4', E5)} ${chord('4', G5)} ${chord('4', A5)} ${chord('4', G5)} ${chord('4', E5)}`,
          `${chord('1', E5)} 4(0:0)`,
        ],
      },
    ],
  ),
]

export const COLLECTIONS_16: Collection[] = [
  {
    key: COL, title: 'Advanced expression', by: 'Woodshed course (original pieces)', stage: 16, tag: 'E standard, OD 2',
    note: 'Tapping, sweeps and hybrid picking in a showpiece, then a piece in 5/4. Tapped notes are written as hammer-ons: there is no tapping mark in this notation.',
  },
]
