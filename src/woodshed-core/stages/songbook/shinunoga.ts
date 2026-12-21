import type { Collection } from '../../collections.ts'
import { amp, tabPart } from '../../course-kit.ts'

export const shinCollection: Collection = {
  key: 'shinunoga', title: 'Shinunoga E-Wa', by: 'Fujii Kaze · Kyle Playz clip',
  stage: 7, tag: 'Chorus lead', videoId: 'WxwktyGnPec', performanceId: 'yvhIYmmNbS0',
  note: 'Just the electric lead after the vocal pickup. Fingering adapted from Eshan Kesari’s tab. The middle fill and cut-off ending are approximations.',
}

// One 79 bpm click per group of four sixteenths. Positions are chosen for
// standard tuning. Keep the short final return instead of continuing the cover.
const hook = '16(3:9) 16(3:12) 16(3:9) 16(2:12) 16(3:9)'
const call = hook + ' 16(2:12) 16(2:9) 16(2:12)'
const climb = '16(2:7) 16(2:9) 16(2:10) 16(3:7) 16(4:10/) 16(4:12/) 8(4:10)'
export const shinItems = tabPart({
  id: 'shin-lead', name: 'Shinunoga E-Wa · Clip lead', fret: shinCollection.stage,
  collection: shinCollection.key, time: '4/4', start: 42, target: 79,
  amp: amp('o1', 4, 5, 1, 'Reverb: Plate'),
  gear: 'E standard, no capo. Try the bridge pickup with light plate reverb (2/10). Back off the tone knob a little if the top notes sound sharp.',
  why: 'Play the chorus in the Kyle Playz short, from the first guitar answer to the cut. The click is in half time.',
  how: ['Count four even notes per click. Start with the index at fret 9 and the little finger at 12.', 'Shift down to fret 7 for the middle phrase. Slide up and back on the B string.', 'Return to the first shape for one bar. The loop leaves a short breath where the clip cuts.'],
}, [
  {
    id: 'shin-call', name: 'Opening hook', tab: [call + ' ' + hook + ' 16(2:12) 8(2:9)'],
    how: ['Anchor your index at G9. Reach G12 with your little finger and come straight back.', 'Move to D12 without letting G ring. The second pass ends on D9.'],
  },
  {
    id: 'shin-repeat', name: 'Hook into the shift', tab: [call + ' ' + hook + ' 16(2:12) 16(2:9) 16(2:7)'],
    how: ['Repeat the hook. On the last subdivision move your index down to D7, ready for the climb.'],
  },
  {
    id: 'shin-slide', name: 'Climb and slide', start: 36,
    tab: [climb + ' 4(3:9) 16(2:7) 16(2:9) 8(2:7)'],
    how: ['Play A, B and C on the D string, then D on G7. Mute G before landing on B10.', 'Slide from B10 to B12 and back without lifting. The low answer here is approximate.'],
  },
  {
    id: 'shin-answer', name: 'Second slide and answer', start: 36,
    tab: [climb + ' 8.(3:8) 16(3:7) 16(3:8) 16(3:9) 8(3:8)'],
    how: ['Repeat the climb, then land one fret lower than last time on G8.', 'Keep fingers one, two and three over frets 7, 8 and 9 for the quick turn.'],
  },
  {
    id: 'shin-return', name: 'Last hook', tab: [call + ' ' + hook + ' 16(2:12) 16(2:9) r16'],
    how: ['Return to G9. Stop the strings after D9 and leave the final subdivision quiet before looping.'],
  },
])
