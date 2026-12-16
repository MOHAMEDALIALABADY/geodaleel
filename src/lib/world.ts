import data from '../data/esri.json'
import { workflowById, type Workflow } from '../content/workflows'
import { store } from './app'
import type { L } from './types'

export interface EsriVideo {
  id: string
  cc: string
  channel: string
  flow: string
  ar: string
  title: string
  seconds: number
  year: number
  chapters: [number, string][]
  /** The video's own steps, with their times. Missing where we have only the title and description. */
  own?: (L & { at: number })[]
  /** Where own steps came from: the chapter list, the full transcript, or frames of the video. */
  how?: 'stops' | 'read' | 'part' | 'seen'
  /** The speaker's own advice. */
  tip?: L
}
export interface Country extends L { cc: string; region: Region; lang: L; channels: string[]; note?: L }
export type Region = 'arab' | 'afri' | 'asia' | 'euro' | 'amer'

export const regions: Record<Region, L> = {
  arab: { ar: 'الدول العربية', en: 'Arab countries' },
  afri: { ar: 'أفريقيا', en: 'Africa' },
  asia: { ar: 'آسيا والمحيط الهادئ', en: 'Asia and the Pacific' },
  euro: { ar: 'أوروبا', en: 'Europe' },
  amer: { ar: 'الأمريكتان', en: 'The Americas' },
}
const raw = data as unknown as { countries: Country[]; none: (L & { cc: string })[]; flags: Record<string, string>; videos: EsriVideo[] }
export const countries = raw.countries
export const noChannel = raw.none
export const esriVideos = raw.videos
export const countryById = new Map(countries.map((c) => [c.cc, c]))
export const esriById = new Map(esriVideos.map((v) => [v.id, v]))
export const flagUrl = (cc: string) => `data:image/svg+xml,${encodeURIComponent(raw.flags[cc])}`
export const flowOf = (v: EsriVideo): Workflow => workflowById.get(v.flow)!

/** What the learner ticks off: the video's own steps when known, the general ones otherwise. */
export const stepsOf = (v: EsriVideo): (L & { at?: number })[] => v.own ?? flowOf(v).steps

/** Tools that Esri has replaced. The idea still holds, the screen does not. */
const replaced: [RegExp, string][] = [
  [/collector|arcpad/i, 'ArcGIS Field Maps'],
  [/web ?app ?builder/i, 'ArcGIS Experience Builder'],
  [/operations? dashboard/i, 'ArcGIS Dashboards'],
  [/geocortex/i, 'VertiGIS Studio'],
  [/story map tour/i, 'ArcGIS StoryMaps'],
  [/arcgis (10|desktop)|arcmap(?!.*pro)/i, 'ArcGIS Pro'],
]
export const successor = (v: EsriVideo) => (v.flow === 'migrate' || /experience builder/i.test(v.title) ? undefined : replaced.find(([re]) => re.test(v.title))?.[1])

export interface Progress { done: number[]; at: Record<string, number>; note: string }
export type AllProgress = Record<string, Progress>
export const blank: Progress = { done: [], at: {}, note: '' }
export const loadProgress = () => store.get<AllProgress>('world', {})
/** Every step ticked. Whether the video counts as finished is in progress.ts, since it can also be marked directly. */
export const isComplete = (v: EsriVideo, all: AllProgress) => (all[v.id]?.done.length ?? 0) >= stepsOf(v).length

/** "1:05", "01:02:03" or "90" to seconds. Undefined when it is not a time. */
export function parseTime(text: string): number | undefined {
  const s = text.trim().replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  if (!/^\d{1,4}(:[0-5]?\d){0,2}$/.test(s)) return undefined
  return s.split(':').reduce((a, b) => a * 60 + Number(b), 0)
}
