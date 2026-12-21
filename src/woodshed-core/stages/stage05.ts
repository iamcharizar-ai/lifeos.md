// Stage 5: Rhythm. See core/stages.ts and docs/COURSE-BLUEPRINT.md
// Restaged old drills that this stage builds on: r-strum, p-palm, r-power.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { amp, chord, drill, rep, SHAPES, tabPart } from '../course-kit.ts'

const COL = 's05-rhythm'

// open chords (string:fret, string 0 = low E)
const EM = [...SHAPES.Em]
const AM = [...SHAPES.Am]
const A = [...SHAPES.A]
const D = [...SHAPES.D]
// power chords, root on the low strings: E5 = E B, A5 = A E, D5 = D A. The shape is the same one string up each time.
const E5 = ['0:0', '1:2']
const A5 = ['1:0', '2:2']
const D5 = ['2:0', '3:2']
// the same three, with the octave on top (index, ring, pinky)
const E5o = ['0:0', '1:2', '2:2']
const A5o = ['1:0', '2:2', '3:2']
const D5o = ['2:0', '3:2', '4:3']

/** downstroke of a chord: every string, one eighth note */
const dn = (c: string[]) => chord('8', c)
/** upstroke: the pick only catches the top three strings */
const up = (c: string[]) => chord('8', c.slice(-3))
/** a muted strum (a "chuck"): the strings are deadened, you hear the rhythm and not the chord */
const chuck = (c: string[]) => chord('8', c, 'pm')
const q = (c: string[], mark = '') => chord('4', c, mark)
/** one beat: down then up */
const du = (c: string[]) => `${dn(c)} ${up(c)}`
/** one beat: muted down then up */
const cu = (c: string[]) => `${chuck(c)} ${up(c)}`
/** a bar with the chucks on beats 2 and 4 */
const backbeat = (c: string[]) => `${du(c)} ${cu(c)} ${du(c)} ${cu(c)}`
/** a bar that starts on one long downstroke, then chucks on 2 and 4 */
const longdown = (c: string[]) => `${q(c)} ${cu(c)} ${du(c)} ${cu(c)}`
/** a light strum: the top three strings only */
const soft = (c: string[]) => chord('8', c.slice(-3))
/** a full-strength strum for an accent */
const hard = (c: string[]) => chord('8', c)

const CRUNCH = amp('cr', 5, 5, 2)
const CRUNCH_POWER = amp('cr', 5, 4, 1)

