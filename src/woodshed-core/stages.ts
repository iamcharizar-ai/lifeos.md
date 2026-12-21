// The road: sixteen stages from "how to hold it" to modes, tapping and sweeps, then the songs you are working toward.
// `fret` on an item is its stage number. Stage 17-18 are the capstones (songs and showpieces).
// Each stage has one gate part (id `sNN-gate`): once it is Solid, the next stage's drills open.
export interface Stage {
  n: number
  name: string
  /** what you can do when you leave it */
  goal: string
  /** weeks of daily practice (about 25 minutes), measured by simulating perfect practice with tools/validate-course.mjs: real life is slower */
  weeks: number
  gate: string
}
const gate = (n: number) => `s${String(n).padStart(2, '0')}-gate`
export const STAGES: Stage[] = [
  { n: 1, name: 'Hello, guitar', goal: 'Hold it, tune it, read a chord box and a tab, make a clean sound on every string.', weeks: 7, gate: gate(1) },
  { n: 2, name: 'Single notes', goal: 'Play simple tunes on the top three strings in time, one finger per fret.', weeks: 8, gate: gate(2) },
  { n: 3, name: 'First chords', goal: 'Em, Am, E, A and D, and changing between them without stopping.', weeks: 8, gate: gate(3) },
  { n: 4, name: 'More chords', goal: 'C, G, Dm and the seventh chords; a three-chord song start to finish.', weeks: 8, gate: gate(4) },
  { n: 5, name: 'Rhythm', goal: 'Down-up strumming patterns, muting, accents, power chords and palm muting.', weeks: 6, gate: gate(5) },
  { n: 6, name: 'Riffs', goal: 'Low-string riffs, string crossing and dotted rhythms: real riffs from the first pieces.', weeks: 12, gate: gate(6) },
  { n: 7, name: 'Blues', goal: 'Shuffle rhythm, the twelve-bar form, slides, hammer-ons and pull-offs.', weeks: 6, gate: gate(7) },
  { n: 8, name: 'Pentatonic I', goal: 'The minor pentatonic box, bends and vibrato, your first licks.', weeks: 6, gate: gate(8) },
  { n: 9, name: 'Barre chords', goal: 'F, the E and A shapes, movable power chords, suspended chords.', weeks: 10, gate: gate(9) },
  { n: 10, name: 'The neck map', goal: 'Every note on the low strings, octaves, triads and the CAGED shapes.', weeks: 10, gate: gate(10) },
  { n: 11, name: 'Pentatonic II', goal: 'All five positions, major pentatonic, phrasing, soloing over a loop.', weeks: 17, gate: gate(11) },
  { n: 12, name: 'Scales and theory', goal: 'The major scale, intervals, keys and the chords built from them.', weeks: 22, gate: gate(12) },
  { n: 13, name: 'Fingerstyle', goal: 'Thumb and fingers, arpeggio patterns, Travis picking, a classical study.', weeks: 12, gate: gate(13) },
  { n: 14, name: 'Lead technique', goal: 'Legato, string skipping, speed, harmonics and double stops.', weeks: 14, gate: gate(14) },
  { n: 15, name: 'Modes and jazz basics', goal: 'Dorian, Mixolydian, ii-V-I, seventh-chord arpeggios, swing feel.', weeks: 10, gate: gate(15) },
  { n: 16, name: 'Advanced expression', goal: 'Tapping, sweeps, hybrid picking, odd time, transcribing by ear.', weeks: 14, gate: gate(16) },
]
export const stageOf = (n: number): Stage | undefined => STAGES[n - 1]
