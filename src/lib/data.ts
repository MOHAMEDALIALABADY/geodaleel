import raw from '../data/index.json'
import type { Index, Level, L, Video } from './types'

export const index = raw as unknown as Index
export const videos = index.videos
export const byId = new Map(videos.map((v) => [v.id, v]))
export const topics = index.topics
export const entities = index.entities
export const entityById = new Map(entities.map((e) => [e.id, e]))

/** Videos can disappear from YouTube between refreshes, so lists drop ids that are no longer indexed. */
export const pick = (ids: string[]): Video[] => ids.flatMap((id) => byId.get(id) ?? [])

export const levels: Record<Level, L> = {
  beginner: { ar: 'مبتدئ', en: 'Beginner' },
  intermediate: { ar: 'متوسط', en: 'Intermediate' },
  advanced: { ar: 'متقدم', en: 'Advanced' },
}

export const clock = (s: number) => {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}
