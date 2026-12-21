import type { Collection } from '../../collections.ts'
import type { AmpHint, Item } from '../../model.ts'
import { E_STANDARD } from '../../course-kit.ts'

export const collection505: Collection = {
  key: 'arctic-505', title: '505', by: 'Arctic Monkeys · Christina Traine cover',
  stage: 9, tag: 'E standard · video lesson',
  videoId: 'ZP3Y90_VNSw', videoLabel: 'Christina’s own tab video',
  performanceId: '5tT0KbCoxK8', performanceLabel: 'Christina’s cover',
  note: 'The guitarist from your saved video later posted her own on-screen tabs. Learn from that video in sections. This arrangement is video-guided; it does not have a Woodshed note highway yet.',
}

// The creator identifies her Stratocaster, Fender Mustang LT25 and Logic Pro,
// but does not publish the patch in the cover/tutorial descriptions. These
// settings are a starting approximation on the user's HSH Ibanez and ID:Core.
const tone: AmpHint = {
  voice: 'cr', gain: 4, isf: 4, pickup: 2, fx: 'Reverb: Plate', fxLevel: 2,
  note: 'The published rig is a Stratocaster into a Fender Mustang LT25, recorded with Logic Pro. Try the split bridge + middle pickup for a brighter single-coil character. Start with moderate crunch; if it sounds too distorted, switch to Clean Bright at Gain 5.',
}
const common = {
  lane: 'songs' as const, fret: collection505.stage, collection: collection505.key,
  tuning: E_STANDARD, amp: tone,
  gear: 'Standard tuning, no capo shown. Leave the other effects off. Set guitar volume and tone to 10, then soften the tone slightly if it is harsh. The exact Fender patch and studio processing are not published.',
}
const phrases: Item[] = [
  {
    ...common, id: 'arctic-505-opening', name: '505 · Opening melody',
    kind: 'phrase', part: 'arctic-505-cover', req: [], mins: 5, videoStart: 0,
    why: 'The opening single-string melody is a manageable first step into this cover.',
    how: ['Open Christina’s tab tutorial at the beginning. Watch how she changes hand position along the G string.', 'Set the YouTube playback speed to 0.5 or 0.75. Keep the note changes smooth and the repeated notes even.', 'Return to normal playback speed when you can get through the section without stopping.'],
  },
  {
    ...common, id: 'arctic-505-chords', name: '505 · Ringing chords',
    kind: 'phrase', part: 'arctic-505-cover', req: ['arctic-505-opening'], mins: 5, videoStart: 27,
    why: 'The two movable minor shapes give the arrangement its dramatic lift.',
    how: ['Open the tab video near 0:27 where the chord shapes are shown. Practise each shape on its own first.', 'Keep your index flat for the barre, close to the fret wire. Release pressure during the shift.', 'Let the chords ring and return to the full-speed video when the changes are clean.'],
  },
  {
    ...common, id: 'arctic-505-lead', name: '505 · Upper-string lead',
    kind: 'phrase', part: 'arctic-505-cover', req: ['arctic-505-chords'], mins: 5, videoStart: 67,
    why: 'The later melody moves between the B and G strings over the same harmony.',
    how: ['Jump to about 1:07 in Christina’s tab tutorial. Follow the fret positions she displays there and the remaining sections.', 'Work in small groups of notes at half speed, muting the string you just left.', 'Connect the melody back to the chord passage and play through the ending with the tutorial.'],
  },
]
export const items505: Item[] = [
  ...phrases,
  {
    ...common, id: 'arctic-505-cover', name: '505 · Christina Traine’s arrangement',
    kind: 'song', req: phrases.map(p => p.id), mins: 8, videoStart: 0,
    why: 'Your chosen cover, learned using the performer’s own tab video rather than an unrelated rendition.',
    how: ['Use the tab tutorial from the beginning and play alongside it without stopping.', 'Compare against the original cover at normal speed. The video, rather than a synthesized score, is the timing reference.', 'Log Clean when you can play through comfortably at the original speed.'],
  },
]
