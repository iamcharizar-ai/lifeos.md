import type { Collection } from '../../collections.ts'
import { amp, tabPart } from '../../course-kit.ts'

export const carelessCollection: Collection = {
  key: 'careless-whisper', title: 'Careless Whisper', by: 'George Michael · Guitar by Joshua Cruz',
  stage: 8, tag: 'Sax hook', videoId: 'TJHH__Ru0d4',
  note: 'The lead from the 35-second clip. Learn the slide, answer it four frets lower, then try both endings. Timing is adapted for the click.',
}

// The overlay gives frets, not durations. Play the hook as a measured 4/4 practice loop.
const high = '8(4:17) 8(4:15) 8(3:14) 8(2:15) 8(4:17) 8(4:15) 4(3:14)'
const low = '8(4:13) 8(4:11) 8(3:10) 8(2:12) 8(4:13) 8(4:11) 4(3:10)'
const descent = '8(4:11) 8(4:10) 8(3:10) 8(2:12) 8(2:8) 8(2:7) 8(2:8) 8(2:10)'
const climb = '4(3:7) 8(3:9) 8(3:10) 4(3:12) 4(3:14)'
export const carelessItems = tabPart({
  id: 'cw-lead', name: 'Careless Whisper · Full lead', collection: carelessCollection.key,
  fret: 8, start: 48, target: 77, time: '4/4',
  amp: amp('o1', 4, 6, 5, 'Reverb: Plate'),
  gear: 'No capo. Try the neck pickup with light plate reverb (2/10). If the fast notes blur, turn gain down to 3.',
  why: 'Make the guitar sing the sax line. Give the long notes a gentle vibrato after the pitch settles.',
  how: ['Start at 48 bpm. Keep the first finger near fret 14 for the high answer.', 'Shift down four frets as a unit. Leave the high E muted.', 'Climb back to the hook once, then land on B15 and let it ring.'],
}, [
  {
    id: 'cw-slide', name: 'The opening slide',
    tab: ['4(3:9) 8(3:9) 8(3:10) 4(3:12) 8(3:12/) 8(3:14)', '4(4:15) 4(3:14) 2(4:15)'],
    how: ['Start on the G string with your index at 9. Use your ring finger at 12.', 'Pick 12 again and slide to 14 without lifting. Reach B15 with your little finger.'],
  },
  {
    id: 'cw-hook', name: 'High call and low answer', tab: [high, low],
    how: ['Use little, middle, index, middle for the first four notes on B, B, G and D.', 'Repeat the first three notes and hold the third. Move the shape down four frets for the answer.'],
  },
  {
    id: 'cw-turn', name: 'First ending · Back up the neck', tab: [descent, climb],
    how: ['After D12, move your index to D7 and use your middle finger on D8.', 'Change strings at G7 and climb to 14. The next high note starts on the B string.'],
  },
  {
    id: 'cw-last', name: 'Second pass · Final D',
    tab: [high, low, descent, '4(3:7/) 8(3:9) 8(3:10) 4(3:12) 4(3:14)', '1(4:15)'],
    how: ['Return straight to the high call. Skip the opening slide this time.', 'Glide into G9 on the last climb. Finish on B15 with slow vibrato and mute the G string.'],
  },
])
