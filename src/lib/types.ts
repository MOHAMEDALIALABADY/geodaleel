export interface L {
  ar: string
  en: string
}
export type Level = 'beginner' | 'intermediate' | 'advanced'

export interface Video {
  id: string
  topic: string
  level: Level
  title: string
  channel: string
  published: string
  seconds: number
  views: number
  arabic: boolean
  chapters: [number, string][]
  /** Tag id to evidence: -1 is the title, otherwise the second of the chapter that names it. */
  tags: Record<string, number>
}
export interface Entity extends L {
  id: string
  kind: 'tool' | 'concept'
}
export interface Index {
  fetchedAt: string
  topics: (L & { id: string })[]
  entities: Entity[]
  videos: Video[]
}
