// Songbook: kick-back. See docs/COURSE-BLUEPRINT.md and core/course-kit.ts (songPart).
// Source: the saved sheet KICK BACK TABS.pdf (one overdriven guitar, 24 bars, quarter = 102, E standard).
// Every bar is sixteenths. Bar 21 is a short bar of 14 sixteenths (7/8) exactly as the sheet draws it.
// The sheet shows no bracket for the palm mutes, only three "P.M." labels (bar 12, bar 13 twice): they are written as single muted chords.
import type { Item } from '../../model.ts'
import type { Collection } from '../../collections.ts'
import { amp, songPart } from '../../course-kit.ts'

// The tone, from the tab author's own AmpliTube preset (see src/lib/rig.js, SONG_TONES): a Fender '65 Super Reverb style clean amp
// pushed by a Tube Screamer style overdrive, with a compressor and a noise gate in front and spring-style reverb at the end.
// On the Blackstar that is Clean Bright (it breaks up when pushed) with the Gain up, ISF toward American, and Spring reverb.
const CRUNCH = {
  ...amp('cb', 6, 3, 1, 'Reverb: Spring'),
  fxLevel: 2,
  note: 'Starting point for Gabriel Armenta’s cover, based on the supplied AmpliTube preset screenshots. For more sustain on the bends, optionally turn Gain up to 7; keep the dead strokes crisp. The knob values are an approximation for your Blackstar.',
}
const TONE = 'Use the same preset through the whole tab: Gabriel’s Fender-style clean amp is pushed by overdrive, so aim for bright crunch, not heavy metal distortion. The Rig screen explains the source effect chain. With no adjustable pedal-style noise gate in this setup, mute the strings you are not playing.'

