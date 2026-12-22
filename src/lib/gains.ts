// What got better, told by the apps that would know: Arbor's records and states, Woodshed's milestones, Strong's records.
import { GOAL_LIST } from '../arbor-core/goals.ts'
import { deedsOf as arborDeeds } from '../arbor-core/deeds.ts'
import type { ArborState } from '../arbor-core/model.ts'
import { SKILLS } from '../arbor-core/skills.ts'
import type { DayMarks } from '../game-core/facts.ts'
import { COLLECTIONS, ITEMS, STAGES } from '../woodshed-core/course.ts'
import { deedsOf as shedDeeds, type Deed } from '../woodshed-core/deeds.ts'
import type { ShedState } from '../woodshed-core/model.ts'
import type { Gain } from './weekReview'

const FROM = { arbor: 'Arbor', woodshed: 'Woodshed' } as const
export const allDeeds = (arbor: ArborState, shed: ShedState): Deed[] => [...arborDeeds(SKILLS, GOAL_LIST, arbor), ...shedDeeds(ITEMS, STAGES, COLLECTIONS, shed)]
export function gainsOf(deeds: readonly Deed[], marks: Record<string, DayMarks>): Gain[] {
  const out: Gain[] = deeds.filter((d) => d.size >= 2 || d.category === 'personal_record').map((d) => ({ day: d.day, text: `${d.title}. ${d.line}`, from: FROM[d.source] }))
  for (const [day, m] of Object.entries(marks)) if (m.records) out.push({ day, text: m.records === 1 ? 'One lift was a record' : `${m.records} lifts were records`, from: 'Strong' })
  return out
}
