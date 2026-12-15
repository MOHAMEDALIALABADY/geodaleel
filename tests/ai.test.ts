import { describe, expect, it } from 'vitest'
import { gate, people, slots, uses } from '../src/content/ai'
import { solutions } from '../src/content/solutions'

describe('ai section', () => {
  it('uses only known prompt slots, in both languages', () => {
    const known = new Set(slots.map((s) => s.id as string))
    for (const u of uses) {
      const find = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
      expect(find(u.prompt.ar).every((k) => known.has(k))).toBe(true)
      expect(new Set(find(u.prompt.ar))).toEqual(new Set(find(u.prompt.en)))
      expect(solutions.some((s) => s.id === u.solution)).toBe(true)
    }
  })
  it('never clears restricted or unapproved data', () => {
    expect(gate('restricted', true, true)!.level).toBe('stop')
    expect(gate('internal', true, false)!.level).toBe('stop')
    expect(gate('internal', true, null)).toBeNull()
    expect(gate('internal', false, true)!.level).toBe('care')
    expect(gate('public', true, null)!.level).toBe('go')
  })
  it('lists each project once, over https, with a caution', () => {
    expect(new Set(people.map((p) => p.url)).size).toBe(people.length)
    expect(people.every((p) => p.url.startsWith('https://') && p.note.ar && p.note.en)).toBe(true)
  })
})