export const ITEMS_KICK_BACK: Item[] = songPart(
  {
    id: 'sb-kick-back', name: 'Kick Back: the whole guitar part', fret: 14, collection: 'sb-kick-back',
    song: 'kick-back', track: 0, bars: [1, 24], start: 56, target: 102, own: 4, amp: CRUNCH, gear: TONE,
    why: 'A relentless sixteenth-note riff: dead strokes, two-note dyads, slides, harmonics and four unison bends. The picking hand never stops while the fretting hand mutes and jumps.',
    req: ['t-sixteenth', 'r-chug', 'p-palm', 'v-slide', 'v-bend-full', 'f-high', 'f-shift', 'v-pinch'],
  },
  [
    {
      id: 'sb-kick-back-1', name: 'Bars 1-2: the opening riff and the 14s', from: 1, to: 2, start: 56, target: 102,
      how: [
        'Bar 1: a muted stab on the top four strings, then high e 19 (let it slide off down the neck), then low E 6 6 6, A 4, low E 6, A 3. All sixteenths.',
        'Then low E 1, 5, 5, 3, 5, 6, a one-sixteenth rest, and a last low E 6. Keep the picking hand moving through the rest so the beat stays even.',
        'Bar 2: low E 6, A 4, low E 6, then four dead strokes on B and high e. Then 14 14 14 13 on both strings at once: flatten your index over both and stay relaxed.',
        'Finish with D and A 8 8 8, then G and D 6 6, then D and A 8 8. The 13 slides off the neck on the sheet.',
      ],
    },
    {
      id: 'sb-kick-back-2', name: 'Bars 3-5: dead strokes and dyads', from: 3, to: 5, start: 58, target: 102,
      how: [
        'Every X is a dead stroke across all six strings: lay the fretting hand flat. Bar 3: X, G and D 5 5, X, A and low E 8 8, X, D and A 7 7, X, D and A 7 7.',
        'Then D and A 5 5, 7 7, 8 8, 8 8, 8 8, then G and D 6 6, D and A 8 8, and a last X. Bar 4 is the same groove picked up one sixteenth further on: it opens on G and D 5 5.',
        'Bar 5 starts on X, D and A 7 7, X, 7 7, 5 5, 7 7, then 8 8 three times and G and D 6 6. Then D and A 8 8 (the D slides on into one more D 8).',
        'Bar 5 closes with a little line, one sixteenth each: B 11, G 10, G 9, D 10. Aim to land them in time.',
      ],
    },
    {
      id: 'sb-kick-back-3', name: 'Bars 6-8: stabs and the falling shape', from: 6, to: 8, start: 54, target: 102, own: 4,
      how: [
        'Bar 6: G 9, D 10, then a stab on B 6, G 6, D 8, three dead strokes across the top four strings, the stab again, three more dead strokes.',
        'Then three stabs of B 10, G 8, D 10, a dead stroke, and two more of those stabs. Bar 7 opens with that same B 10, G 8, D 10 stab.',
        'Bar 7 repeats the stab-and-dead pattern, then ends with a three-note shape (e, B, G) 14 13 14, then 13 12 13, then 12 11 12: down one fret at a time.',
        'Bar 8 opens on e 11, B 10, G 11, then e 9, B 9, G 10, then four dead strokes, the B 6 G 6 D 8 stab and the pattern again. Mute the unused strings with the picking hand.',
      ],
    },
    {
      id: 'sb-kick-back-4', name: 'Bars 9-11: slide line and harmonics', from: 9, to: 11, start: 50, target: 102, own: 4,
      how: [
        'Bar 9: after the usual stabs, a short line: G 5 with A 3, G 3 with A 1, D 7 with low E 5, D 4 with low E 2 (the A string is muted), then B 11 D 8, B 10 D 7, B 11 D 8 and e 10 G 7.',
        'Bar 10 starts with e 9 and G 6, e 10 and G 7 (B muted). Then single G notes: 9, 9 sliding up to 10 and back to 9, 7, 6, 9 sliding down to 7.',
        'Then D string 7, 5, 3, 5 sliding up to 7. The last sixteenth is a natural harmonic on e 5: touch the string lightly over the fret wire and pick.',
        'Bar 11: natural harmonics on 5 on B, G, D, G, e. Then B 6 G 7 D 8 three times, dead strokes, B 8 G 7 D 8, dead, dead, B 7 G 6 D 7, dead, dead.',
      ],
    },
    {
      id: 'sb-kick-back-5', name: 'Bars 12-14: high runs, mutes, unison bend', from: 12, to: 14, start: 52, target: 102, own: 4,
      how: [
        'Bar 12: two-note shapes on B and D with a muted G between: 15 and 12, 14 and 11, 13 and 10, 12 and 9, 11 and 8, a dead stroke, then 11 and 8 three times, 10 and 7, 11 and 8.',
        'Then power chords on low E, A, D: open E5 (0 2 2), then 2 4 4, then 4 6 6 three times; the middle one of those three is palm-muted.',
        'Bar 13: 4 6 6 on E, A, D, then A, D, G for 4 6 6 and 6 8 8, then four on E A D, 5 7 7, 7 9 9, four more 4 6 6, 2 4 4, a rest, 4 6 6. Palm-mute the 5th and 11th chords.',
        'Bar 14: rest, e 11 with B 14 bent a whole step up to match it (unison bend), rest, G D A 6 6 4, X, stabs 4 5 6 6 4 twice, X, D A E 7 7 5 three times, 5 5 6 7 7 5 twice, X, X, 6 6 4.',
      ],
    },
    {
      id: 'sb-kick-back-6', name: 'Bars 15-18: the stabs and the strummed bar', from: 15, to: 18, start: 56, target: 102,
      how: [
        'Bar 15: X, two stabs of 4 4 5 6 6 4 (e to low E), X, G D A 6 6 4 three times, 4 5 6 6 4 twice, X, X, D A E 4 4 2, X, 2 2 2 4 4 2 twice, X.',
        'Bar 16 is strummed sixteenths: five open E chords (0 2 2 1 0 0), six of x 0 2 2 2 x, then five of x 2 4 4 4 x (low E and high e muted). Change chord in time.',
        'Bar 17: x 2 4 4 4 x twice, X, G D A 6 6 4, X, 4 5 6 6 4 twice, X, D A E 7 7 5 three times, 5 5 6 7 7 5 twice, X, X, D A E 6 6 4.',
        'Bar 18: X, two six-string stabs, X, then a falling line on G and A: 13 and 11, 11 and 9, 9 and 7, 8 and 6, 9 and 7, 9 and 7. End with D 7 A 7 E 5 four times, then 6 6 4 twice.',
      ],
    },
    {
      id: 'sb-kick-back-7', name: 'Bars 19-21: the grind and the first bend', from: 19, to: 21, start: 58, target: 102,
      how: [
        'Bars 19 and 20 are three-string chords in sixteenths: 6 6 4, then 7 7 5, then 6 6 4. The set sits on D A E at the edges and on G D A in the middle: watch the string change.',
        'Bar 19: D A E 6 6 4 twice, G D A 6 6 4 seven times, D A E 7 7 5 four times, D A E 6 6 4 three times. Bar 20: one D A E, seven G D A, four 7 7 5, four 6 6 4.',
        'Bar 21 is a short bar of 14 sixteenths, not 16: seven G D A chords 6 6 4, a rest, then the unison bend: e 18 with B 21 bent a whole step up to it.',
        'Then D and A 8 8 three times, G and D 6 6, and D and A 8 8. The bar ends early, so the next bar starts on the next sixteenth.',
      ],
    },
    {
      id: 'sb-kick-back-8', name: 'Bars 22-24: groove again and four bends', from: 22, to: 24, start: 56, target: 102, own: 4,
      how: [
        'Bars 22 and 23 are bars 3 and 4 again: dead strokes alternate with G and D 5 5, A and E 8 8, D and A 7 7, then 5 5, 7 7, 8 8 three times and G and D 6 6.',
        'Bar 24 opens X, D and A 7 7, X, 7 7, then D and A 5 5, 7 7, then 8 8 three times, G and D 6 6, D and A 8 8.',
        'Close with four unison bends in a row, one sixteenth each: e 15 with B 18, e 16 with B 19, e 17 with B 20, e 18 with B 21. Bend the B string a whole step up each time. Last sixteenth is a rest.',
        'Get the pitch before you worry about the speed: bend to match the e string, hold, release, and move up one fret.',
      ],
    },
  ],
)

export const COLLECTION_KICK_BACK: Collection | null = {
  key: 'sb-kick-back', title: 'Kick Back', by: 'Kenshi Yonezu',
  note: 'Gabriel Armenta’s tab arrangement: nonstop sixteenths, dead strokes, dyads, slides and unison bends. Yewon’s cover is a separate performance reference, not the source of these tabs.',
  stage: 14, song: 'kick-back', tag: 'E standard',
  videoId: 's69ADgdgV3c', videoLabel: 'Gabriel Armenta · tab source',
  performanceId: 'epnuvyNj0FM', performanceLabel: 'Yewon · alternate cover',
}