export const ITEMS_05: Item[] = [
  drill({
    id: 's05-eighths', name: 'Down-up eighths on one chord', lane: 'rhythm', fret: 5, mins: 4, start: 50, target: 90,
    why: 'A strumming arm that never stops is the base of all rhythm guitar. This is the plain version: no gaps, no changes, just steady eighths.',
    how: [
      'Hold E minor. Swing your arm down on the click and up between clicks, like a pendulum that never stops.',
      'The tab shows the upstrokes with fewer strings. That is how it feels: the pick only brushes the top three strings on the way up.',
      'Bar one is downstrokes only. Keep the same arm swing in bars two to four: the arm moves, the pick touches or misses.',
      'Count "1 and 2 and 3 and 4 and" out loud.',
    ],
    tab: [
      rep(q(EM), 4),
      rep(du(EM), 4),
      rep(du(EM), 4),
      `${rep(du(EM), 3)} ${q(EM)}`,
    ],
    amp: CRUNCH,
  }),
  drill({
    id: 's05-chuck', name: 'Muted strums on beats 2 and 4', lane: 'rhythm', fret: 5, req: ['s05-eighths', 'r-strum'], mins: 4, start: 50, target: 85,
    why: 'A strum that you choke is a drum hit made with a guitar. Chucks on 2 and 4 make a simple chord pattern feel like a groove.',
    how: [
      'Strum as before, but on a chuck relax your fretting fingers until the strings go dead, while the arm still swings through.',
      'Do not lift your fingers off the strings, only ease the pressure. Press again for the next downstroke.',
      'The chucks are written as muted chords. Bars three and four move to A minor and back to E minor.',
    ],
    tab: [
      `${q(EM)} ${q(EM, 'pm')} ${q(EM)} ${q(EM, 'pm')}`,
      backbeat(EM),
      backbeat(AM),
      backbeat(EM),
    ],
    amp: CRUNCH,
  }),
  drill({
    id: 's05-accent', name: 'Accent patterns', lane: 'rhythm', fret: 5, req: ['s05-eighths', 'r-strum'], mins: 4, start: 50, target: 90,
    why: 'Real rhythm playing is loud and soft hits in a pattern, not all strums the same. Accents are what make the same chord sound like a different groove.',
    how: [
      'Keep the arm swinging in eighths the whole time. A full-strength strum is an accent; a soft one only brushes the high strings.',
      'Bar one accents beats 1 and 3, bar two accents 2 and 4. Bar three puts accents on the "and" of 2 and 4. Bar four mixes all three.',
      'Say the accents out loud as you play: "ONE and two and THREE and four and".',
    ],
    tab: [
      `${hard(A)} ${soft(A)} ${soft(A)} ${soft(A)} ${hard(A)} ${soft(A)} ${soft(A)} ${soft(A)}`,
      `${soft(A)} ${soft(A)} ${hard(A)} ${soft(A)} ${soft(A)} ${soft(A)} ${hard(A)} ${soft(A)}`,
      `${soft(A)} ${soft(A)} ${soft(A)} ${hard(A)} ${soft(A)} ${soft(A)} ${soft(A)} ${hard(A)}`,
      `${hard(A)} ${soft(A)} ${soft(A)} ${hard(A)} ${soft(A)} ${soft(A)} ${hard(A)} ${soft(A)}`,
    ],
    amp: CRUNCH,
  }),
  drill({
    id: 's05-power-quarters', name: 'Power chords: one hit per beat', lane: 'rhythm', fret: 5, req: ['r-power', 's05-eighths'], mins: 4, start: 50, target: 100,
    why: 'E5, A5 and D5 are the same two-finger shape on three pairs of strings. Changing between them on the beat is the first real riff skill.',
    how: [
      'E5: open low E and the A string 2nd fret. A5: open A and the D string 2nd fret. D5: open D and the G string 2nd fret.',
      'Hit only the two strings. Your picking hand aims at the right pair each time, and your hand moves one string over, not up the neck.',
      'Look ahead: place your finger on the next shape the moment you have played the last hit.',
    ],
    tab: [
      `${q(E5)} ${q(E5)} ${q(A5)} ${q(A5)}`,
      `${q(E5)} ${q(A5)} ${q(D5)} ${q(A5)}`,
      `${q(D5)} ${q(D5)} ${q(A5)} ${q(E5)}`,
      `${q(E5)} ${q(A5)} ${q(D5)} ${q(E5)}`,
    ],
    amp: CRUNCH_POWER,
  }),
  drill({
    id: 's05-power-eighths', name: 'Power chords in eighths', lane: 'rhythm', fret: 5, req: ['s05-power-quarters'], mins: 4, start: 50, target: 95,
    why: 'Eighth-note power chords are the engine of rock rhythm. Now the change has to happen halfway through the bar, and the octave note is added.',
    how: [
      'Three strings per chord: index on the root, ring finger on the fifth, pinky one fret up on the next string for the octave (D5 needs the B string 3rd fret).',
      'Alternate down-up, but only strum the three strings. Use short strokes.',
      'In bars two and three the change comes on beat 3. Move during the last upstroke of the old chord.',
    ],
    tab: [
      rep(chord('8', E5o), 8),
      `${rep(chord('8', E5o), 4)} ${rep(chord('8', A5o), 4)}`,
      `${rep(chord('8', D5o), 4)} ${rep(chord('8', A5o), 4)}`,
      `${rep(chord('8', E5o), 4)} ${chord('2', E5o)}`,
    ],
    amp: CRUNCH_POWER,
  }),
  drill({
    id: 's05-stabs', name: 'Stop the chord dead', lane: 'rhythm', fret: 5, req: ['s05-power-quarters'], mins: 4, start: 50, target: 90,
    why: 'A silence is part of the riff. The picking hand has to stop the strings the instant a note ends, or every rest turns into mush.',
    how: [
      'Strike the chord, then lay the edge of your picking hand flat on the strings. Your fretting hand can stay put.',
      'Rests are written as r. Play nothing, but keep your arm or foot moving so you know where the next hit lands.',
      'Bar three has a short hit then a rest in each half. Bar four hits twice then rests for a full beat.',
    ],
    tab: [
      `${q(E5)} r4 ${q(E5)} r4`,
      rep(`${chord('8', E5)} r8`, 4),
      `${q(E5)} ${chord('8', E5)} r8 ${q(A5)} ${chord('8', A5)} r8`,
      `${chord('8', E5)} ${chord('8', E5)} r4 ${chord('8', A5)} ${chord('8', A5)} r4`,
    ],
    amp: CRUNCH_POWER,
  }),
  drill({
    id: 's05-pushed', name: 'Pushed chords: hit before the beat', lane: 'time', fret: 5, req: ['s05-power-eighths'], mins: 4, start: 50, target: 85,
    why: 'Rock riffs often land a chord on the "and" before a beat instead of on the beat. It is the first taste of syncopation and sounds more like a band.',
    how: [
      'Count "1, 2 and, 3 and, 4". The second hit lands on the "and" of 3, which is half a beat before beat 4.',
      'Hold the long chord for its full length, then play the short push and the beat-four chord.',
      'Tap your foot on every beat and let the pushed hit fall between two taps.',
    ],
    tab: [
      `${q(E5)} ${chord('4.', E5)} ${chord('8', E5)} ${q(E5)}`,
      `${q(A5)} ${chord('4.', A5)} ${chord('8', A5)} ${q(A5)}`,
      `${chord('4.', D5)} ${chord('8', D5)} ${chord('4.', A5)} ${chord('8', A5)}`,
      `${chord('4.', E5)} ${chord('8', E5)} ${chord('2', E5)}`,
    ],
    amp: CRUNCH_POWER,
  }),
  ...tabPart(
    {
      id: 's05-gate', name: 'Power Chord Rock', fret: 5, collection: COL, start: 56, target: 92, req: ['s05-power-eighths', 'p-palm'],
      extraReq: ['s05-stabs', 's05-pushed'],
      why: 'An original rock riff in E that uses everything from this stage: palm-muted chugs, power-chord changes, stabs and a pushed hit. Make it Solid and you can start learning riffs.',
      gear: 'Crunch, bridge pickup. Palm-mute the chugs.',
      amp: amp('cr', 6, 4, 1),
    },
    [
      {
        id: 's05-gate-1', name: 'Power Chord Rock: the chug',
        how: [
          'Rest the palm on the strings near the bridge for the four chugs, then lift it for the two quarter hits at the end of the bar.',
          'The change to A5 in bar three is the same shape one string up: move on the last chug.',
        ],
        tab: [
          `${rep(chord('8', E5o, 'pm'), 4)} ${q(E5o)} ${q(E5o)}`,
          `${rep(chord('8', E5o, 'pm'), 4)} ${q(E5o)} ${q(E5o)}`,
          `${rep(chord('8', A5o, 'pm'), 4)} ${q(A5o)} ${q(A5o)}`,
          `${rep(chord('8', E5o, 'pm'), 4)} ${q(E5o)} ${chord('8', E5o)} r8`,
        ],
      },
      {
        id: 's05-gate-2', name: 'Power Chord Rock: the climb',
        how: [
          'Quarter hits on A5, D5 then E5. Bar two uses the pushed hit from the drill: hit on the "and" of 3.',
          'Let the chord ring for its whole length, then change on the beat.',
        ],
        tab: [
          `${q(A5)} ${q(A5)} ${q(D5)} ${q(D5)}`,
          `${q(E5)} ${chord('4.', E5)} ${chord('8', E5)} ${q(E5)}`,
          `${q(A5)} ${q(A5)} ${q(D5)} ${q(D5)}`,
          `${chord('4.', E5)} ${chord('8', E5)} ${chord('2', E5)}`,
        ],
      },
      {
        id: 's05-gate-3', name: 'Power Chord Rock: the stops',
        how: [
          'Every rest is a stop: strike, then stop the strings with the picking hand, then wait.',
          'Bar four is four eighths in a row, then one held chord that you let ring out.',
        ],
        tab: [
          rep(`${chord('8', E5)} r8`, 4),
          `${q(A5)} r4 ${q(A5)} r4`,
          `${chord('8', D5)} r8 ${chord('8', D5)} r8 ${q(E5)} r4`,
          `${rep(chord('8', E5), 4)} ${chord('2', E5)}`,
        ],
      },
      {
        id: 's05-gate-4', name: 'Power Chord Rock: the finish',
        how: [
          'Six palm-muted chugs on E5, then open it up: a loud A5, then D5 and a final E5 held to the end.',
          'Lift the palm exactly on the A5 so the open chords sound big against the chugs.',
        ],
        tab: [
          `${rep(chord('8', E5o, 'pm'), 6)} ${q(A5o)}`,
          `${q(D5o)} ${q(A5o)} ${chord('2', E5o)}`,
        ],
      },
    ],
  ),
  ...tabPart(
    {
      id: 's05-groove', name: 'Muted Strum Groove', fret: 5, collection: COL, start: 56, target: 88, req: ['s05-chuck', 's05-accent'],
      extraReq: ['s05-eighths'],
      why: 'An original strummed groove on four open chords. The chucks on 2 and 4 carry the rhythm while your fretting hand just changes shapes.',
      gear: 'Crunch, bridge and middle pickup (position 2). Keep Gain moderate so the chucks stay clear.',
      amp: amp('cr', 4, 5, 2),
    },
    [
      {
        id: 's05-groove-1', name: 'Muted Strum Groove: Em and Am',
        how: [
          'Two bars of each chord. Bars two and four start on a long downstroke instead of a down-up.',
          'Chuck on 2 and 4 and keep the arm swinging the whole time.',
        ],
        tab: [backbeat(EM), longdown(EM), backbeat(AM), longdown(AM)],
      },
      {
        id: 's05-groove-2', name: 'Muted Strum Groove: D and back',
        how: [
          'D, then back through E minor. The D chord is four strings, so aim your first strum from the D string.',
          'Change on beat 1 of the bar and leave no gap in the arm swing.',
        ],
        tab: [backbeat(D), longdown(D), backbeat(EM), longdown(EM)],
      },
      {
        id: 's05-groove-3', name: 'Muted Strum Groove: round and out',
        how: [
          'Am, D, then E minor for two bars. The last bar is one big E minor chord: let it ring.',
          'Keep the arm swinging in the air during the ringing chord so the next pass starts on time.',
        ],
        tab: [backbeat(AM), backbeat(D), backbeat(EM), `${chord('1', EM)}`],
      },
    ],
  ),
]

export const COLLECTIONS_05: Collection[] = [
  { key: COL, title: 'Rhythm pieces', by: 'Woodshed', stage: 5, tag: 'E standard', note: 'Two original pieces for stage 5: a power-chord rock riff and a muted strum groove. Both need a steady arm and clean stops.' },
]
