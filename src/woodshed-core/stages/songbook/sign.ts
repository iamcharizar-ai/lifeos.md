// Songbook: sign. See docs/COURSE-BLUEPRINT.md and core/course-kit.ts (songPart).
// Source: the saved sheet Sign TABS.pdf (three pages, one overdriven guitar, 60 bars, E standard). The real title and artist are unknown.
// Tempo marks on the sheet: 150 (bars 1-9), 175 (from bar 10), 165 (from the middle of bar 17), 100 then 165 (bar 24), 155 (bar 28), 300 (bars 31-32),
// 175 (from bar 32), 90 (end of bar 39), 176 (bars 40-46), 180 (bar 47), 176 (bar 48 on), 185 (end of bar 57), 178 (bars 58-60).
// The song file's tempo is 175, the main riff tempo. Each phrase says what its own section is marked.
// Circled stacks on the sheet are one chord played all at once (written as one beat of six notes).
// Slide-ins from below (before the B string 8 in bars 13 and 36) are not written, only the notes. Bar 8 is an empty bar (a whole rest).
import type { Item } from '../../model.ts'
import type { Collection } from '../../collections.ts'
import { amp, songPart } from '../../course-kit.ts'

const MELODY = amp('cr', 4, 5, 3)
const RIFF = amp('sc', 6, 5, 1)

