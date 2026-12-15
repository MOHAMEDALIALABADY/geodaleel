import { describe, expect, it } from 'vitest'
import sources from '../data/sources.json'
import { firms, places, stageOrder } from '../src/content/firms'
import { solutions } from '../src/content/solutions'

describe('firms', () => {
  const ids = new Set(solutions.map((s) => s.id))
  it.each(firms.map((f) => [f.name, f] as const))('%s cites a real source for every workflow', (_, f) => {
    for (const w of f.flows) {
      expect(w.source.length).toBeGreaterThan(0)
      for (const i of w.source) expect(f.sources[i]?.url).toMatch(/^https:\/\//)
      expect(w.steps.every((x) => stageOrder.includes(x.stage))).toBe(true)
    }
    expect(f.videos.filter((v) => !(v in sources))).toEqual([])
    expect(f.solutions.filter((s) => !ids.has(s))).toEqual([])
  })
  it('escapes typed firm names in search links', () => {
    for (const p of places) {
      const url = new URL(p.link('A&B "x" #1', 'GIS workflow'))
      expect(url.protocol).toBe('https:')
      expect(url.hash).toBe('')
    }
  })
})
