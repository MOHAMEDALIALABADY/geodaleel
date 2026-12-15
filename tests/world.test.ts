import { describe, expect, it } from 'vitest'
import { themes } from '../src/content/themes'
import { topics } from '../src/lib/data'
import { workflows, workflowById } from '../src/content/workflows'
import { countries, countryById, esriVideos, flagUrl, noChannel, parseTime, successor } from '../src/lib/world'
import { tour } from '../src/pages/World'

describe('Esri worldwide', () => {
  it('gives every video a known country and a full workflow', () => {
    for (const v of esriVideos) {
      expect(countryById.has(v.cc), v.id).toBe(true)
      expect(workflowById.get(v.flow)?.steps.length, `${v.id} ${v.flow}`).toBe(6)
      expect(v.ar, v.id).toMatch(/[؀-ۿ]/)
    }
  })
  it('uses every workflow at least once', () => {
    const used = new Set(esriVideos.map((v) => v.flow))
    expect(workflows.filter((f) => !used.has(f.id)).map((f) => f.id)).toEqual([])
  })
  it('has unique ids', () => {
    expect(new Set(esriVideos.map((v) => v.id)).size).toBe(esriVideos.length)
    expect(workflowById.size).toBe(workflows.length)
  })
  it('keeps stops in order and inside the video', () => {
    for (const v of esriVideos) v.chapters.forEach(([s], i) => {
      expect(s).toBeLessThan(v.seconds)
      if (i) expect(s).toBeGreaterThan(v.chapters[i - 1][0])
    })
  })
  it('puts every workflow and library topic in exactly one theme', () => {
    expect(themes.flatMap((x) => x.flows).sort()).toEqual(workflows.map((f) => f.id).sort())
    expect(themes.flatMap((x) => x.topics).sort()).toEqual(topics.map((x) => x.id).sort())
  })
  it('times steps from reading inside the video, in order', () => {
    const went = esriVideos.filter((v) => v.how === 'read' || v.how === 'seen')
    expect(went.length).toBeGreaterThan(30)
    for (const v of went) v.own!.forEach((s, i) => {
      expect(s.at, v.id).toBeLessThan(v.seconds)
      if (i) expect(s.at, v.id).toBeGreaterThan(v.own![i - 1].at)
    })
  })
  it('times own steps at real chapters, in order', () => {
    const own = esriVideos.filter((v) => v.how === 'stops')
    // A video leaves this group when someone reads or views it in full, so guard the total instead.
    expect(esriVideos.filter((v) => v.how).length).toBeGreaterThan(100)
    expect(own.length).toBeGreaterThan(0)
    for (const v of own) v.own!.forEach((s, i) => {
      expect(v.chapters.map((c) => c[0]), v.id).toContain(s.at)
      expect(s.ar && s.en, v.id).toBeTruthy()
      if (i) expect(s.at).toBeGreaterThan(v.own![i - 1].at)
    })
  })
  it('has a flag for every place', () => {
    for (const c of [...countries, ...noChannel]) expect(flagUrl(c.cc)).toContain('%3Csvg')
    expect(noChannel.filter((c) => countryById.has(c.cc))).toEqual([])
  })
  it('builds the tour from known, different tasks', () => {
    const flows = tour.map((id) => esriVideos.find((v) => v.id === id)?.flow)
    expect(flows).not.toContain(undefined)
    expect(new Set(flows).size).toBe(tour.length)
    expect(new Set(tour.map((id) => esriVideos.find((v) => v.id === id)!.cc)).size).toBe(tour.length)
  })
  it('reads times typed by people', () => {
    expect(parseTime('3:20')).toBe(200)
    expect(parseTime('1:02:03')).toBe(3723)
    expect(parseTime('٣:٢٠')).toBe(200)
    expect(parseTime('90')).toBe(90)
    expect(parseTime('abc')).toBeUndefined()
    expect(parseTime('3:99')).toBeUndefined()
  })
  it('points old tools to their replacement', () => {
    const by = (id: string) => successor(esriVideos.find((v) => v.id === id)!)
    expect(by('mFT1WSWfCS0')).toBe('ArcGIS Field Maps')
    expect(by('y8QjvGgRu2c')).toBe('ArcGIS Experience Builder')
    expect(by('fRSzXsaZpj0')).toBeUndefined()
    expect(by('rBH7TvJ-KcE')).toBeUndefined()
  })
})
