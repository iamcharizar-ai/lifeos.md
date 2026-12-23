// Each day as the shared core reads it: habits, ticks, linked apps and body readings in one row. The week's review and the condition strip are worked out
// from these. The game itself (the Pokedex) is not in this app: it reads the same ledger by itself, on the PC.
import { useMemo } from 'react'
import { buildFacts, type DayFacts } from '../game-core/facts.ts'
import type { Habit } from '../config/habits'
import type { Ticks } from './store'
import type { ArborState } from '../arbor-core/model.ts'
import type { ShedState } from '../woodshed-core/model.ts'
import type { GameLink } from './gameLink'

export function useFacts(habits: Habit[], ticks: Ticks, arbor: ArborState, shed: ShedState, link: GameLink, today: string): DayFacts[] {
  return useMemo(() => {
    const { uses, boss, marks, journey, save } = link.game(today)
    return buildFacts({ habits, ticks, arbor, shed, lists: link.lists, care: link.care, body: link.body, uses, boss, marks, journey, ...(save ? { save } : {}), today })
  }, [habits, ticks, arbor, shed, link, today])
}
