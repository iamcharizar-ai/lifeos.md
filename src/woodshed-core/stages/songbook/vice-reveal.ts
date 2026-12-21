import type { Collection } from '../../collections.ts'
import { amp, tabPart } from '../../course-kit.ts'

export const revealCollection: Collection = {
  key: 'vice-reveal', title: 'GTA VI · Art Reveal', by: 'Guitar arrangement by Henrique Kuhn',
  stage: 14, videoId: 'yTlG1ygVgt4', tag: 'One guitar',
  note: 'Start with the single-string melody. Add the harmony at 0:30, then tackle the run at 0:55. The click follows an estimated pulse.',
}

const shared = {
  collection: revealCollection.key, fret: revealCollection.stage, target: 140, time: '4/4',
  amp: amp('o1', 4, 5, 1, 'Reverb: Plate'),
  gear: 'E standard, no capo. Bridge pickup, light plate reverb (2/10). Lower the gain if the two notes blur.',
}
// G and B together. The starter keeps only the upper voice at the same offsets.
const hook = [
  '4(3:14 4:13) 2(3:12 4:12) 4(3:9 4:8)', '1(3:7 4:8)',
  '4(3:10 4:10) 2(3:9 4:8) 4(3:12 4:12)', '1(3:11 4:10)',
]
const melody = hook.map(bar => bar.replace(/3:\d+ /g, ''))
const single = tabPart({
  ...shared, id: 'vi-melody', name: 'Art Reveal · Melody only', start: 65,
  why: 'Learn the top voice alone so the jump down the neck feels natural before you add the harmony.',
  how: ['Use only the B string. Shift your whole hand down to fret 8.', 'Pick the repeated 8 again on beat one. Let the last note sing for four clicks.'],
}, [
  { id: 'vi-b-call', name: 'Melody · Down to eight', tab: melody.slice(0, 2), how: ['Count one, two, hold, four. Pick again on the next one and hold for the bar.'] },
  { id: 'vi-b-reply', name: 'Melody · The answer', tab: melody.slice(2), how: ['Keep the same rhythm. Look at fret 12 before you move back up.'] },
])

// Two groups of 16 sixteenths lead directly to high E24 on the downbeat.
const run = [
  '1:12 2:10 1:14 2:12 2:10 2:14 2:12 3:10 2:14 3:12 3:10 3:14 3:12 4:12 3:14 4:15',
  '4:13 5:12 4:15 5:13 5:12 5:15 5:13 5:17 5:15 5:19 5:17 5:20 5:19 5:22 5:20 4:22',
].map(bar => bar.split(' ').map(note => '16(' + note + ')').join(' '))
const full = tabPart({
  ...shared, id: 'vi-full', name: 'Art Reveal · Harmony and solo', start: 55,
  why: 'Play both voices with one pick stroke, then let the single-note run take over.',
  how: ['Repeat the four-bar hook twice. Release fretting pressure to mute between passes.', 'Count four notes to a click in the run. Aim for the top fret on the following downbeat.', 'Keep the same tone throughout or switch to the solo setting when practising the run alone.'],
}, [
  {
    id: 'vi-pairs', name: 'Two strings · First pass', tab: hook,
    how: ['Brush only G and B. Use a small barre when the frets match.', 'Keep B8 held as the G string moves down from 9 to 7. Let both notes ring.'],
  },
  {
    id: 'vi-repeat', name: 'Repeat into the solo', tab: hook,
    how: ['Repeat the same shapes. During the last hold find fret 12 on the A string with your eyes.'],
  },
  {
    id: 'vi-cross', name: 'Solo · Cross four strings', tab: run.slice(0, 1), start: 40,
    amp: amp('o1', 5, 5, 1, 'Reverb: Plate'),
    how: ['Start on A12. Alternate down and up, accenting the first of every four notes.', 'Mute the strings you leave behind with the edge of your palm.'],
  },
  {
    id: 'vi-climb', name: 'Solo · Race to the top', tab: run.slice(1), start: 40,
    amp: amp('o1', 5, 5, 1, 'Reverb: Plate'),
    how: ['Shift your index up the high E string with each pair. Use the double dots at 12 and 24 for orientation.', 'The last note crosses back to B22. High E24 starts the next bar.'],
  },
  {
    id: 'vi-finish', name: 'Solo · Last slide', tab: ['2(5:24) 2(5:22)', '8(5:10/) 2..(5:17)'],
    amp: amp('o1', 5, 5, 1, 'Reverb: Plate'),
    how: ['Hold the top notes with a narrow vibrato. Release before moving to fret 10.', 'Pick once at 10 and slide to 17 on the high E. Let it ring.'],
  },
])
export const revealItems = [...single, ...full]
