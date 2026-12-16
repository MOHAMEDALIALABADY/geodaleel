import { describe, expect, it } from 'vitest'
import { workflows } from '../src/content/workflows'
import { addWeeks, allFlows, coveredFlows, merge, readBackup, secondsDone, streak, weekStart, weekly, withOld } from '../src/lib/progress'
import { esriVideos, stepsOf } from '../src/lib/world'
import { nextUp } from '../src/pages/Progress'

const now = new Date(2026, 11, 16, 9).getTime() // A Wednesday
const ago = (weeks: number) => addWeeks(weekStart(now), -weeks) + 3600_000
const v = esriVideos[0]

describe('progress', () => {
  it('starts the week on Sunday', () => {
    expect(new Date(weekStart(now)).getDay()).toBe(0)
    expect(new Date(weekStart(now)).getDate()).toBe(13)
    expect(weekStart(weekStart(now))).toBe(weekStart(now))
  })
  it('keeps a running total, counting undated and older items in the base', () => {
    const w = weekly({ a: 0, b: ago(30), c: ago(2), d: ago(0), e: now }, now, 12)
    expect(w.length).toBe(12)
    expect(w[0].total).toBe(2)
    expect(w.map((x) => x.count).slice(-3)).toEqual([1, 0, 2])
    expect(w[11].total).toBe(5)
  })
  it('counts weeks in a row, and forgives the week still running', () => {
    expect(streak({}, now)).toBe(0)
    expect(streak({ a: 0 }, now)).toBe(0)
    expect(streak({ a: ago(1), b: ago(2) }, now)).toBe(2)
    expect(streak({ a: now, b: ago(1), c: ago(3) }, now)).toBe(2)
    expect(streak({ a: ago(2) }, now)).toBe(0)
  })
  it('carries over progress saved before the dashboard', () => {
    const all = stepsOf(v).map((_, i) => i)
    const log = withOld({}, ['abc'], { [v.id]: { done: all, at: {}, note: '' }, [esriVideos[1].id]: { done: [0], at: {}, note: '' } })
    expect(log).toEqual({ 'v:abc': 0, [`v:${v.id}`]: 0 })
    expect(withOld({ 'v:abc': 5 }, ['abc'], {})).toEqual({ 'v:abc': 5 })
  })
  it('adds up video time and covered tasks', () => {
    expect(secondsDone({ [`v:${v.id}`]: 1, 's:data-errors': 1, 'v:gone': 1 })).toBe(v.seconds)
    expect([...coveredFlows({ [`v:${v.id}`]: 1 })]).toEqual([v.flow])
    expect([...allFlows].sort()).toEqual(workflows.map((f) => f.id).sort())
  })
  it('merges two devices without losing anything', () => {
    const a = { log: { 'v:1': 0, 'v:2': 50 }, world: { x: { done: [0, 1], at: { 0: 5 }, note: 'a' } } }
    const b = { log: { 'v:1': 9, 'v:2': 20, 's:3': 7 }, world: { x: { done: [1, 2], at: { 0: 8, 1: 9 }, note: 'b' }, y: { done: [0], at: {}, note: '' } } }
    const m = merge(a, b)
    expect(m.log).toEqual({ 'v:1': 9, 'v:2': 20, 's:3': 7 })
    expect(m.world.x).toEqual({ done: [0, 1, 2], at: { 0: 5, 1: 9 }, note: 'a\n\nb' })
    expect(m.world.y.done).toEqual([0])
    expect(merge(m, b)).toEqual(m)
  })
  it('refuses files that are not a backup', () => {
    const good = { app: 'geodaleel', log: { 'v:1': 5 }, world: { x: { done: [0], at: {}, note: '' } } }
    expect(readBackup(JSON.stringify(good))).toEqual(good)
    for (const bad of ['', 'x', '[]', 'null', '{"app":"other","log":{},"world":{}}', '{"app":"geodaleel","log":{"v:1":"x"},"world":{}}', '{"app":"geodaleel","log":{"zz":1},"world":{}}', '{"app":"geodaleel","log":{},"world":{"x":{"done":"no"}}}']) expect(readBackup(bad), bad).toBeUndefined()
  })
  it('always has something next for a beginner, and never what is finished', () => {
    const first = nextUp({}, 5)
    expect(first.length).toBe(5)
    expect(nextUp({ [first[0].key]: now }, 5).map((x) => x.key)).not.toContain(first[0].key)
  })
})
