// Facets (version 24): a Mega Stone is built one shard at a time. Pure.
//
// A shard set in a stone leaves the Bag there and then, so it can never be spent twice; it can be taken back whole until the stone is forged; and the
// forging itself takes only what is already in the stone, the fee and the Key Stone's word. Each place of the recipe (core/v23.ts) is one facet:
// 0 top, 1 bottom right, 2 bottom left, as the wells of the altar are.
import { COMET_SHARD } from './economy.ts'
import { recipeOf } from './v23.ts'

export const FACETS = 3
export interface Facet { /** the shard in it */ kind: string; /** the day it was set */ day: string }
export type Facets = (Facet | null)[]
/** A forged stone's own record: when, and from what. */
export interface Forging { day: string; parts: Facet[] }

/** `charizard-megax#1`: which facet of which stone. */
export const facetKey = (mega: string, place: number): string => `${mega}#${place}`
export function readFacet(to: string | undefined): { mega: string; place: number } | null {
  const m = /^([a-z0-9-]+)#([0-2])$/.exec(to ?? '')
  return m ? { mega: m[1], place: Number(m[2]) } : null
}
export const emptyFacets = (): Facets => [null, null, null]
/** May this shard go in this place: its own colour, or a Comet, which fits any. */
export const facetTakes = (mega: string, place: number, kind: string): boolean => place >= 0 && place < FACETS && (kind === COMET_SHARD || recipeOf(mega)[place] === kind)
export const facetsSet = (f: Facets | undefined): number => (f ?? []).filter(Boolean).length
export const facetsFull = (f: Facets | undefined): f is Facet[] => facetsSet(f) === FACETS
/** The first empty place this shard fits, or -1. */
export const placeFor = (mega: string, f: Facets | undefined, kind: string): number => [0, 1, 2].find((i) => !f?.[i] && facetTakes(mega, i, kind)) ?? -1
