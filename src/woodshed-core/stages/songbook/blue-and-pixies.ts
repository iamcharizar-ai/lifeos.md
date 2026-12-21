import type { Collection } from '../../collections.ts'
import { amp, tabPart } from '../../course-kit.ts'

export const coverCollections: Collection[] = [
  { key: 'mind', title: 'Where Is My Mind?', by: 'Pixies · Ramón cover', stage: 9,
    performanceId: 'J-O-f3HFrPw', videoId: 'ZXLqTE8OwHY', tag: 'Intro and verse',
    note: 'Two layers in the clip. Learn the bright repeating line first, then the chords underneath it. The tab lesson shows the lead around 0:20.' },
  { key: 'blue-jovic', title: 'blue', by: 'yung kai · Jovic cover', stage: 11,
    performanceId: 'Y-6BFXWIpNY', videoId: 'iLpolT8IyhE', tag: 'Instrumental break',
    note: 'The guitar break from about 0:02 to 0:36, including both endings. Adapted to the clip by ear with help from the solo tutorial. Count three notes per click.' },
]

const mind = { collection: 'mind', fret: 9, target: 71, time: '4/4' }
const lead = tabPart({
  ...mind, id: 'mind-hook', name: 'Where Is My Mind? · Lead loop', start: 42,
  amp: amp('cr', 4, 4, 1, 'Reverb: Room'),
  gear: 'No capo. Guitar volume 10, tone 8. Room level 2/10. If both notes smear together, lower gain to 3.',
  why: 'This is the high part over the strumming. Learn one cycle and loop it with the clip from about 0:14.',
  how: ['Keep the index across the two thinnest strings at fret 4. Place the middle finger on B5.', 'Alternate strings with a small pick movement. Let the high E string ring as you move on B.'],
}, [
  { id: 'mind-rock', name: 'Two strings · The hook', tab: ['8(4:5) 8(5:4) 8(4:5) 8(5:4) 8(4:5) 8(5:4) 8(4:5) 8(5:4)'],
    how: ['B means the second thinnest string. Pick B5 on the click and high E4 between clicks.'] },
  { id: 'mind-open', name: 'Lift and slide', tab: ['8(4:4) 8(5:4) 8(4:4) 8(5:4) 16(4:5) 16(5:0) 16(4:5/) 16(4:4) 16(4:5) 16(5:0) 16(4:5) 16(5:0)'],
    how: ['Lift the middle finger for B4. Halfway through, let the thin E ring open.', 'Slide from fret 5 down to 4 on B. Play the last two beats twice as fast.'] },
])
const chordBar = (a: string, b: string) => [a,b].map(shape =>
  '8(' + shape.split(' ').slice(0,2).join(' ') + ') 8(' + shape.split(' ').slice(0,3).join(' ') + ') 8(' + shape + ') 16(' + shape + ') 16(' + shape + ')'
).join(' ')
const rhythm = tabPart({
  ...mind, id: 'mind-chords', name: 'Where Is My Mind? · Rhythm loop', start: 36,
  amp: amp('cb', 4, 5, 4, 'Reverb: Room'),
  gear: 'No capo. Guitar volume 9, tone 9. Room level 2/10. Keep the other effects off.',
  why: 'This is the repeating foundation Ramón strums at the start. The last two strums are a simplified pickup into each change.',
  how: ['Each chord gets two clicks. Play down, down, down, down-up.', 'Use small strokes on the low strings before opening up to the high strings.'],
}, [
  { id: 'mind-emove', name: 'E to C♯ minor', tab: [chordBar('0:0 1:2 2:2 3:1 4:0 5:0','1:4 2:6 3:6 4:5 5:4')],
    how: ['Start with open E. Move the index to A4 for C♯ minor. Skip the low E.', 'First try only the bottom two notes of each shape.'] },
  { id: 'mind-amove', name: 'G♯ to A', tab: [chordBar('0:4 1:6 2:6 3:5 4:4 5:4','0:5 1:7 2:7 3:6 4:5 5:5')],
    how: ['Barre fret 4 with your index. Slide the entire shape up one fret for A. Release pressure before moving.'] },
])

// Four groups of three per bar. A dash is a rest, a tilde sustains the previous note.
const triplets = (s: string) => s.split(' ').map(note => note === '-' ? 'r8t' : '8t(' + note + ')').join(' ')
const theme = triplets('4:12 4:14/ 4:17 5:17 5:16 5:14 4:16 4:16~ 4:16 4:17 5:14 4:17')
const answer = triplets('3:16 3:16~ 3:16~ 3:13 3:14 3:16/ 3:20 3:20~ 3:20~ 4:17 4:17~ 4:17~')
const blue = tabPart({
  id: 'blue-break', name: 'blue · Jovic’s instrumental', collection: 'blue-jovic', fret: 11,
  start: 38, target: 65, time: '4/4', amp: amp('cw', 3, 6, 5, 'Reverb: Hall'),
  gear: 'No capo. Guitar volume 10, tone 7. Set Hall level near 3/10. Leave MOD and DLY off. Pick gently near the neck.',
  why: 'Play the soft low pickup, both high melodies and the last held note. Each click divides into three equal steps.',
  how: ['Count ONE-and-a, TWO-and-a. Place the first note of each group on the click.', 'Let the notes breathe. Slide on one string and use a tiny vibrato on longer notes.', 'The last note fades into the vocal. The ornaments and exact holds are approximate.'],
}, [
  { id: 'blue-intro', name: 'Low pickup', tab: [triplets('3:9 3:8 2:9 3:9 3:8 2:9 3:9 3:8 2:9 3:9/ 3:11/ 3:13')],
    how: ['Use G9, G8 and D9 for the repeating figure. Finish by moving up G toward the double dots.'] },
  { id: 'blue-hook', name: 'The high melody', tab: [theme, answer], start: 32,
    how: ['Find the double dots at fret 12. Start on B12. Slide from 14 to 17 and cross to high E17.', 'Move your hand toward the body for the G16 to G20 slide. Aim for the pitch before adding vibrato.'] },
  { id: 'blue-rise', name: 'First ending · Rising notes', tab: [
    triplets('4:12 4:14/ 4:17 5:17 5:16 4:16 4:16~ 4:16~ 4:16~ 5:19 5:17 5:16'),
    triplets('5:12 5:12 5:12/ 5:14 5:14 5:14/ 5:16 5:16 5:16 4:16 4:16~ 4:16~')],
    how: ['Play the descending three notes on the thinnest string. Shift to 12 and play the rising groups lightly.'] },
  { id: 'blue-again', name: 'Return to the melody', tab: [theme, answer],
    how: ['Return to B12. This time listen for the held E before you start the closing figure.'] },
  { id: 'blue-close', name: 'Last answer and fade', tab: [
    triplets('5:16 5:19 5:16 4:17 4:14 4:16 3:16 4:16 4:17 5:14 4:17 4:17~'),
    '2(4:17~) 2(4:16)'],
    how: ['Play high E16, 19, 16 with your index and little finger. Cross back to the B string.', 'Hold B17, then move down one fret and let it fade.'] },
])
export const coverItems = [...lead, ...rhythm, ...blue]

