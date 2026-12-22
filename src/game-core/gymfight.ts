// A gym as a battle (version 24): who a leader sends out, at what level, and what the gym teaches. Pure.
//
// A leader is the same every time. Their team and its levels are written down here by league, place and lap, and nothing changes them: not a loss, not a day's
// work, not a day off, not how strong you are. You train, you come back, and you beat the very ones who beat you. The badge is won by that fight and nothing else.
//
// A challenge travels in the ledger as an ordinary trip whose number says which leader it was (GYM_N and up), so the same battle screen plays it and the same
// code replays it.
import { LEAGUES, lineup, type Leader } from './gyms.ts'
import { biomeOf, type Biome } from './places.ts'
import type { Entrant } from './battle.ts'

export const GYM_N = 1_000_000
/**
 * Challenges made since the teams were written down count from here. A number below it is a fight against the older rule, whose levels followed yours and fell
 * with your work: the record holds the levels it was fought at, so it is replayed and paid exactly as it was.
 */
export const GYM_FIXED_N = 5_000_000_000
/** From here a loss teaches by how far it got (trips.ts lossXp). A number between the two is a fight whose loss paid half a win however it went, and still does. */
export const GYM_FAIR_N = 7_000_000_000
const SLOTS = 16, TRIES = 1000
export interface GymKey { league: number; slot: number; lap: number; tries: number; /** fought under the older rule (GYM_FIXED_N) */ old?: true; /** a loss that paid the same however it went (GYM_FAIR_N) */ flat?: true }
/** Below the Frontier's numbers (arena.ts). */
export const isGymTrip = (n: number): boolean => n >= GYM_N && n < 10_000_000_000
export const gymNumber = (g: GymKey): number => (g.old ? GYM_N : g.flat ? GYM_FIXED_N : GYM_FAIR_N) + ((g.lap * LEAGUES.length + g.league) * SLOTS + g.slot) * TRIES + (g.tries % TRIES)
export function readGymNumber(n: number): GymKey | null {
  if (!isGymTrip(n)) return null
  const old = n < GYM_FIXED_N, flat = !old && n < GYM_FAIR_N, x = n - (old ? GYM_N : flat ? GYM_FIXED_N : GYM_FAIR_N), at = Math.floor(x / TRIES), l = Math.floor(at / SLOTS)
  return { league: l % LEAGUES.length, slot: at % SLOTS, lap: Math.floor(l / LEAGUES.length), tries: x % TRIES, ...(old ? { old: true as const } : flat ? { flat: true as const } : {}) }
}
export const gymLeader = (g: Pick<GymKey, 'league' | 'slot'>): Leader | null => { const l = LEAGUES[g.league]; return l ? lineup(l)[g.slot] ?? null : null }
/** Where they are fought: the place their type belongs to. */
export const gymPlace = (l: Leader): Biome => biomeOf(l.type)

// ── the lesson ──
export type Lesson = 'type' | 'cover' | 'speed' | 'status' | 'ground' | 'relay' | 'giant' | 'whole' | 'awe' | 'raid'
export const LESSONS: Record<Lesson, { name: string; icon: string; text: string; tip: string }> = {
  type: { name: 'Types', icon: 'scope-lens', text: 'Nothing hidden: one type, and what beats it.', tip: 'Bring moves that are strong against it.' },
  cover: { name: 'Cover', icon: 'pal-pad', text: 'The second one is not weak to what beats the first.', tip: 'Take two different types of attack, and switch.' },
  speed: { name: 'Speed', icon: 'quick-claw', text: 'Their team starts a step faster.', tip: 'Block a heavy hit, then strike while they are open.' },
  status: { name: 'Conditions', icon: 'full-heal', text: 'Their team burns, poisons, or puts to sleep.', tip: 'Switch out the one that is hurt.' },
  ground: { name: 'Home ground', icon: 'heat-rock', text: 'Moves of their own type hit a quarter harder here.', tip: 'Lead with something that resists it.' },
  relay: { name: 'Teamwork', icon: 'metronome', text: 'What one builds up, the next one inherits.', tip: 'End it quickly, before they set up.' },
  giant: { name: 'The last one', icon: 'key-stone', text: 'Their last Pokemon Mega Evolves, or grows huge.', tip: 'Keep your best healthy for the end.' },
  whole: { name: 'Everything', icon: 'expert-belt', text: 'A full team that covers its own weaknesses.', tip: 'Every one of your three has to matter.' },
  // no gym teaches this one: it is a legend's own (quests.ts)
  awe: { name: 'Roused', icon: 'soul-dew', text: 'Below half it hits harder, and a ball will hold it.', tip: 'What you take off it stays off.' },
  raid: { name: 'Raid', icon: 'power-band', text: 'It raises a wall twice. Break it, and it reels.', tip: 'Each hit takes a piece, a super effective one two, a Max Move two.' },
}
const ORDER: Lesson[] = ['type', 'cover', 'speed', 'status', 'ground', 'relay', 'giant', 'whole']
const FOUR: Lesson[] = ['speed', 'status', 'ground', 'relay']
export function lessonOf(league: number, slot: number): Lesson {
  const l = LEAGUES[league]
  if (!l || slot < l.gyms.length) return ORDER[slot] ?? 'whole'
  return slot >= lineup(l).length - 1 ? 'giant' : FOUR[slot - l.gyms.length] ?? 'whole'
}

