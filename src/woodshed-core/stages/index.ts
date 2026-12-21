// All new course content, one file per stage.
import type { Item } from '../model.ts'
import type { Collection } from '../collections.ts'
import { SONGBOOK_ITEMS, SONGBOOK_COLLECTIONS } from './songbook.ts'
import { ITEMS_01, COLLECTIONS_01 } from './stage01.ts'
import { ITEMS_02, COLLECTIONS_02 } from './stage02.ts'
import { ITEMS_03, COLLECTIONS_03 } from './stage03.ts'
import { ITEMS_04, COLLECTIONS_04 } from './stage04.ts'
import { ITEMS_05, COLLECTIONS_05 } from './stage05.ts'
import { ITEMS_06, COLLECTIONS_06 } from './stage06.ts'
import { ITEMS_07, COLLECTIONS_07 } from './stage07.ts'
import { ITEMS_08, COLLECTIONS_08 } from './stage08.ts'
import { ITEMS_09, COLLECTIONS_09 } from './stage09.ts'
import { ITEMS_10, COLLECTIONS_10 } from './stage10.ts'
import { ITEMS_11, COLLECTIONS_11 } from './stage11.ts'
import { ITEMS_12, COLLECTIONS_12 } from './stage12.ts'
import { ITEMS_13, COLLECTIONS_13 } from './stage13.ts'
import { ITEMS_14, COLLECTIONS_14 } from './stage14.ts'
import { ITEMS_15, COLLECTIONS_15 } from './stage15.ts'
import { ITEMS_16, COLLECTIONS_16 } from './stage16.ts'

export const STAGE_ITEMS: Item[] = [
  ...SONGBOOK_ITEMS,
  ...ITEMS_01,
  ...ITEMS_02,
  ...ITEMS_03,
  ...ITEMS_04,
  ...ITEMS_05,
  ...ITEMS_06,
  ...ITEMS_07,
  ...ITEMS_08,
  ...ITEMS_09,
  ...ITEMS_10,
  ...ITEMS_11,
  ...ITEMS_12,
  ...ITEMS_13,
  ...ITEMS_14,
  ...ITEMS_15,
  ...ITEMS_16,
]
export const STAGE_COLLECTIONS: Collection[] = [
  ...SONGBOOK_COLLECTIONS,
  ...COLLECTIONS_01,
  ...COLLECTIONS_02,
  ...COLLECTIONS_03,
  ...COLLECTIONS_04,
  ...COLLECTIONS_05,
  ...COLLECTIONS_06,
  ...COLLECTIONS_07,
  ...COLLECTIONS_08,
  ...COLLECTIONS_09,
  ...COLLECTIONS_10,
  ...COLLECTIONS_11,
  ...COLLECTIONS_12,
  ...COLLECTIONS_13,
  ...COLLECTIONS_14,
  ...COLLECTIONS_15,
  ...COLLECTIONS_16,
]
