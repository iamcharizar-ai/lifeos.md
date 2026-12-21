// Songbook: come-as-you-are. See docs/COURSE-BLUEPRINT.md and core/course-kit.ts (songPart).
import type { Item } from '../../model.ts'
import type { Collection } from '../../collections.ts'
import { amp, songPart } from '../../course-kit.ts'

const TONE = amp('cr', 4, 5, 5, 'Modulation: Chorus/Flanger')

export const ITEMS_COME_AS_YOU_ARE: Item[] = songPart(
  {
    id: 'sb-come-as-you-are', name: 'Come As You Are: the riff', fret: 6, collection: 'sb-come-as-you-are',
    song: 'come-as-you-are', track: 0, bars: [1, 3], start: 70, target: 120, amp: TONE,
    why: 'The riff is only two strings, but it never stops moving: steady eighth notes with one tied note you must not pick twice.',
    req: ['p-alt', 'p-cross'],
  },
  [
    {
      id: 'sb-come-as-you-are-1', name: 'Pickup and first bar', from: 1, to: 2,
      how: [
        'Bar 1 is only a pickup. It sits at the end of a 4/4 bar, so count 1 + 2 + 3 and start on the + of 3: low E open, open, then first fret (the three eighths 3+, 4, 4+).',
        'Bar 2 starts on beat 1 with a quarter note: low E string, fret 2. Hold it for the whole beat, then count "2 + 3 + 4 +" for the six eighths.',
        'Eighths in bar 2 jump between strings: A open then low E fret 2 (twice), then low E fret 2 and fret 1 on 4 and the + of 4. Keep strict down-up picking.',
      ],
    },
    {
      id: 'sb-come-as-you-are-2', name: 'Second bar and the tie', from: 3, to: 3,
      how: [
        'Count 1 + 2 + 3 + 4 + all the way through: eight steady eighths. It goes low E open, A fret 2, low E open, low E open.',
        'The last open E of beat 2 is tied to the next one: the "(0)" in the sheet. Pick it once on the + of 2 and let it ring through beat 3, do not pick again.',
        'Then A fret 2, low E open, and low E fret 1 on the + of 4, which leads straight back into bar 2 when the riff repeats.',
      ],
    },
  ],
)

export const COLLECTION_COME_AS_YOU_ARE: Collection | null = {
  key: 'sb-come-as-you-are', title: 'Come As You Are', by: 'Nirvana',
  note: 'The famous riff is two strings and three bars, but the string hopping and the tied note take patience. It teaches steady eighth notes and clean muting.',
  stage: 6, song: 'come-as-you-are', tag: 'E standard',
}
