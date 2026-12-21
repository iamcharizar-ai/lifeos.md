import type { Collection } from '../../collections.ts'
import type { AmpHint, Item } from '../../model.ts'
import { E_STANDARD } from '../../course-kit.ts'

export const biggirlCollection: Collection = {
  key: 'aot-biggirl', title: 'YouSeeBIGGIRL/T:T', by: 'Hiroyuki Sawano · Luis Téllez cover',
  stage: 8, tag: 'Bars 43–50 · recurring theme',
  videoId: 'vz1Ps27NAH4', videoStart: 111, videoLabel: 'First theme · around 1:51',
  performanceId: 'vz1Ps27NAH4', performanceStart: 158, performanceLabel: 'Later reprise · around 2:38',
  note: 'The requested melodic passage in the Attack on Titan instrumental guitar cover: bars 43–50, stopping when the higher phrase starts at bar 51. The theme returns around bars 59–66. Focus on the first statement instead of learning both.',
}

const tone: AmpHint = {
  voice: 'o1', gain: 5, isf: 5, pickup: 1, fx: 'Reverb: Plate', fxLevel: 3,
  note: 'Suggested sustained melodic rock lead for the slides and vibrato in this passage. OD 1 and the bridge humbucker give a clear attack; lower Gain if the fast notes smear. If the high notes are harsh, try the neck humbucker or roll the guitar tone down slightly. Luis’s exact preset is not verified.',
}
const common = {
  lane: 'songs' as const, fret: biggirlCollection.stage, collection: biggirlCollection.key,
  tuning: E_STANDARD, amp: tone,
  gear: 'Start in E standard (assumed; the video does not clearly identify its tuning). No capo is shown. Leave delay and modulation off initially and keep the guitar volume at 10.',
}
const phrases: Item[] = [
  {
    ...common, id: 'aot-biggirl-call', name: 'Bars 43–46 · Opening melody',
    kind: 'phrase', part: 'aot-biggirl-theme', req: [], mins: 5, videoStart: 111, videoEnd: 125,
    why: 'The start of the recurring melodic statement, with a slide into the phrase and a short descending answer.',
    how: ['Follow the on-screen tab for bars 43–46 at half speed. The timestamp is approximate; watch the highlighted bar numbers.', 'Practise the slide with light pressure and a steady picking hand. Give each sustained note time to ring.', 'Increase playback speed after the phrase feels comfortable. Stop at bar 47.'],
  },
  {
    ...common, id: 'aot-biggirl-answer', name: 'Bars 47–50 · Answer and sustained ending',
    kind: 'phrase', part: 'aot-biggirl-theme', req: ['aot-biggirl-call'], mins: 5, videoStart: 124, videoEnd: 136,
    why: 'Finish the theme with expressive slides, higher notes, and a long vibrato.',
    how: ['Use the on-screen highlights to find bar 47. Pick the note before each slide and keep the string pressed while shifting.', 'Add gentle, controlled vibrato only after the held note is in tune.', 'Finish the held note in bar 50 and stop at the double barline before the higher melody in bar 51.'],
  },
]
export const biggirlItems: Item[] = [
  ...phrases,
  {
    ...common, id: 'aot-biggirl-theme', name: 'YouSeeBIGGIRL/T:T · Main recurring melody (43–50)',
    kind: 'song', req: phrases.map(p => p.id), mins: 7, videoStart: 111, videoEnd: 136,
    why: 'Learn the exact section you selected, without needing the intro, later solo or duplicate reprise.',
    how: ['Start the video at the first theme and play bars 43–50 as one passage.', 'Use half speed to build confidence, then return to normal speed. Do not carry on into bar 51.', 'For comparison, use the reprise link near 2:38: bars 59–66 restate the melody. Log Clean when you can play the selected first statement at normal speed.'],
  },
]
