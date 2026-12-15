import { describe, expect, it } from 'vitest'
// @ts-expect-error plain JS module shared with the refresh script
import { parseChapters, parseDuration } from '../scripts/youtube.mjs'
import sources from '../data/sources.json'
import { paths } from '../src/content/paths'
import { solutions } from '../src/content/solutions'
import { topics, videos } from '../src/lib/data'
import { match, tokens } from '../src/lib/match'
import { parseRoi, roi } from '../src/lib/roi'

describe('problem matcher', () => {
  const cases: [string, string][] = [
    ['الأخطاء تظهر بعد التسليم', 'data-errors'],
    ['نماذج ورقية', 'paper-forms'],
    ['ما عندنا انترنت في الموقع', 'offline-crews'],
    ['نسخ احتياطي', 'layer-backup'],
    ['عيوب الطرق', 'road-chainage'],
    ['تقرير أسبوعي', 'manager-report'],
    ['طباعة لوحات كثيرة', 'map-book'],
    ['عدد من المحررين وتعارض في SQL Server', 'multi-editor'],
    ['contractor sends excel and cad', 'mixed-formats'],
    ['detect buildings from imagery', 'extract-features'],
    ['layer backup', 'layer-backup'],
    ['weekly report', 'manager-report'],
    ['road defects', 'road-chainage'],
    ['paper forms', 'paper-forms'],
  ]
  it.each(cases)('%s -> %s', (q, id) => expect(match(q)[0]?.solution.id).toBe(id))
  it('returns nothing for noise', () => {
    expect(match('')).toEqual([])
    expect(match('في من على')).toEqual([])
    expect(match('zzzzqqq')).toEqual([])
  })
  it('folds Arabic spelling variants', () => expect(tokens('الأخطاءُ')).toEqual(tokens('اخطاء')))
})

describe('roi', () => {
  it('computes the documented formula', () => {
    const r = roi({ tasks: 40, before: 60, after: 15, rate: 100, running: 500, setup: 5000 })
    expect(r).toEqual({ hours: 30, gross: 3000, net: 2500, payback: 2, firstYear: 25000 })
  })
  it('never reports payback on a loss', () => {
    expect(roi({ tasks: 1, before: 10, after: 10, rate: 100, running: 1, setup: 10 }).payback).toBeNull()
  })
  it('accepts Arabic digits and rejects gaps', () => {
    const raw = { tasks: '٤٠', before: '60', after: '١٥', rate: '100', running: '0', setup: '0' }
    expect(parseRoi(raw)?.tasks).toBe(40)
    expect(parseRoi({ ...raw, rate: '' })).toBeNull()
    expect(parseRoi({ ...raw, rate: '-5' })).toBeNull()
    expect(parseRoi({ ...raw, tasks: '0' })).toBeNull()
  })
})

describe('content', () => {
  it('links only to listed videos', () => {
    const ids = [...solutions, ...paths].flatMap((x) => x.videos)
    expect(ids.filter((id) => !(id in sources))).toEqual([])
  })
  it('gives every video a known topic and at least one tag', () => {
    const known = new Set(topics.map((t) => t.id))
    expect(videos.filter((v) => !known.has(v.topic) || !Object.keys(v.tags).length)).toEqual([])
  })
})

describe('youtube parsing', () => {
  it('reads durations', () => {
    expect(parseDuration('PT1H2M3S')).toBe(3723)
    expect(parseDuration('PT45S')).toBe(45)
  })
  it('reads chapters, ranges included', () => {
    expect(parseChapters('Hi\n00:00 Intro\n02:17 03:28 - Model\n1:05:19 - End')).toEqual([[0, 'Intro'], [137, 'Model'], [3919, 'End']])
    expect(parseChapters('Only 00:10 here')).toEqual([])
  })
})