export const ITEMS_SIGN: Item[] = songPart(
  {
    id: 'sb-sign', name: 'Sign: the whole guitar part', fret: 12, collection: 'sb-sign',
    song: 'sign', track: 0, bars: [1, 60], start: 95, target: 175, own: 4, amp: RIFF,
    why: 'A long piece: a picked melody, a fast palm-muted 7 6 7 riff, dead-note stabs and a ladder of eight-stroke chords. It tests speed, muting and your pentatonic shapes.',
    req: ['p-alt', 'p-cross', 'p-palm', 'r-power', 'v-slide', 'f-shift', 'f-box', 't-sixteenth'],
  },
  [
    {
      id: 'sb-sign-1', name: 'Bars 1-6: the picked melody', from: 1, to: 6, start: 80, target: 150, amp: MELODY,
      how: [
        'Four quarter notes a bar, one note at a time, hopping strings. Bar 1: open D, G 2, high e 2, B 3. Bar 2: open A, D 2, open high e, B 2. Bar 3: A 2, D 4, e 2, B 3.',
        'Bars 4 to 6 climb: bar 4 is low E 2, A 4, B 2, G 2. Bar 5 is E 3, A 5, B 3, G 4. Bar 6 is E 5, A 7, B 5, G 6. Each bar is the last one moved up two frets.',
        'Use alternate picking and let each note ring until the next one. The sheet marks 150 for these bars.',
      ],
    },
    {
      id: 'sb-sign-2', name: 'Bars 7-12: the chord, the rest, the riff', from: 7, to: 12, start: 95, target: 175,
      how: [
        'Bar 7 is one six-string chord held all bar: low E 7, A 9, D 9, G 7, B 7, high e 7. Bar 8 is silent: count four beats. Bars 7 to 9 are marked 150 on the sheet.',
        'Bar 9: two quarter rests, then G string 7 6 7 palm-muted, then high e 5 with the palm lifted. Bars 10 to 12 move to 175 on the sheet.',
        'Bars 10 to 12 are the same bar three times: an eighth rest, G string 7 6 7 7 6 7 palm-muted, then high e 5. This 7 6 7 7 6 7 figure is the riff of the whole song.',
      ],
    },
    {
      id: 'sb-sign-3', name: 'Bars 13-18: riff variations and the stabs', from: 13, to: 18, start: 95, target: 175, own: 4,
      how: [
        'Bar 13: B string 8 then 7 (the sheet slides up into the 8), an eighth rest, G 7 6 7 muted, e 5, rest. Bars 14 and 15 are the full riff again: G 7 6 7 7 6 7, e 5, rest.',
        'Bar 16: G 7 and 6 muted, a stab on A D G at 5 7 7, two quarter rests, and a dead stroke on G D A. Bar 17 starts a new tempo: 165 on the sheet from about its second beat.',
        'Bar 17: dead strokes on G D A twice, the stab twice, the stab once more as a quarter, then dead strokes on the A string twice. Bar 18: dead, stab, dead, dead, stab, dead, dead, stab.',
        'Count bar 18 in threes: 3, 3, 2 eighths. The dead strokes are single A-string hits: keep them quiet and exact.',
      ],
    },
    {
      id: 'sb-sign-4', name: 'Bars 19-24: stabs, stacks and a slide pair', from: 19, to: 24, start: 90, target: 165, own: 4,
      how: [
        'Bar 19: dead stroke on G D A, then a half-note stab (E A D at 5 7 7), then three dead strokes on low E. Bar 20 is 3, 3, 2 again: two dead low E strokes, a stab, two dead, a stab, two dead.',
        'Bar 21: one stab, then a six-string chord for three and a half beats: low E 7, A 9, D 9, G 7, B 7, high e 7. Bars 22 and 23 are whole-bar chords: 5 7 7 6 5 5, then 3 5 5 4 3 3.',
        'Bar 24: the sheet says 100 here. Play G 12 and A 10 together and slide both down a fret to 11 and 9. Then two eighth rests and G 7 6 7 muted, then e 5. Tempo goes to 165.',
        'The slide is a single fret on two strings at once: use two fingers (or one, flattened) and keep the slide short and even.',
      ],
    },
    {
      id: 'sb-sign-5', name: 'Bars 25-30: the riff and the chord ladder', from: 25, to: 30, start: 90, target: 165,
      how: [
        'Bars 25 to 27: the riff three more times, G string 7 6 7 7 6 7 palm-muted, high e 5, an eighth rest. Keep the muting even from one bar to the next.',
        'Bar 28: G 7 and 6 muted, then the six-string chord 7 9 9 7 7 7 for three beats. The sheet marks 155 here, a little slower.',
        'Bars 29 and 30 are whole-bar chords: low E 5, A 7, D 7, G 6, B 5, high e 5, then 3 5 5 4 3 3. Change in one move; the shape slides down together.',
      ],
    },
    {
      id: 'sb-sign-6', name: 'Bars 31-36: stacks, riff, open E', from: 31, to: 36, start: 95, target: 175, own: 4,
      how: [
        'Bar 31 is the chord 5 7 7 6 5 5 held all bar. The sheet writes 300 here, so it is a very short moment: strum it once and let it ring. Bar 32 has two quarter rests, still at 300.',
        'Then in bar 32 the riff comes in at 175: G 7 6 7 muted, high e 5. Bars 33 to 35 are the full riff: G 7 6 7 7 6 7, e 5, rest.',
        'Bar 36: B string 8 then 7 (the sheet slides up into the 8), an eighth rest, an open E chord (0 2 2 on E A D) for one beat, then three dead strokes on low E.',
      ],
    },
    {
      id: 'sb-sign-7', name: 'Bars 37-42: dead strokes and the ladder starts', from: 37, to: 42, start: 95, target: 175, own: 4,
      how: [
        'Bar 37: three dead strokes on low E, then a stab (E A D at 3 5 5) for one beat, then three dead strokes. Bar 38: three dead strokes, then five stabs at 5 7 7.',
        'Bar 39: four stabs at 5 7 7, then three dead strokes on E A D. The sheet drops to 90 at the end of bar 39: the last stroke is a quarter note, so let it stop clean.',
        'Bars 40 to 42 are eight eighth-note stabs each, tempo 176: A D G B at 5 7 7 7 (bar 40), then six strings at 5 7 7 6 5 5 (bar 41), then 7 9 9 7 7 7 (bar 42).',
      ],
    },
    {
      id: 'sb-sign-8', name: 'Bars 43-48: the eight-stroke ladder, part one', from: 43, to: 48, start: 95, target: 176, own: 4,
      how: [
        'Every bar is eight eighth-note strokes on one chord shape. Bar 43: A 9, D 11, G 11, B 10, high e 9. Bar 44: D 9, G 7, B 8, high e 7. Bar 45: A 5, D 7, G 7, B 7.',
        'Bar 46: D 11, G 9, B 10, high e 9. Bar 47 is D 11, G 9, B 10, high e 12, marked 180. Bar 48 goes back to A 5, D 7, G 7, B 7 at 176.',
        'Practise the move between shapes with no picking first. Land every new shape on beat one, then pick eight even strokes.',
      ],
    },
    {
      id: 'sb-sign-9', name: 'Bars 49-54: the eight-stroke ladder, part two', from: 49, to: 54, start: 95, target: 176, own: 4,
      how: [
        'Bar 49: six strings at 5 7 7 6 5 5. Bar 50: 7 9 9 7 7 7. Bar 51: A 9, D 11, G 11, B 10, high e 9. Bar 52: D 9, G 7, B 8, high e 7. Eight strokes each.',
        'Bar 53: D 11, G 9, B 10, high e 9. Bar 54: D 9, G 11, B 12, high e 10. Mute the strings you are not playing with the side of your fretting fingers.',
        'These six bars are one long climb. Count the bars aloud so you do not lose your place in the pattern.',
      ],
    },
    {
      id: 'sb-sign-10', name: 'Bars 55-60: the climb ends, the riff returns', from: 55, to: 60, start: 95, target: 178, own: 4,
      how: [
        'Bar 55: D 11, G 9, B 10, high e 9. Bar 56: D 9, G 7, B 8, high e 10. Bar 57: D 11, G 9, B 10, high e 12 five times, then three eighth rests (the sheet marks 185).',
        'Bar 58 is marked 178: G 7 6 7 muted, e 5, a rest, G 7 6 7 muted. Bar 59: G 7 6 7, e 5, then G 7 6 7 7. All eighths.',
        'Bar 60: G 6 and 7, e 5, G 7 and 6, then the final A D G stab at 5 7 7 held for a dotted quarter. Let it ring out.',
      ],
    },
  ],
)

export const COLLECTION_SIGN: Collection | null = {
  key: 'sb-sign', title: 'Sign', by: 'Saved tab',
  note: 'Sign is the name of the saved file; the real song and artist are unknown. A picked melody, then a fast palm-muted 7 6 7 riff, dead-note stabs and a long ladder of chord strokes. It builds speed, muting and pentatonic shapes.',
  stage: 12, song: 'sign', tag: 'E standard',
}
