// Songbook: sgop. See docs/COURSE-BLUEPRINT.md and core/course-kit.ts (songPart).
// Source: the saved sheet SGOP Tabs.pdf (one overdriven guitar, 18 bars, quarter = 120, E standard).
// Gabriel Armenta's Hacking to the Gate cover links a PDF with the same filename; the exact transcription has not been independently verified.
// Every bar is sixteenth notes (rests included). Palm mutes follow the P.M. brackets drawn on the sheet. A dead stroke (X) is written as a muted note on each string drawn.
// The sheet slides into the low E 16 (bars 1, 3, 4) and into the D string 5 (bar 4) from below: those slide-ins are not written, only the notes.
// Bar 18 is drawn with only six sixteenths: it is padded with rests to make a full 4/4 bar.
import type { Item } from '../../model.ts'
import type { Collection } from '../../collections.ts'
import { amp, songPart } from '../../course-kit.ts'

const CRUNCH = { ...amp('sc', 6, 4, 1), note: 'Suggested tight rock rhythm tone: bridge humbucker, moderate gain, no ambience so the muted strokes stay distinct. This is an approximation, not the guitarist’s exact gear.' }

export const ITEMS_SGOP: Item[] = songPart(
  {
    id: 'sb-sgop', name: 'Hacking to the Gate: saved guitar part', fret: 11, collection: 'sb-sgop',
    song: 'sgop', track: 0, bars: [1, 18], start: 60, target: 120, own: 4, amp: CRUNCH,
    why: 'Non-stop sixteenth-note power chords with palm mutes and dead strokes between them. It builds a fast, quiet picking hand and clean shape changes.',
    req: ['t-sixteenth', 'p-palm', 'r-power', 'v-slide', 'r-chug', 'f-shift'],
  },
  [
    {
      id: 'sb-sgop-1', name: 'Bars 1-2: the opening riff', from: 1, to: 2, start: 60, target: 120,
      how: [
        'Bar 1 opens with low E 16 (the sheet slides up into it), then A D G at 5 7 7 (the A string slides down to 4), D 7, then 5 5 3. One rest, then seven A D G chords at 2 5 4: six muted, one open.',
        'Finish bar 1 with three chords at 1 3 3. Keep your picking hand moving without a pause: the rest is a gap in sound, not in the strumming.',
        'Bar 2: one more 1 3 3 chord four times, then seven on E A D at 0 3 2, then five at 3 5 5. Palm-mute the 3 5 5 chords through the bar line into bar 3.',
      ],
    },
    {
      id: 'sb-sgop-2', name: 'Bars 3-4: stabs and the single-note lick', from: 3, to: 4, start: 60, target: 120,
      how: [
        'Bar 3: two more 3 5 5 chords, then A D G stabs at 4 7 6: two, a dead stroke (X), one, a dead stroke, one. A dead stroke mutes all six strings. Two rests follow.',
        'Then low E 16, and the little line on the G string: 7 5 6 7, one sixteenth each. A last rest finishes the bar.',
        'Bar 4: A string 5 7 8, a rest, D 5, A 3, two rests, low E 16, then A D G 5 7 7, two dead strokes, E A D 1 3 3, a dead stroke, and 5 7 7 twice.',
      ],
    },
    {
      id: 'sb-sgop-3', name: 'Bars 5-6: chord groove and dead hits', from: 5, to: 6, start: 60, target: 120,
      how: [
        'Bar 5: A D G 5 7 7, rest, 5 7 7, 3 5 5. Then four E A D chords at 3 5 5, a dead stroke, four A D G chords at 3 5 5, a dead stroke, and two E A D chords at 5 7 7.',
        'Bar 6: one more 5 7 7, a dead stroke, five E A D chords at 1 3 3, and a dead stroke. The dead strokes must stay silent: lay the whole hand flat across the strings.',
        'Bar 6 ends with seven palm-muted A D G chords at 1 3 3, then one open 3 5 5. Mute while you play the seven, then lift your palm for the last one.',
      ],
    },
    {
      id: 'sb-sgop-4', name: 'Bars 7-8: the muted climb', from: 7, to: 8, start: 60, target: 120,
      how: [
        'Bar 7 is one long palm-muted run: six A D G chords at 3 5 5, then seven E A D chords at 5 7 7. Two shapes, one steady right hand.',
        'It ends with a dead stroke and two open A D G chords at 5 7 7. The palm mute lifts for those last two.',
        'Bar 8 is the groove of bar 5 again: the same chords and dead strokes in the same places. If bar 5 is clean, this one is free.',
      ],
    },
    {
      id: 'sb-sgop-5', name: 'Bars 9-10: grooves then open A chords', from: 9, to: 10, start: 60, target: 120,
      how: [
        'Bar 9 is bar 6 again: 5 7 7, a dead stroke, five at 1 3 3, a dead stroke, and seven muted A D G chords at 1 3 3, then 3 5 5.',
        'Bar 10: four palm-muted A D G chords at 3 5 5, then an A shape: A open, D 2, G 2, B 2, with low E and high e muted (X).',
        'Then dead stroke, 1 3 3 twice (E A D), dead, A shape twice, dead, 3 5 5 twice (E A D), dead, and the A shape again to start bar 11. Mute the outer strings with the fretting hand.',
      ],
    },
    {
      id: 'sb-sgop-6', name: 'Bars 11-14: the chopping chords', from: 11, to: 14, start: 56, target: 120, own: 4,
      how: [
        'Bar 11: the A shape, a rest, then E A D 5 7 7 twice, a dead stroke, 3 5 5, dead, 0 2 2, dead. Five E A D chords at 1 3 3, a dead stroke, and A D G 5 7 7.',
        'Bar 12 continues: 5 7 7 (A D G) then dead stroke, 3 5 5 twice, dead, 3 5 5 on A D G twice, dead, dead, two of 2 5 4, dead, dead, 5 7 7 twice, dead.',
        'Bar 13 repeats the shapes: 3 5 5, dead, 0 2 2, dead, five 1 3 3, dead, two 5 7 7 (A D G), dead, two 3 5 5, dead. Bar 14: two 5 7 7, two dead, two 4 7 6, two dead, two 5 7 7.',
        'Bar 14 ends: dead, 3 5 5, dead, 0 2 2, dead, 1 3 3. Learn this as pairs of chords with a dead stroke after them. Pick the pairs apart slowly first.',
      ],
    },
    {
      id: 'sb-sgop-7', name: 'Bars 15-18: the long pairs and the ending', from: 15, to: 18, start: 56, target: 120, own: 4,
      how: [
        'Bar 15: four more E A D 1 3 3, a dead stroke, A D G 5 7 7 twice, dead, E A D 3 5 5 twice, dead, A D G 3 5 5 twice, two dead, then the first A D G 2 5 4.',
        'Bar 16: a second 2 5 4, two dead strokes, E A D 5 7 7 twice, dead, 3 5 5, dead, 0 2 2, dead, five 1 3 3, dead. Bar 17: A D G 5 7 7 twice, dead, E A D 3 5 5 twice, dead, five E A D 5 7 7, two dead.',
        'Bar 17 ends with G string 5 twice and a dead stroke on the top three strings. Bar 18: B string 8, a dead stroke, D 5, a dead stroke, then D 5 sliding up to D 7.',
        'The sheet draws bar 18 with only six sixteenths and then stops. Here it is padded with rests to fill the bar, so let the last 7 ring out and finish.',
      ],
    },
  ],
)

export const COLLECTION_SGOP: Collection | null = {
  key: 'sb-sgop', title: 'Hacking to the Gate (SGOP)', by: 'Kanako Itō · Steins;Gate',
  note: 'Saved SGOP rhythm-guitar sheet: power chords, palm mutes and dead strokes. Gabriel Armenta links a sheet of the same name in his cover, but the transcription has not been verified bar for bar. The cover includes the original backing track; this lesson sounds only the tabbed guitar.',
  stage: 11, song: 'sgop', tag: 'E standard',
  videoId: 'eQnY6X0HDIk', videoLabel: 'Gabriel Armenta · guitar cover',
  tabUrl: 'https://www.mediafire.com/file/0p6hp6dwufpfimg/SGOP_Tabs.pdf/file', recordingBpm: 161,
}

