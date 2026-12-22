import { SPECIES } from './species.ts'
import { LEGEND_KEYS, legendFor, BERRY_OF } from './economy.ts'
import { FACILITIES } from './frontier.ts'
import type { FrontierRun } from './fold.ts'

// One extra key a week. Silver opens a route. Gold adds the original
// facility key again (for a missed catch) and two higher-rank expeditions.
export const routes: Record<string,{facility:string; rank:'silver'|'gold'}> = {
  'rainbow-wing': {facility:'tower',rank:'silver'},
  'lock-capsule': {facility:'factory',rank:'silver'},
  'magma-stone': {facility:'arena',rank:'silver'},
  'eon-ticket': {facility:'palace',rank:'silver'},
  'liberty-pass': {facility:'dome',rank:'silver'},
  'tidal-bell': {facility:'pike',rank:'silver'},
  'clear-bell': {facility:'pyramid',rank:'silver'},
  auroraticket: {facility:'pike',rank:'gold'},
  'red-chain': {facility:'pyramid',rank:'gold'},
}
export function prizes(run: Pick<FrontierRun,'id'|'silver'|'gold'>) {
  const keys = Object.entries(routes).filter(([,route])=>route.facility===run.id && run[route.rank]).map(([key])=>key)
  const facility = FACILITIES.find(f=>f.id===run.id)
  if (facility && run.gold) keys.push(facility.goldKey)
  return keys
}

export function summonForm(key:string, n:number, target?:string) {
  // Older events have no target. They keep their exact seeded result.
  if (!Object.hasOwn(LEGEND_KEYS,key)) return null
  return target ? LEGEND_KEYS[key].forms.includes(target) ? target : null : legendFor(key,n)
}

// Trainer-facing move names. Payouts are specific to the habit game.
export const MAX:Record<string,string> = {
  Normal:'Strike', Fire:'Flare', Water:'Geyser', Grass:'Overgrowth', Electric:'Lightning',
  Fighting:'Knuckle', Flying:'Airstream', Dragon:'Wyrmwind', Steel:'Steelspike', Poison:'Ooze',
  Ground:'Quake', Ice:'Hailstorm', Dark:'Darkness', Psychic:'Mindstorm', Rock:'Rockfall',
  Ghost:'Phantasm', Bug:'Flutterby', Fairy:'Starfall',
}
export const SIGNATURE:Record<string,string> = {
  venusaur:'Vine Lash', charizard:'Wildfire', blastoise:'Cannonade', butterfree:'Befuddle',
  pikachu:'Volt Crash', meowth:'Gold Rush', machamp:'Chi Strike', gengar:'Terror',
  kingler:'Foam Burst', lapras:'Resonance', eevee:'Cuddle', snorlax:'Replenish',
  garbodor:'Malodor', melmetal:'Meltdown', rillaboom:'Drum Solo', cinderace:'Fireball',
  inteleon:'Hydrosnipe', corviknight:'Wind Rage', orbeetle:'Gravitas', drednaw:'Stonesurge',
  coalossal:'Volcalith', flapple:'Tartness', appletun:'Sweetness', sandaconda:'Sandblast',
  toxtricity:'Stun Shock', centiskorch:'Centiferno', hatterene:'Smite', grimmsnarl:'Snooze',
  alcremie:'Finale', copperajah:'Steelsurge', duraludon:'Depletion', urshifu:'One Blow',
}
export type MaxChoice = { name:string; coins:number; item:string; count:number }
export function maxChoices(form:string):MaxChoice[] {
  const species = SPECIES[form]
  const g = species?.gm && SIGNATURE[form]
  const harvest = ['snorlax','appletun','alcremie','eevee','lapras'].includes(form)
  const extra = form==='meowth' ? 120 : g ? 60 : 0
  // Three turns translated to three drops. Support signatures give berries.
  return [
    {name:g?'G-Max '+g:'Max '+(MAX[species.t]??'Strike'), coins:harvest ? 90 : 90+extra,
      item:harvest ? BERRY_OF.guitar : 'great-ball',count:harvest ? 6 : 3},
    {name:'Max Guard', coins:0, item:BERRY_OF.routine, count:g?10:8},
  ]
}