// ── the team ──
/**
 * Every leader's team, and the level of the one they are known for (the last). Written down, never worked out: the same three stand there however often you
 * come back, whatever you did meanwhile and however strong you are. What changes between two tries is you.
 * A record of a win names this team, so a team already met must not be changed.
 */
const TEAMS: string[][] = [
  [ // Kanto
    'geodude onix 10', // Brock
    'psyduck staryu 13', // Misty
    'elekid magnemite raichu 17', // Lt. Surge
    'parasect weepinbell vileplume 20', // Erika
    'weepinbell beedrill weezing 22', // Koga
    'hypno starmie alakazam 24', // Sabrina
    'ninetales flareon arcanine 28', // Blaine
    'nidoqueen golem rhydon 33', // Giovanni
    'glaceon dewgong lapras 35', // Lorelei
    'poliwrath hitmontop machamp 38', // Bruno
    'dusknoir froslass gengar 41', // Agatha
    'flygon kingdra dragonite 43', // Lance
    'slowbro marowak pidgeot-mega 46', // Blue
  ],
  [ // Orange Islands
    'omastar kabutops blastoise 47', // Cissy
    'delibird glalie dewgong 48', // Danny
    'victreebel parasect venusaur 49', // Rudy
    'slowking hypno alakazam 50', // Luana
    'slowking exeggutor dragonite-mega 53', // Drake
  ],
  [ // Johto
    'ledian jumpluff pidgeot 50', // Falkner
    'ariados butterfree scizor 51', // Bugsy
    'farfetchd furret miltank 52', // Whitney
    'mismagius froslass gengar 53', // Morty
    'hitmontop hitmonchan poliwrath 54', // Chuck
    'mawile forretress steelix 55', // Jasmine
    'delibird lapras mamoswine 56', // Pryce
    'altaria dragalge kingdra 58', // Clair
    'slowking slowbro xatu 59', // Will
    'nidoking victreebel crobat 60', // Koga
    'poliwrath hitmontop machamp 61', // Bruno
    'absol crawdaunt houndoom 62', // Karen
    'magnezone fearow dragonite-mega 64', // Lance
  ],
  [ // Hoenn
    'shuckle sudowoodo probopass 57', // Roxanne
    'medicham blaziken hariyama 58', // Brawly
    'raichu lanturn manectric 59', // Wattson
    'camerupt magcargo torkoal 60', // Flannery
    'linoone noctowl slaking 61', // Norman
    'masquerain delibird altaria 62', // Winona
    'lunatone mrmime solrock 63', // Tate & Liza
    'ludicolo sharpedo milotic 65', // Wallace
    'crawdaunt cacturne absol 66', // Sidney
    'spiritomb rotom dusknoir 67', // Phoebe
    'froslass dewgong walrein 67', // Glacia
    'flygon kingdra salamence 68', // Drake
    'alakazam octillery metagross-mega 68', // Steven
  ],
  [ // Sinnoh
    'probopass omastar rampardos 63', // Roark
    'abomasnow exeggutor roserade 64', // Gardenia
    'medicham hitmonchan lucario 65', // Maylene
    'tentacruel gorebyss floatzel 66', // Crasher Wake
    'dusknoir spiritomb mismagius 67', // Fantina
    'forretress bronzong bastiodon 68', // Byron
    'cloyster abomasnow froslass-mega 69', // Candice
    'magnezone lanturn electivire 71', // Volkner
    'forretress vespiquen drapion 72', // Aaron
    'dugtrio flygon hippowdon 73', // Bertha
    'blaziken camerupt magmortar 73', // Flint
    'slowking hypno bronzong 74', // Lucian
    'swampert torterra garchomp-mega 76', // Cynthia
  ],
  [ // Unova
    'amoonguss victreebel simisage 69', // Cilan
    'farfetchd wigglytuff watchog 70', // Lenora
    'masquerain escavalier leavanny 71', // Burgh
    'raichu emolga zebstrika 72', // Elesa
    'sandslash claydol excadrill 73', // Clay
    'mothim tropius swanna 74', // Skyla
    'glalie cloyster beartic 75', // Brycen
    'flygon altaria haxorus 77', // Drayden
    'gengar spiritomb chandelure 78', // Shauntal
    'spiritomb scrafty bisharp 79', // Grimsley
    'beheeyem lunatone gothitelle 79', // Caitlin
    'hitmontop breloom conkeldurr 80', // Marshal
    'claydol aerodactyl volcarona 82', // Alder
  ],
  [ // Kalos
    'beautifly mothim vivillon 75', // Viola
    'armaldo probopass tyrantrum 76', // Grant
    'toxicroak hitmonlee lucario 77', // Korrina
    'tropius roserade gogoat 78', // Ramos
    'lanturn rotom heliolisk 79', // Clemont
    'dedenne mrmime sylveon 80', // Valerie
    'chimecho bronzong slowking 81', // Olympia
    'delibird jynx avalugg 82', // Wulfric
    'magcargo heatmor pyroar 83', // Malva
    'qwilfish basculin clawitzer 84', // Siebold
    'skarmory forretress aegislash 84', // Wikstrom
    'druddigon kingdra noivern 85', // Drasna
    'serperior malamar gardevoir-mega 87', // Diantha
  ],
  [ // Alola
    'kecleon diggersby gumshoos 80', // Ilima
    'whiscash toxapex araquanid 81', // Lana
    'torkoal magcargo salazzle 82', // Kiawe
    'tropius ferrothorn lurantis 83', // Mallow
    'emolga ampharos vikavolt 84', // Sophocles
    'azumarill dedenne ribombee 85', // Mina
    'crawdaunt cacturne persian-alola 86', // Nanu
    'quagsire dugtrio-alola mudsdale 87', // Hapu
    'hitmonchan hitmonlee crabominable 88', // Hala
    'crustle armaldo lycanroc 88', // Olivia
    'aegislash cofagrigus palossand 89', // Acerola
    'skarmory vespiquen toucannon 89', // Kahili
    'tentacruel klefki lycanroc 91', // Kukui
  ],
  [ // Galar
    'maractus cherrim eldegoss 85', // Milo
    'araquanid dracovish drednaw 86', // Nessa
    'salazzle turtonator centiskorch 86', // Kabu
    'lucario throh machamp 87', // Bea
    'wigglytuff aromatisse alcremie 88', // Opal
    'probopass corsola coalossal 89', // Gordie
    'sableye cacturne obstagoon 90', // Piers
    'dracozolt flapple duraludon 91', // Raihan
    'aegislash cofagrigus gengar 92', // Allister
    'sandslash-alola crabominable lapras 92', // Melony
    'persian-alola skuntank grimmsnarl 93', // Marnie
    'raticate castform dubwool 93', // Hop
    'raticate-alola cacturne charizard-megax 95', // Leon
  ],
  [ // Paldea
    'illumise vivillon lokix 89', // Katy
    'wormadam parasect sudowoodo 90', // Brassius
    'plusle toxtricity bellibolt 91', // Iono
    'mantine bibarel crabominable 92', // Kofu
    'linoone zoroark-hisui dudunsparce 93', // Larry
    'trevenant aegislash houndstone 94', // Ryme
    'gothitelle veluza espathra 95', // Tulip
    'aurorus arctozolt cetitan 96', // Grusha
    'stunfisk-galar quagsire clodsire 97', // Rika
    'forretress bronzong tinkaton 97', // Poppy
    'oricorio cramorant flamigo 98', // Larry
    'appletun dracovish baxcalibur 98', // Hassel
    'bronzong runerigus glimmora-mega 100', // Geeta
  ],
]
const read = (league: number, slot: number): { team: string[]; lv: number } | null => { const x = TEAMS[league]?.[slot]?.split(' '); return x ? { lv: Number(x.pop()), team: x } : null }
/** Who they send, in order; the last is the one they are known for. Two for the first two gyms, three after. */
export const leaderTeam = (league: number, slot: number): string[] => read(league, slot)?.team ?? []

// ── how strong ──
/** The level of a leader's best. A Rematch begins near the top of what anybody can reach, and ends at it. */
export function gymLevel(league: number, slot: number, lap = 0): number {
  const l = LEAGUES[league], at = read(league, slot)
  if (!l || !at) return 0
  return lap === 0 ? at.lv : Math.min(100, 90 + lap * 4 + (slot >= l.gyms.length ? 2 : 0) + (slot >= lineup(l).length - 1 ? 2 : 0))
}
/** Their team as it stands, today and every day: the ones before the best are a level or two under it. */
export function gymFoes(g: Pick<GymKey, 'league' | 'slot' | 'lap'>): Entrant[] {
  const team = leaderTeam(g.league, g.slot), top = gymLevel(g.league, g.slot, g.lap)
  return team.map((form, i) => ({ uid: `foe-${i}`, form, lv: Math.max(2, top - (team.length - 1 - i)) }))
}
/** How many leaders ahead of the count a win may stand (fold.ts goGym): what correcting a day or two can take back, not a mistake in a record. */
export const GYM_GAP = 3
