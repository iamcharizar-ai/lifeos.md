// What Life OS says about today's Arbor practice: the skill, how long it takes, how far along the goal is, and what last got
// better. Worked out from the same evidence and the same rules Arbor uses, so the two never name different lessons.
import { GOAL_BY_ID } from '../arbor-core/goals.ts'
import { buildLesson, comesNext, courseOf, latestGain } from '../arbor-core/lesson.ts'
import { daysBetween } from '../arbor-core/mastery.ts'
import { lessonOn, practicedOn, type ArborState, type DayPlan } from '../arbor-core/model.ts'
import { SKILLS, SKILL_BY_ID } from '../arbor-core/skills.ts'

export interface ArborCard {
  state: 'choose' | 'ready' | 'done'
  /** pictured skill */
  skill: string
  title: string
  line: string
  /** steps met of steps, on the goal this is for */
  steps?: { met: number; of: number }
  gain?: string
  action: string
}

/** The habit is done when a lesson was finished, whatever its length, or when every skill on the day's published list was practised. */
export const arborDone = (s: ArborState, plan: DayPlan, day: string): boolean =>
  Boolean(lessonOn(s, day)) || (plan.morning.length > 0 && plan.morning.every((id) => practicedOn(s, day, id)))

export function arborCard(s: ArborState, plan: DayPlan, day: string): ArborCard {
  const done = lessonOn(s, day), ago = (d: string) => { const n = daysBetween(d, day); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago` }
  const g = latestGain(SKILLS, s, day), gain = g ? `${g.skill.name}: ${g.text}, ${ago(g.day)}` : undefined
  const stepsOf = (id: string) => { const c = courseOf(SKILLS, s, id, day); return c ? { met: c.cleared, of: c.steps.length } : undefined }
  if (done || (plan.morning.length > 0 && arborDone(s, plan, day))) {
    const next = done ? comesNext(SKILLS, s, done.goal, day) : ''
    return { state: 'done', skill: done?.focus || plan.morning[0], title: 'Practice done', line: next ? `Next: ${next}` : done ? `${done.minutes} min` : 'Every skill practised', ...(done ? { steps: stepsOf(done.goal) } : {}), ...(gain ? { gain } : {}), action: 'Open Arbor' }
  }
  const l = buildLesson(SKILLS, s, { day })
  if (!l) return { state: 'choose', skill: 'handstand', title: 'Choose what to learn', line: 'Pick a goal in Arbor and it plans each lesson.', action: 'Choose' }
  return {
    state: 'ready', skill: l.focus, title: SKILL_BY_ID.get(l.focus)?.name ?? l.focus, line: `${GOAL_BY_ID.get(l.goal)?.name} · ${l.minutes} min`, steps: stepsOf(l.goal),
    ...(l.back ? { gain: `${l.back} days away. An easy start.` } : gain ? { gain } : {}), action: 'Start',
  }
}
