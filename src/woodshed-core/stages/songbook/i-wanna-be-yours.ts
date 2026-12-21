import type { Collection } from '../../collections.ts'
import type { AmpHint, Item } from '../../model.ts'
import { E_STANDARD } from '../../course-kit.ts'

export const wannaCollection: Collection = {
  key: 'arctic-yours', title: 'I Wanna Be Yours', by: 'Arctic Monkeys · Christina Traine cover',
  stage: 7, tag: 'E standard · video lesson',
  videoId: 'vWHDABrjc_8', videoLabel: 'Christina’s own tab video',
  performanceId: '3v7j3FjXlsM', performanceLabel: 'Christina’s cover',
  note: 'Christina’s own on-screen notation for the melodic electric cover. Learn the opening embellishments, the middle slides, and the ringing outro at your own pace.',
}
const tone: AmpHint = {
  voice: 'cb', gain: 3, isf: 5, pickup: 4, fx: 'Reverb: Plate', fxLevel: 3,
  note: 'She lists a Fender Player Plus Stratocaster, Mustang LT25 and Logic Pro. Start with a glassy middle + neck sound and light reverb on your Blackstar. If you want more warmth, try the neck pickup; if the lead is too clean, raise Gain to 4–5. Her exact patch is not published.',
}
const common = {
  lane: 'songs' as const, fret: wannaCollection.stage, collection: wannaCollection.key,
  tuning: E_STANDARD, amp: tone,
  gear: 'Standard tuning, no capo shown. Guitar volume and tone at 10. Keep delay and modulation off initially.',
}
const phrases: Item[] = [
  {
    ...common, id: 'arctic-yours-opening', name: 'I Wanna Be Yours · Opening melody',
    kind: 'phrase', part: 'arctic-yours-cover', req: [], mins: 5, videoStart: 0,
    why: 'Learn the repeated lead phrase and its expressive hammer-ons.',
    how: ['Follow the creator’s on-screen tab from the start. Work slowly around the middle of the neck.', 'A hammer-on (h) means pick the first fret and press the next fret firmly without picking again.', 'Use the YouTube speed setting to slow the whole phrase before joining it back up.'],
  },
  {
    ...common, id: 'arctic-yours-middle', name: 'I Wanna Be Yours · Slides and answer',
    kind: 'phrase', part: 'arctic-yours-cover', req: ['arctic-yours-opening'], mins: 5, videoStart: 33,
    why: 'The middle passage connects the melody with slides and held notes.',
    how: ['Open at about 0:33. Follow the B and G string note changes in the tab video.', 'During a slide, keep the fingertip pressed and move smoothly to the next fret without picking again.', 'Let the longer note ring without adding extra string noise.'],
  },
  {
    ...common, id: 'arctic-yours-outro', name: 'I Wanna Be Yours · Ringing ending',
    kind: 'phrase', part: 'arctic-yours-cover', req: ['arctic-yours-middle'], mins: 5, videoStart: 59,
    why: 'The closing figure rewards timing and sustain rather than speed.',
    how: ['Jump to about 0:59 and follow the D-to-G string figure in the tutorial.', 'Keep unused strings muted and let the held notes decay naturally.', 'Connect this ending to the middle passage and play it through at the video’s normal speed.'],
  },
]
export const wannaItems: Item[] = [
  ...phrases,
  {
    ...common, id: 'arctic-yours-cover', name: 'I Wanna Be Yours · Christina Traine’s arrangement',
    kind: 'song', req: phrases.map(p => p.id), mins: 8, videoStart: 0,
    why: 'Play the complete short arrangement from the creator’s own video.',
    how: ['Play along with the tab video from the start at half speed, then normal speed.', 'Use the original cover to compare the shape and sustain of your notes.', 'Log Clean when the whole pass is comfortable at the video’s normal speed.'],
  },
]
