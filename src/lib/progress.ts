import { useSyncExternalStore } from 'react'
import { themes } from '../content/themes'
import { store } from './app'
import { byId } from './data'
import { esriById, esriVideos, isComplete, loadProgress, type AllProgress } from './world'

/** What was finished, and when. Keys: "v:" videos from either library, "s:" solutions, "f:" firms. Time 0 means the date was never recorded. */
export type Log = Record<string, number>
export type Kind = 'v' | 's' | 'f'

/** Progress saved before the dashboard existed: ticked lessons, and Esri videos whose steps were all done. */
export function withOld(log: Log, lessons: string[], world: AllProgress): Log {
  const next = { ...log }
  for (const id of lessons) next[`v:${id}`] ??= 0
  for (const id of Object.keys(world)) {
    const v = esriById.get(id)
    if (v && isComplete(v, world)) next[`v:${id}`] ??= 0
  }
  return next
}

let log: Log = store.get<Log | null>('log', null) ?? withOld({}, store.get('done', []), loadProgress())
const listeners = new Set<() => void>()
const publish = (next: Log) => {
  log = next
  listeners.forEach((f) => f())
}
if (typeof addEventListener === 'function') {
  // Keeps two open tabs in step, so one does not overwrite the other.
  addEventListener('storage', (e) => e.key === 'geodaleel:log' && publish(store.get('log', {})))
}

export const currentLog = () => log
export const useLog = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, currentLog)

export function saveLog(next: Log) {
  store.set('log', next)
  publish(next)
}
export function setDone(key: string, on: boolean) {
  const next = { ...log }
  if (on) next[key] = Date.now()
  else delete next[key]
  saveLog(next)
}

/** Start of the week, Sunday, in local time. */
export function weekStart(time: number): number {
  const d = new Date(time)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()).getTime()
}
/** Moves by calendar days, so a clock change cannot shift a week. */
export function addWeeks(start: number, n: number): number {
  const d = new Date(start)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n * 7).getTime()
}

/** Items finished in each of the last n weeks, with the running total. */
export function weekly(entries: Log, now: number, n: number) {
  const times = Object.values(entries)
  const first = addWeeks(weekStart(now), 1 - n)
  let total = times.filter((x) => x < first).length
  return Array.from({ length: n }, (_, i) => {
    const start = addWeeks(first, i)
    const count = times.filter((x) => x >= start && x < addWeeks(start, 1)).length
    total += count
    return { start, count, total }
  })
}

/** Weeks in a row with something finished. A quiet current week does not break it until it ends. */
export function streak(entries: Log, now: number): number {
  const weeks = new Set(Object.values(entries).filter(Boolean).map(weekStart))
  let w = weekStart(now)
  if (!weeks.has(w)) w = addWeeks(w, -1)
  let n = 0
  for (; weeks.has(w); w = addWeeks(w, -1)) n++
  return n
}

export const secondsDone = (entries: Log) =>
  Object.keys(entries).reduce((s, k) => s + (k.startsWith('v:') ? (esriById.get(k.slice(2)) ?? byId.get(k.slice(2)))?.seconds ?? 0 : 0), 0)

/** A task counts as covered once one video that teaches it is finished. */
export const coveredFlows = (entries: Log) => new Set(esriVideos.filter((v) => `v:${v.id}` in entries).map((v) => v.flow))
export const allFlows = themes.flatMap((x) => x.flows)

export interface Backup { app: 'geodaleel'; log: Log; world: AllProgress }

/** Reads a backup file. Returns undefined when it is something else, so a wrong file changes nothing. */
export function readBackup(text: string): Backup | undefined {
  try {
    const b = JSON.parse(text)
    const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
    if (b?.app !== 'geodaleel' || !record(b.log) || !record(b.world)) return undefined
    if (!Object.entries(b.log).every(([k, v]) => /^[vsf]:/.test(k) && typeof v === 'number' && v >= 0)) return undefined
    if (!Object.values(b.world).every((p) => record(p) && Array.isArray(p.done) && p.done.every(Number.isInteger) && record(p.at) && typeof p.note === 'string')) return undefined
    return { app: 'geodaleel', log: b.log, world: b.world as AllProgress }
  } catch {
    return undefined
  }
}

/** Joins two records and loses nothing from either. Keeps the earliest known date and both notes. */
export function merge(a: Pick<Backup, 'log' | 'world'>, b: Pick<Backup, 'log' | 'world'>) {
  const joined = { ...a.log }
  for (const [k, v] of Object.entries(b.log)) joined[k] = joined[k] && v ? Math.min(joined[k], v) : joined[k] || v
  const world = { ...a.world }
  for (const [id, p] of Object.entries(b.world)) {
    const mine = world[id]
    world[id] = !mine ? p : {
      done: [...new Set([...mine.done, ...p.done])],
      at: { ...p.at, ...mine.at },
      note: !p.note || mine.note.includes(p.note) ? mine.note : !mine.note || p.note.includes(mine.note) ? p.note : `${mine.note}\n\n${p.note}`,
    }
  }
  return { log: joined, world }
}
