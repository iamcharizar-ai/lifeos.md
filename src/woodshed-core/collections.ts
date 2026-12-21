// A collection is what the Songs screen groups parts under: one song of yours, or a themed set of pieces and exercises.
export interface Collection {
  key: string
  title: string
  by: string
  /** one or two sentences: what it is for, what is hard about it */
  note: string
  /** the course stage (1-18) it belongs to */
  stage: number
  /** data/songs/<id>.json when the bars come from a song file (shows its tempo) */
  song?: string
  /** short tag shown on the card, e.g. "Needs D standard" */
  tag?: string
  /** Optional YouTube reference for a video arrangement. */
  videoId?: string
  /** Optional descriptive names for distinct arrangements or performers. */
  videoLabel?: string
  /** Optional freely shared tab sheet and approximate recording BPM (not the practice target). */
  tabUrl?: string
  recordingBpm?: number
  /** Jump to the relevant section of a longer tab video. */
  videoStart?: number
  /** Separate performance when the tab reference is another player's cover. */
  performanceId?: string
  performanceLabel?: string
  /** Jump to a comparison passage (may be in the same video). */
  performanceStart?: number
  /** Artist's recording for listening and comparing tone. */
  spotifyId?: string
}


