// Saved tabs and video arrangements, placed on the road by difficulty.
import { coverItems, coverCollections } from './songbook/blue-and-pixies.ts'
import { shinItems, shinCollection } from './songbook/shinunoga.ts'
import { revealItems, revealCollection } from './songbook/vice-reveal.ts'
import { carelessItems, carelessCollection } from './songbook/careless-whisper.ts'
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { ITEMS_COME_AS_YOU_ARE, COLLECTION_COME_AS_YOU_ARE } from './songbook/come-as-you-are.ts'
import { ITEMS_SUNSHINE_OF_YOUR_LOVE, COLLECTION_SUNSHINE_OF_YOUR_LOVE } from './songbook/sunshine-of-your-love.ts'
import { ITEMS_KICK_BACK, COLLECTION_KICK_BACK } from './songbook/kick-back.ts'
import { ITEMS_KSOP2T, COLLECTION_KSOP2T } from './songbook/ksop2t.ts'
import { ITEMS_SGOP, COLLECTION_SGOP } from './songbook/sgop.ts'
import { ITEMS_SIGN, COLLECTION_SIGN } from './songbook/sign.ts'
import { items505, collection505 } from './songbook/505.ts'
import { wannaItems, wannaCollection } from './songbook/i-wanna-be-yours.ts'
import { biggirlItems, biggirlCollection } from './songbook/youseebiggirl.ts'

export const SONGBOOK_ITEMS: Item[] = [
  ...ITEMS_COME_AS_YOU_ARE,
  ...ITEMS_SUNSHINE_OF_YOUR_LOVE,
  ...ITEMS_KICK_BACK,
  ...ITEMS_KSOP2T,
  ...ITEMS_SGOP,
  ...ITEMS_SIGN,
  ...carelessItems,
  ...revealItems,
  ...shinItems,
  ...coverItems,
  ...items505,
  ...wannaItems,
  ...biggirlItems,
]
export const SONGBOOK_COLLECTIONS: Collection[] = [
  COLLECTION_COME_AS_YOU_ARE,
  COLLECTION_SUNSHINE_OF_YOUR_LOVE,
  COLLECTION_KICK_BACK,
  COLLECTION_KSOP2T,
  COLLECTION_SGOP,
  COLLECTION_SIGN,
  carelessCollection,
  revealCollection,
  shinCollection,
  ...coverCollections,
  collection505,
  wannaCollection,
  biggirlCollection,
].filter((c): c is Collection => c !== null)


