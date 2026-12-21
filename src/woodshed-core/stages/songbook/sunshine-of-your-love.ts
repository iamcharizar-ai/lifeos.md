// Songbook: sunshine-of-your-love. See docs/COURSE-BLUEPRINT.md and core/course-kit.ts (songPart).
import type { Item } from '../../model.ts'
import type { Collection } from '../../collections.ts'
import { amp, songPart } from '../../course-kit.ts'

const TONE = amp('cr', 5, 6, 5, 'Reverb: Room')

export const ITEMS_SUNSHINE_OF_YOUR_LOVE: Item[] = songPart(
  {
    id: 'sb-sunshine-of-your-love', name: 'Sunshine of Your Love: the riff', fret: 6, collection: 'sb-sunshine-of-your-love',
    song: 'sunshine-of-your-love', track: 0, bars: [1, 2], start: 65, target: 112, amp: TONE,
    why: 'The first real rock riff: the rests are as important as the notes, so it teaches you to count and to leave space.',
    req: ['p-alt', 'p-cross'],
  },
  [
    {
      id: 'sb-sunshine-of-your-love-1', name: 'Bar 1: the run and the low answers', from: 1, to: 1,
      how: [
        'Count "1 + 2 + 3 + 4 +". Beats 1 to 2+ are four steady eighths all on the A string: fret 5, 5, 3, 5. Down-up, down-up.',
        'Beat 3 is a silent eighth rest, then low E fret 5 on the + of 3. Another eighth rest on beat 4, then low E fret 4 on the + of 4. The notes only land on the "+" sides.',
        'Stop your pick or lift your fretting finger on each rest so the bar has real gaps. Silence is what makes this riff swing.',
      ],
    },
    {
      id: 'sb-sunshine-of-your-love-2', name: 'Bar 2: off-beats and the finish', from: 2, to: 2,
      how: [
        'Both beats 1 and 2 start with an eighth rest. Low E fret 3 lands on the + of 1, then A string fret 5 on the + of 2.',
        'Beats 3 and 4 are quarter notes, not eighths: D string fret 3 on beat 3, A string fret 5 on beat 4. Let each ring for a full beat.',
        'Count "1 + 2 + 3 4" out loud. Loop bar 2 into bar 1 until the rests feel natural, then play the whole riff.',
      ],
    },
  ],
)

export const COLLECTION_SUNSHINE_OF_YOUR_LOVE: Collection | null = {
  key: 'sb-sunshine-of-your-love', title: 'Sunshine of Your Love', by: 'Cream',
  note: 'Two bars, but half of them are rests. It teaches off-beat counting and playing across the low three strings with a gritty crunch tone.',
  stage: 6, song: 'sunshine-of-your-love', tag: 'E standard',
}
