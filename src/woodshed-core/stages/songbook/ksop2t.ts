// Songbook: ksop2t. See docs/COURSE-BLUEPRINT.md and core/course-kit.ts (songPart).
// Source: the saved sheet KSOP2T.pdf (the real song name is unknown, so the title is the file's name).
// 18 bars, quarter = 120. Bar 12 is a short bar of 10 sixteenths and bar 18 a short bar of 11, exactly as the sheet draws them.
import type { Item } from '../../model.ts'
import type { Collection } from '../../collections.ts'
import { amp, songPart } from '../../course-kit.ts'

const CRUNCH = amp('sc', 6, 5, 1)
const LEAD = amp('o1', 5, 6, 1)

export const ITEMS_KSOP2T: Item[] = songPart(
  {
    id: 'sb-ksop2t', name: 'KSOP2T: the whole rhythm lead', fret: 13, collection: 'sb-ksop2t',
    song: 'ksop2t', track: 0, bars: [1, 18], start: 70, target: 120, own: 4, amp: CRUNCH,
    why: 'A dense funk-metal rhythm part: sixteenth chops, six-string stabs, slides and a palm-muted climb. The picking hand never stops while the fretting hand jumps shapes.',
    req: ['t-sixteenth', 'r-chug', 'p-palm', 'v-slide', 'v-hammer', 'f-shift'],
  },
  [
    {
      id: 'sb-ksop2t-1', name: 'Bars 1-2: the climb, stabs and chops', from: 1, to: 2,
      how: [
        'Bar 1 beat 1: low E frets 0, 2, 4, then open A. Beat 2: A fret 2, two stabs (A3 D3 G2 B1, low E and high e muted), then G fret 9. Keep the right hand moving in sixteenths.',
        'X is a dead chop: lay the fretting fingers flat across the strings and strum. Beat 3 is chop, chop, G7, G9. Beat 4 is a chop and three open E chords.',
        'Bar 2 is shape work: a six-string stab on frets 4 7 6 4 5 4, then 5 7 7 5 5 5 twice with a rest between, then four stabs of 5 7 7 6 5 (low E dead) and a rest.',
        'End bar 2 with A and G string pairs: 7 and 9, 5 and 7, 7 and 9. Keep the D string muted with a finger tip between them.',
      ],
    },
    {
      id: 'sb-ksop2t-2', name: 'Bars 3-4: pairs, slide and muted shapes', from: 3, to: 4,
      how: [
        'Bar 3: the pairs again (A5 G7, A7 G9, A5 G7), then a sixteenth rest. Next G9, G7, then D string frets 10, 9, 10, 10 and slide that last 10 down to 7.',
        'Finish bar 3 with D7 plus B10 together, two dead chops, D5 plus B8, then D7 plus B10. The G string between them is muted, so lay a finger across it.',
        'Bar 4 is mostly chops. Six chords ring: D5 G5 B5, then D7 B10, D5 B8, D7 B10, D5 G5 B5 and D7 B10 near the end. Everything else is a dead X.',
      ],
    },
    {
      id: 'sb-ksop2t-3', name: 'Bars 5-6: lead line with slides', from: 5, to: 6, amp: LEAD,
      how: [
        'Bar 5 beats 1 to 2: D5 B8 and D7 B10 (G muted), then G9 and B8. Then G9 slides down to 7 and the 7 pulls off to 5. Pick only the 9; the slide lands the 7 and the pull-off sounds the 5.',
        'Then G7, G5, D7, three muted chops across A to B strings, one more D7 and two chops. Flick the finger off the string sideways for the pull-off.',
        'Bar 6: D5, D7, three chops, then G7 slides up to 9, a second G9, and G7. Six chops follow and the last sixteenth is D7. Stay relaxed in the chops so the notes stand out.',
      ],
    },
    {
      id: 'sb-ksop2t-4', name: 'Bars 7-8: shapes, climb and descent', from: 7, to: 8, amp: LEAD, own: 4,
      how: [
        'Bar 7: two chops, D7, D5, a six-string chop, then D5 with G5 and two chops. Beat 3 holds D5 G7 B8 and D6 G7, then three chops, one D7 and two more chops.',
        'Bar 8: D5, D7, three chops, then G7 slides up to 9, a second G9, and G7. Three pairs climb: low E3 with D5, E4 with D6, E5 with D7 (A muted).',
        'Close bar 8 with G9, B8, then G9 sliding down to G7. The slide is quick, so land the 7 on its own sixteenth.',
      ],
    },
    {
      id: 'sb-ksop2t-5', name: 'Bars 9-11: the climb and palm-muted chords', from: 9, to: 11, own: 4,
      how: [
        'Bar 9: G5, a rest, then four-string cycles across A, D, G, B: 8 10 10 10, then 10 12 12 12, then 11 14 13 12. Ends on a chord 12 14 14 13 and a dead chop.',
        'Bar 10 steps down in stabs (A string first): 10 12 12 12, then 8 10 10 10, 7 10 9 8, 5 7 7 6 5, 3 5 5 5, then 1 3 3 3 twice, with chops and rests between.',
        'The last stab of bar 10 and the first seven chords of bar 11 are palm-muted: rest the picking hand edge on the bridge. Same shape, A1 D3 G3 B3, low E and high e dead.',
        'After the chords, bar 11 plays A and D pairs 7 9, 7 9, 5 7, 7 9, then open low E, then 7 9, 7 9, 5 7, 7 9. Lift the palm mute for these.',
      ],
    },
    {
      id: 'sb-ksop2t-6', name: 'Bars 12-13: the short bar and the return', from: 12, to: 13,
      how: [
        'Bar 12 is short: ten sixteenths, not sixteen. Open low E, then B8 with G9, B8 with G9, a dead chop, B8 G9, chop, B8 G9, chop, B8 G7, and a rest. Count it as 10.',
        'Bar 13 is the opening again: low E 0 2 4, A 0 2, two stabs, G9, chops, G7, G9, then three open E chords.',
        'Join bar 12 into bar 13 without a hole: the rest at the end of bar 12 is only one sixteenth long.',
      ],
    },
    {
      id: 'sb-ksop2t-7', name: 'Bars 14-16: stabs, climb and chords', from: 14, to: 16, own: 4,
      how: [
        'Bar 14 starts like bar 2: stabs on 4 7 6 4 5 4, then 5 7 7 5 5 5, then 5 7 7 6 5 with rests and chops. It ends on stabs and a dead chop, not on pairs.',
        'Bar 15: an open E chord, a chop, then 5 7 7 5 5 5, a rest, a higher stab 6 8 8 7 6 6, a rest. Then the low E 0 2 4 and A 0 2 climb, two stabs and G9.',
        'Bar 16: G7, G9, a chop, three E chords, two chops, then the three stab shapes again with rests. Keep your place by counting the rests.',
      ],
    },
    {
      id: 'sb-ksop2t-8', name: 'Bars 17-18: dyad run and the ending', from: 17, to: 18, own: 4,
      how: [
        'Bar 17 beats 1 and 2: three stabs on 5 7 7 6 5 (low E muted), then dyads A7 G9, A5 G7 repeated with the D string muted. Beat 3 ends with B8 G7 and B6 G7.',
        'After a rest comes the A and D string pairs: 7 and 7 twice, 5 and 5, then 7 and 7. These are barred dyads: bar across both strings with one finger.',
        'Bar 18 is short: eleven sixteenths. Chop, then pairs 5 5, 7 7, 5 5, 7 7 on A and D strings, each separated by a chop. Last: G5 with D5, then A7 D7.',
      ],
    },
  ],
)

export const COLLECTION_KSOP2T: Collection | null = {
  key: 'sb-ksop2t', title: 'KSOP2T', by: 'Saved tab',
  note: 'KSOP2T is the name of the saved file; the real song title is unknown. Sixteenth-note rhythm lead with muted chops, six-string stabs, slides and a palm-muted climb. It trains clean muting and fast shape changes.',
  stage: 13, song: 'ksop2t', tag: 'E standard',
}
